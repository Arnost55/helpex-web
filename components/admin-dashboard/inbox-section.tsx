"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Mail, RotateCcw } from "lucide-react";
import {
  Badge,
  BTN_GHOST,
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  INPUT_CLASS,
  Panel,
  SectionHeader,
  formatShortDate,
} from "@/components/admin-dashboard/ui";

type InboxKind = "contact" | "bug";

interface InboxItem {
  id: string;
  kind: InboxKind;
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
  createdAt: string;
  resolved: boolean;
}

interface InboxApiResponse {
  items: InboxItem[];
}

type InboxScope = "open" | "resolved" | "all";

const SMALL_PRIMARY = `${BTN_PRIMARY} !h-7 !px-2.5 !text-[12px]`;
const SMALL_SECONDARY = `${BTN_SECONDARY} !h-7 !px-2.5 !text-[12px]`;
const TAB_ACTIVE =
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[12px] font-medium text-black transition-colors duration-150 ease-out";
const TAB_INACTIVE =
  "inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 text-[12px] font-medium text-white/60 transition-colors duration-150 ease-out hover:border-white/30 hover:text-white";

export function InboxSection() {
  const [items, setItems] = useState<InboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scope, setScope] = useState<InboxScope>("open");
  const [kindFilter, setKindFilter] = useState<"all" | InboxKind>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/inbox", { cache: "no-store" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `Request failed (${response.status})`);
      }
      const data: InboxApiResponse = await response.json();
      setItems(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load inbox.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const counts = useMemo(() => {
    const resolved = items.filter((item) => item.resolved).length;
    return { open: items.length - resolved, resolved, all: items.length };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (scope === "open" && item.resolved) {
        return false;
      }
      if (scope === "resolved" && !item.resolved) {
        return false;
      }
      if (kindFilter !== "all" && item.kind !== kindFilter) {
        return false;
      }
      return true;
    });
  }, [items, scope, kindFilter]);

  async function toggleResolved(item: InboxItem) {
    const nextResolved = !item.resolved;

    // Optimistic update
    setItems((previous) =>
      previous.map((entry) =>
        entry.id === item.id ? { ...entry, resolved: nextResolved } : entry,
      ),
    );
    if (nextResolved && scope === "open" && expandedId === item.id) {
      setExpandedId(null);
    }
    setLiveMessage(
      `${item.kind === "bug" ? "Bug report" : "Contact message"} from ${item.name} ${
        nextResolved ? "marked resolved." : "reopened."
      }`,
    );

    // Persist
    try {
      const response = await fetch("/api/admin/inbox", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, resolved: nextResolved }),
      });
      if (!response.ok) {
        throw new Error("Failed to persist.");
      }
    } catch {
      setLiveMessage("Status updated locally; failed to persist to server.");
    }
  }

  const scopeTabs: Array<{ key: InboxScope; label: string; count: number }> = [
    { key: "open", label: "Open", count: counts.open },
    { key: "resolved", label: "Resolved", count: counts.resolved },
    { key: "all", label: "All", count: counts.all },
  ];

  if (loading && items.length === 0) {
    return (
      <div>
        <SectionHeader
          eyebrow="06 / Contact & bug inbox"
          title="Triage inbox"
          description="Contact-form messages and bug reports."
        />
        <Panel className="mt-5">
          <EmptyState>Loading inbox…</EmptyState>
        </Panel>
      </div>
    );
  }

  if (error && items.length === 0) {
    return (
      <div>
        <SectionHeader
          eyebrow="06 / Contact & bug inbox"
          title="Triage inbox"
          description="Contact-form messages and bug reports."
        />
        <Panel className="mt-5">
          <div className="p-4 text-center">
            <p className="text-[13px] text-white/70">{error}</p>
            <button
              type="button"
              onClick={fetchItems}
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
      <p className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </p>

      <SectionHeader
        eyebrow="06 / Contact & bug inbox"
        title="Triage inbox"
        description="Contact-form messages and bug reports stored in the inbox store."
      />

      <Panel className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter inbox by resolution"
            className="flex flex-wrap gap-1.5"
          >
            {scopeTabs.map((tab) => {
              const isActive = scope === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setScope(tab.key)}
                  className={isActive ? TAB_ACTIVE : TAB_INACTIVE}
                >
                  {tab.label}
                  <span className="font-mono text-[10px] tabular-nums opacity-60">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter inbox by type"
            value={kindFilter}
            onChange={(event) => setKindFilter(event.target.value as "all" | InboxKind)}
            className={`${INPUT_CLASS} sm:w-40`}
          >
            <option value="all">All types</option>
            <option value="contact">Contact</option>
            <option value="bug">Bug</option>
          </select>
        </div>

        {filteredItems.length === 0 ? (
          <EmptyState>
            {scope === "open"
              ? "No open messages. Resolved items stay under the Resolved tab."
              : "No messages match this view."}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-white/10">
            {filteredItems.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <li key={item.id} className="px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={item.kind === "bug" ? "outline" : "dim"}>
                          {item.kind === "bug" ? "Bug" : "Contact"}
                        </Badge>
                        {item.resolved ? <Badge tone="dim">Resolved</Badge> : null}
                        <span className="text-[13px] font-medium text-white">
                          {item.name}
                        </span>
                        <span className="font-mono text-[11px] break-all text-white/35">
                          {item.email}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-snug text-white/75">
                        {item.subject}
                      </p>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.06em] text-white/30 uppercase">
                        {item.source} · {formatShortDate(item.createdAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item.id)
                        }
                        aria-expanded={isExpanded}
                        aria-controls={`inbox-body-${item.id}`}
                        aria-label={`${isExpanded ? "Hide" : "Read"} message: ${item.subject}`}
                        className={BTN_GHOST}
                      >
                        {isExpanded ? "Hide" : "Read"}
                        <ChevronDown
                          className={`h-3 w-3 transition-transform duration-150 ease-out ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleResolved(item)}
                        className={item.resolved ? SMALL_SECONDARY : SMALL_PRIMARY}
                      >
                        {item.resolved ? (
                          <>
                            <RotateCcw
                              className="h-3 w-3"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            Reopen
                          </>
                        ) : (
                          <>
                            <Check
                              className="h-3 w-3"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            Mark resolved
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div
                      id={`inbox-body-${item.id}`}
                      className="mt-3 rounded-md border border-white/10 bg-black p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <span className="font-mono text-[10px] tracking-[0.08em] text-white/35 uppercase">
                          Message
                        </span>
                        <a
                          href={`mailto:${item.email}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-white/50 underline decoration-white/20 underline-offset-2 transition-colors duration-150 hover:text-white"
                        >
                          <Mail className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                          Reply by email
                        </a>
                      </div>
                      <p className="mt-3 text-[13px] leading-relaxed whitespace-pre-wrap text-white/70">
                        {item.message}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}