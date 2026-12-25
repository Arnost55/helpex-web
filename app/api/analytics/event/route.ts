import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/client-ip";
import { checkRateLimit } from "@/lib/rate-limit";
import { recordSiteEvent } from "@/lib/analytics-store";

export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 120;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function detectOs(userAgent: string): string {
  if (/Windows/i.test(userAgent)) {
    return "windows";
  }
  if (/iPhone|iPad|iPod|CriOS/i.test(userAgent)) {
    return "other";
  }
  if (/Mac OS X|Macintosh/i.test(userAgent)) {
    return "macos";
  }
  if (/Android/i.test(userAgent)) {
    return "other";
  }
  if (/Linux|X11|CrOS/i.test(userAgent)) {
    return "linux";
  }
  return "other";
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(
    `analytics:${clientIp}`,
    RATE_LIMIT_MAX_REQUESTS,
    RATE_LIMIT_WINDOW_MS,
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many analytics events." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const type = payload.type;
  if (type !== "page_view" && type !== "download_click") {
    return NextResponse.json({ error: "Unsupported event type." }, { status: 400 });
  }

  const rawPath = typeof payload.path === "string" ? payload.path.trim() : "";
  const path = (rawPath || "/").slice(0, 200);
  if (!path.startsWith("/")) {
    return NextResponse.json({ error: "Invalid path." }, { status: 400 });
  }

  if (path.startsWith("/admin")) {
    return new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
  }

  const os =
    type === "download_click"
      ? detectOs(request.headers.get("user-agent") ?? "")
      : "";

  try {
    recordSiteEvent(type, path, os);
  } catch (error) {
    console.error(
      "[analytics] Could not record site event:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "Could not record analytics event." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }

  return new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
}
