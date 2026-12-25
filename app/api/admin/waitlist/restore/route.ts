import { NextResponse } from "next/server";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/admin-auth";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";
import { restoreWaitlistEntry, tryAddAuditEvent } from "@/lib/waitlist-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-waitlist-restore", 60);
  if (limited) {
    return limited;
  }

  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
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

  const rawId = (body as Record<string, unknown>).id;
  const id = typeof rawId === "number" ? rawId : Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  try {
    const restored = restoreWaitlistEntry(id);
    if (!restored) {
      return NextResponse.json(
        { error: "Entry not found or was not removed." },
        { status: 404 },
      );
    }
    tryAddAuditEvent("restore", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      "[admin] Could not restore waitlist entry:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not restore the entry." }, { status: 500 });
  }
}
