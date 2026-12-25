"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  MOCK_WAITLIST_LEADS,
  type WaitlistLead,
  type WaitlistStatus,
} from "@/lib/admin-mock-data";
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

type StatusFilter = "all" | WaitlistStatus;

const STATUSES: WaitlistStatus[] = ["new", "invited", "archived"];

const STATUS_META: Record<WaitlistStatus, { label: string; selectClass: string }> = {
  new: { label: "New", selectClass: "border-white/35 bg-black text-white" },
  invited: { label: "Invited", selectClass: "border-white bg-white text-black" },
  archived: { label: "Archived", selectClass: "border-white/10 bg-black text-white/40" },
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
  const [leads, setLeads] = useState<WaitlistLead[]>(() =>
    MOCK_WAITLIST_LEADS.map((lead) => ({ ...lead })),
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [query, setQuery] = useState("");

  const sources = useMemo(
    () => [...new Set(leads.map((lead) => lead.source))].sort(),
    [leads],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<WaitlistStatus, number> = {
      new: 0,
      invited: 0,
      archived: 0,
    };
    for (const lead of leads) {
      counts[lead.status] += 1;
    }
    return counts;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) {
        return false;
      }
      if (sourceFilter !== "all" && lead.source !== sourceFilter) {
        return false;
      }
      if (
        needle &&
        !lead.email.toLowerCase().includes(needle) &&
        !lead.name.toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [leads, statusFilter, sourceFilter, query]);

  function updateStatus(id: string, status: WaitlistStatus) {
    setLeads((previous) =>
      previous.map((lead) => (lead.id === id ? { ...lead, status } : lead)),
    );
  }

  function exportCsv() {
    const header = ["email", "name", "source", "status", "created_at"];
    const rows = filteredLeads.map((lead) => [
      lead.email,
      lead.name,
      lead.source,
      lead.status,
      lead.createdAt,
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

  return (
    <div>
      <SectionHeader
        eyebrow="01 / Waitlist & leads"
        title="Waitlist signups"
        description="Filter signups, triage status, and export the current view. Mock data — changes stay in local state until wired to API routes."
      >
        <button
          type="button"
          onClick={exportCsv}
          disabled={filteredLeads.length === 0}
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

            <select
              aria-label="Filter waitlist by source"
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value)}
              className={`${INPUT_CLASS} sm:w-48`}
            >
              <option value="all">All sources</option>
              {sources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </div>

          <p className="font-mono text-[10px] tracking-[0.06em] whitespace-nowrap text-white/40 uppercase">
            {filteredLeads.length} shown · {statusCounts.new} new ·{" "}
            {statusCounts.invited} invited · {statusCounts.archived} archived
          </p>
        </div>

        {filteredLeads.length === 0 ? (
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
                    Source / UTM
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
                {filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="transition-colors duration-150 ease-out hover:bg-white/[0.025]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium break-all text-white">
                          {lead.email}
                        </span>
                        {lead.source === "codecon" ? (
                          <Badge tone="outline">CodeCon</Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] text-white/40">{lead.name}</p>
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-mono text-[11px] text-white/60">
                        {lead.source}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        aria-label={`Status for ${lead.email}`}
                        title="Change status"
                        value={lead.status}
                        onChange={(event) =>
                          updateStatus(lead.id, event.target.value as WaitlistStatus)
                        }
                        className={`h-7 cursor-pointer rounded-full border px-2 font-mono text-[10px] tracking-[0.06em] uppercase outline-none transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${STATUS_META[lead.status].selectClass}`}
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
