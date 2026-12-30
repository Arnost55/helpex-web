"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  Badge,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  Panel,
  SectionHeader,
  TABLE_HEAD_CLASS,
  formatShortDate,
} from "@/components/admin-dashboard/ui";
import { assetPath } from "@/lib/asset-path";

type WaitlistStatus = "pending" | "invited" | "accepted" | "declined";

interface WaitlistLead {
  id: number;
  email: string;
  name: string;
  status: WaitlistStatus;
  createdAt: string;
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
    safe = "'" + safe;
  }
  if (/[",\r\n]/.test(safe)) {
    return '"' + safe.replace(/"/g, '""') + '"';
  }
  return safe;
}

export function WaitlistSection() {
  const [leads, setLeads] = useState<WaitlistLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(assetPath("/api/admin/waitlist/"), {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Could not load waitlist.");
      }
      const data = (await response.json()) as { entries: WaitlistLead[] };
      setLeads(data.entries ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error while loading waitlist.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  const statusCounts = useMemo(() => {
    const counts: Record<WaitlistStatus, number> = { pending: 0, invited: 0, accepted: 0, declined: 0 };
    for (const lead of leads) {
      counts[lead.status] = (counts[lead.status] ?? 0) + 1;
    }
    return counts;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead: WaitlistLead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) {
        return false;
      }
      if (needle && !lead.email.toLowerCase().includes(needle) && !lead.name.toLowerCase().includes(needle)) {
        return false;
      }
      return true;
    });
  }, [leads, statusFilter, query]);

  async function updateStatus(id: number, status: WaitlistStatus) {
    try {
      const response = await fetch(assetPath("/api/admin/waitlist/"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) {
        throw new Error("Could not update status.");
      }
      void fetchLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  async function softDelete(id: number) {
    if (!window.confirm("Soft-delete this waitlist entry?")) {
      return;
    }
    try {
      const response = await fetch(assetPath("/api/admin/waitlist/?id=" + id), {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!response.ok) {
        throw new Error("Could not remove entry.");
      }
      void fetchLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove entry.");
    }
  }

  async function restoreEntry(id: number) {
    try {
      const response = await fetch(assetPath("/api/admin/waitlist/restore/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id }),
      });
      if (!response.ok) {
        throw new Error("Could not restore entry.");
      }
      void fetchLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not restore entry.");
    }
  }

  function exportCsv() {
    const url = new URL(assetPath("/api/admin/export/"), window.location.origin);
    // Export exactly what the admin is currently looking at: active (non
    // soft-deleted) rows matching the active status/search filters.
    url.searchParams.set("view", "active");
    if (statusFilter !== "all") {
      url.searchParams.set("status", statusFilter);
    }
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      url.searchParams.set("q", trimmedQuery);
    }
    window.location.href = url.toString();
  }

  return (
    <div>
      <SectionHeader
        eyebrow="01 / Waitlist & leads"
        title="Waitlist signups"
        description="Filter signups, triage status, and export the current view. Data is loaded from the live waitlist API."
      >
        <button
          type="button"
          onClick={exportCsv}
          disabled={filteredLeads.length === 0 || loading}
          className={BTN_PRIMARY}
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Export CSV
        </button>
      </SectionHeader>

      {error && (
        <p className="mt-4 rounded-md border border-white/15 bg-white/[0.03] px-3 py-2 text-[12px] text-white/75">
          {error}
        </p>
      )}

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
                aria-label="Search waitlist leads"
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
            {filteredLeads.length} shown · {statusCounts.pending} pending · {statusCounts.invited} invited · {statusCounts.accepted} accepted · {statusCounts.declined} declined
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <p className="text-[13px] text-white/45">Loading waitlist entries…</p>
          </div>
        ) : filteredLeads.length === 0 ? (
          <EmptyState>No signups match this view.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th scope="col" className={`${TABLE_HEAD_CLASS} px-4 py-2.5`}>Email</th>
                  <th scope="col" className={`${TABLE_HEAD_CLASS} px-3 py-2.5`}>Status</th>
                  <th scope="col" className={`${TABLE_HEAD_CLASS} px-4 py-2.5 text-right`}>Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="transition-colors duration-150 ease-out hover:bg-white/[0.025]"
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium break-all text-white">{lead.email}</span>
                      <p className="mt-0.5 text-[11px] text-white/40">{lead.name}</p>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        aria-label={`Status for ${lead.email}`}
                        title="Change status"
                        value={lead.status}
                        onChange={(event) => updateStatus(lead.id, event.target.value as WaitlistStatus)}
                        className={`h-7 cursor-pointer rounded-full border px-2 font-mono text-[10px] uppercase outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${STATUS_META[lead.status as WaitlistStatus].selectClass}`}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_META[status].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] whitespace-nowrap text-white/45">
                      {formatShortDate(lead.createdAt)}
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
