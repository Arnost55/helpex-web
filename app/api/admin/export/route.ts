import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";
import {
  isWaitlistStatus,
  listWaitlistEntries,
  tryAddAuditEvent,
  type ListWaitlistOptions,
  type WaitlistStatus,
} from "@/lib/waitlist-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(value: string): string {
  let safe = value;
  if (/^[=+\-@\t\r]/.test(safe)) {
    safe = `'${safe}`;
  }
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-export", 30);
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

  const options: ListWaitlistOptions = { view, status, query };

  let entries;
  try {
    entries = listWaitlistEntries(options);
  } catch (error) {
    console.error(
      "[admin] Could not export waitlist entries:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not export the waitlist." }, { status: 500 });
  }

  tryAddAuditEvent(
    "export",
    null,
    `rows=${entries.length} view=${view}${status !== "all" ? ` status=${status}` : ""}${query ? " filtered" : ""}`,
  );

  const lines = [
    "id,email,name,status,notes,created_at",
    ...entries.map((entry) =>
      [
        String(entry.id),
        csvCell(entry.email),
        csvCell(entry.name),
        csvCell(entry.status),
        csvCell(entry.notes),
        csvCell(entry.createdAt),
      ].join(","),
    ),
  ];

  return new Response(`${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="helpex-waitlist.csv"',
      "Cache-Control": "no-store",
    },
  });
}
