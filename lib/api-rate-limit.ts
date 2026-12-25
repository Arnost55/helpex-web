import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/client-ip";
import { checkRateLimit } from "@/lib/rate-limit";

const DEFAULT_WINDOW_MS = 5 * 60 * 1000;
const DEFAULT_MAX_REQUESTS = 120;

export function enforceApiRateLimit(
  request: Request,
  scope: string,
  maxRequests: number = DEFAULT_MAX_REQUESTS,
  windowMs: number = DEFAULT_WINDOW_MS,
): NextResponse | null {
  const clientIp = getClientIp(request);
  const result = checkRateLimit(`${scope}:${clientIp}`, maxRequests, windowMs);
  if (result.allowed) {
    return null;
  }

  return NextResponse.json(
    { error: "Too many requests. Please wait a few minutes and try again." },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds),
        "Cache-Control": "no-store",
      },
    },
  );
}
