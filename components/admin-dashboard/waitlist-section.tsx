"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  Badge,
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  INPUT_CLASS,
  Panel,
  SectionHeader,
  TABLE_HEAD_CLASS,
  formatShortDate,
} from "@/components/admin-dashboard/ui";

type WaitlistStatus = "pending" | "invited" | "accepted" | "declined";

interface WaitlistEntry {
  id: number;
  email: string;
  name: string;
  createdAt: string;
  status: WaitlistStatus;
  notes: string;
  deletedAt: string | null;
}

type StatusFilter = "all" | WaitlistStatus;

const STATUSES: WaitlistStatus[] = ["pending", "invited", "accepted", "declined"];

const STATUS_META: Record<WaitlistStatus, { label: string; selectClass: string }> = {
  pending: { label: "Pending", selectClass: "border-white/35 bg-black text-white" },
  invited: { label: "Invited", selectClass: "border-white bg-white text-black" },
  accepted: { label: "Accepted", selectClass: "border-white/25 bg-white text-black" },
  declined: { label: "Declined", selectClass: "border-white/10 bg-black text-white/40" },
};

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

export function WaitlistSection() {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/waitlist", { cache: "no-store" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `Request failed (${response.status})`);
      }
      const data = await response.json();
      setEntries(data.entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load waitlist.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const statusCounts = useMemo(() => {
    const counts: Record<WaitlistStatus, number> = {
      pending: 0,
      invited: 0,
      accepted: 0,
      declined: 0,
    };
    for (const entry of entries) {
      counts[entry.status] += 1;
    }
    return counts;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (statusFilter !== "all" && entry.status !== statusFilter) {
        return false;
      }
      if (
        needle &&
        !entry.email.toLowerCase().includes(needle) &&
        !entry.name.toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [entries, statusFilter, query]);

  async function updateStatus(id: number, status: WaitlistStatus) {
    try {
      const response = await fetch("/api/admin/waitlist", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Update failed.");
      }
      setEntries((previous) =>
        previous.map((entry) => (entry.id === id ? { ...entry, status } : entry)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  function exportCsv() {
    const header = ["email", "name", "status", "created_at"];
    const rows = filteredEntries.map((entry) => [
      entry.email,
      entry.name,
      entry.status,
      entry.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const blob = new Blob([`\uFEFF${csv}\r\n`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "helpex-waitlist.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  if (loading && entries.length === 0) {
    return (
      <div>
        <SectionHeader
          eyebrow="01 / Waitlist & leads"
          title="Waitlist signups"
          description="Filter signups, triage status, and export the current view."
        />
        <Panel className="mt-5">
          <EmptyState>Loading waitlist data…</EmptyState>
        </Panel>
      </div>
    );
  }

  if (error && entries.length === 0) {
    return (
      <div>
        <SectionHeader
          eyebrow="01 / Waitlist & leads"
          title="Waitlist signups"
          description="Filter signups, triage status, and export the current view."
        />
        <Panel className="mt-5">
          <div className="p-4 text-center">
            <p className="text-[13px] text-white/70">{error}</p>
            <button
              type="button"
              onClick={fetchData}
              className={`${BTN_SECONDARY} mt-3`}
            >
              Retry
            </button>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        eyebrow="01 / Waitlist & leads"
        title="Waitlist signups"
        description="Filter signups, triage status, and export the current view."
      >
        <button
          type="button"
          onClick={exportCsv}
          disabled={filteredEntries.length === 0}
          className={BTN_PRIMARY}
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Export CSV
        </button>
      </SectionHeader>

      <Panel className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search waitlist entries"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search email or name"
                className={`${INPUT_CLASS} pl-8`}
              />
            </div>

            <select
              aria-label="Filter waitlist by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className={`${INPUT_CLASS} sm:w-36`}
            >
              <option value="all">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_META[status].label}
                </option>
              ))}
            </select>
          </div>

          <p className="font-mono text-[10px] tracking-[0.06em] whitespace-nowrap text-white/40 uppercase">
            {filteredEntries.length} shown
            {STATUSES.map(
              (s) =>
                ` · ${statusCounts[s]} ${s}`,
            )}
          </p>
        </div>

        {filteredEntries.length === 0 ? (
          <EmptyState>No signups match this view.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th scope="col" className={`${TABLE_HEAD_CLASS} px-4 py-2.5`}>
                    Email
                  </th>
                  <th scope="col" className={`${TABLE_HEAD_CLASS} px-3 py-2.5`}>
                    Status
                  </th>
                  <th scope="col" className={`${TABLE_HEAD_CLASS} px-4 py-2.5 text-right`}>
                    Added
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors duration-150 ease-out hover:bg-white/[0.025]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium break-all text-white">
                          {entry.email}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-white/40">{entry.name}</p>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        aria-label={`Status for ${entry.email}`}
                        title="Change status"
                        value={entry.status}
                        onChange={(event) =>
                          updateStatus(entry.id, event.target.value as WaitlistStatus)
                        }
                        className={`h-7 cursor-pointer rounded-full border px-2 font-mono text-[10px] tracking-[0.06em] uppercase outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${STATUS_META[entry.status].selectClass}`}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_META[status].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] whitespace-nowrap text-white/45">
                      {formatShortDate(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}