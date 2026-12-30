import { NextResponse } from "next/server";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/admin-auth";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";
import {
  getWaitlistStats,
  isWaitlistStatus,
  listAuditEvents,
  listWaitlistEntries,
  setWaitlistNote,
  setWaitlistStatus,
  softDeleteWaitlistEntry,
  tryAddAuditEvent,
  type WaitlistStatus,
} from "@/lib/waitlist-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function parseEntryId(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-waitlist-read", 120);
  if (limited) {
    return limited;
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const searchParams = new URL(request.url).searchParams;
  const viewParam = searchParams.get("view");
  if (viewParam && viewParam !== "active" && viewParam !== "removed" && viewParam !== "all") {
    return NextResponse.json({ error: "Invalid view filter." }, { status: 400 });
  }
  const view: "active" | "removed" | "all" =
    viewParam === "removed" || viewParam === "all" ? viewParam : "active";

  const statusParam = searchParams.get("status");
  let status: WaitlistStatus | "all" = "all";
  if (statusParam && statusParam !== "all") {
    if (!isWaitlistStatus(statusParam)) {
      return NextResponse.json({ error: "Invalid status filter." }, { status: 400 });
    }
    status = statusParam;
  }

  const query = (searchParams.get("q") ?? "").trim().slice(0, 100);

  try {
    const entries = listWaitlistEntries({ view, status, query });
    const stats = getWaitlistStats();
    const activity = listAuditEvents(10);
    return NextResponse.json({ entries, stats, activity }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      "[admin] Could not load waitlist data:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not load the waitlist." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-waitlist-write", 60);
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

  const payload = body as Record<string, unknown>;
  const id = parseEntryId(payload.id);
  if (id === null) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  const hasStatus = payload.status !== undefined;
  const hasNotes = payload.notes !== undefined;
  if (!hasStatus && !hasNotes) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  let status: WaitlistStatus = "pending";
  if (hasStatus) {
    if (!isWaitlistStatus(payload.status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    status = payload.status;
  }

  let notes = "";
  if (hasNotes) {
    if (typeof payload.notes !== "string") {
      return NextResponse.json({ error: "Note must be plain text." }, { status: 400 });
    }
    notes = payload.notes.trim();
    if (notes.length > 2000) {
      return NextResponse.json({ error: "Note must be 2000 characters or fewer." }, { status: 400 });
    }
  }

  try {
    if (hasStatus) {
      const updated = setWaitlistStatus(id, status);
      if (!updated) {
        return NextResponse.json({ error: "Entry not found." }, { status: 404 });
      }
      tryAddAuditEvent("status_update", id, status);
    }
    if (hasNotes) {
      const updated = setWaitlistNote(id, notes);
      if (!updated) {
        return NextResponse.json({ error: "Entry not found." }, { status: 404 });
      }
      tryAddAuditEvent("note_update", id, `chars=${notes.length}`);
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      "[admin] Could not update waitlist entry:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not update the entry." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-waitlist-write", 60);
  if (limited) {
    return limited;
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const id = parseEntryId(new URL(request.url).searchParams.get("id"));
  if (id === null) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  try {
    const deleted = softDeleteWaitlistEntry(id);
    if (!deleted) {
      return NextResponse.json({ error: "Entry not found." }, { status: 404 });
    }
    tryAddAuditEvent("delete", id);
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      "[admin] Could not remove waitlist entry:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not remove the entry." }, { status: 500 });
  }
}
