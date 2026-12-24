import { NextResponse } from "next/server";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/admin-auth";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-session", 120);
  if (limited) {
    return limited;
  }

  const configured = isAdminConfigured();
  const authenticated = configured ? await isAdminAuthenticated() : false;
  return NextResponse.json(
    { authenticated, configured },
    { headers: { "Cache-Control": "no-store" } },
  );
}
