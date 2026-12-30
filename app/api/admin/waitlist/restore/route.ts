import { NextResponse } from "next/server";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/admin-auth";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";
import { restoreWaitlistEntry, tryAddAuditEvent } from "@/lib/waitlist-store";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function parseEntryId(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

async function readRequestedId(request: Request): Promise<number | null> {
  // Accept the id from the query string (older UI/API callers) or the JSON
  // body. Query takes precedence when present; otherwise parse an optional
  // body without requiring one.
  const queryId = new URL(request.url).searchParams.get("id");
  if (queryId !== null) {
    return parseEntryId(queryId);
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return null;
  }
  if (!raw.trim()) {
    return null;
  }
  try {
    const body: unknown = JSON.parse(raw);
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return null;
    }
    return parseEntryId((body as Record<string, unknown>).id);
  } catch {
    return null;
  }
}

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

  const id = await readRequestedId(request);
  if (id === null) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  try {
    const restored = restoreWaitlistEntry(id);
    if (!restored) {
      return NextResponse.json(
        { error: "Entry not found or was not removed." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }
    tryAddAuditEvent("restore", id);
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      "[admin] Could not restore waitlist entry:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not restore the entry." }, { status: 500 });
  }
}
