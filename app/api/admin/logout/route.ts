import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, isSameOriginRequest } from "@/lib/admin-auth";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";
import { tryAddAuditEvent } from "@/lib/waitlist-store";

export const runtime = "nodejs";

function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }
  return new URL(request.url).protocol === "https:";
}

export async function POST(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-logout", 60);
  if (limited) {
    return limited;
  }

  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
  tryAddAuditEvent("logout");
  return NextResponse.json({ ok: true });
}
