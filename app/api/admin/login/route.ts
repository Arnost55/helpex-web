import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getClientIp } from "@/lib/client-ip";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  ADMIN_COOKIE_MAX_AGE,
  ADMIN_COOKIE_NAME,
  createAdminToken,
  isAdminConfigured,
  isSameOriginRequest,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { tryAddAuditEvent } from "@/lib/waitlist-store";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;

export const runtime = "nodejs";

function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }
  return new URL(request.url).protocol === "https:";
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  }

  if (!isAdminConfigured()) {
    console.error(
      "[admin] Admin auth is not configured: ADMIN_PASSWORD and ADMIN_SESSION_SECRET are required.",
    );
    return NextResponse.json({ error: "Admin is unavailable." }, { status: 503 });
  }

  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(
    `admin-login:${clientIp}`,
    RATE_LIMIT_MAX_REQUESTS,
    RATE_LIMIT_WINDOW_MS,
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const password =
    typeof body === "object" && body !== null && !Array.isArray(body) &&
    typeof (body as Record<string, unknown>).password === "string"
      ? ((body as Record<string, unknown>).password as string)
      : "";

  if (!password || !verifyAdminPassword(password)) {
    tryAddAuditEvent("login_fail", null, `ip=${clientIp}`);
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  const token = createAdminToken();
  if (!token) {
    console.error("[admin] Could not create admin session token.");
    return NextResponse.json({ error: "Admin is unavailable." }, { status: 503 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });

  tryAddAuditEvent("login_ok", null, `ip=${clientIp}`);
  return NextResponse.json({ ok: true });
}
