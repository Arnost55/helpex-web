"use client";

import { useState } from "react";

type TierId = "READ" | "WRITE" | "EXECUTE" | "SENSITIVE";

interface PermissionTier {
  id: TierId;
  description: string;
  policy: string;
  rule: string;
  dotClass: string;
  activeCardClass: string;
  badgeTextClass: string;
  source: string;
  exampleRequest: string;
  decision: string;
  auditLine: string;
}

const TIERS: PermissionTier[] = [
  {
    id: "READ",
    description: "Answers questions about sensors, cameras, and status.",
    policy: "Allowed",
    rule: "Allowed automatically",
    dotClass: "bg-hx-green",
    activeCardClass:
      "border-hx-border-hover bg-hx-surface-hover shadow-[inset_2px_0_0_var(--color-hx-green)]",
    badgeTextClass: "text-hx-green",
    source: "Frigate NVR",
    exampleRequest: "“Was anyone near the driveway after 10 PM?”",
    decision: "Answered locally from event history. No state changed.",
    auditLine:
      "[14:08:11] gate=guard tier=READ op=frigate.events.list result=ALLOW_PASSIVE",
  },
  {
    id: "WRITE",
    description: "Controls lights, HVAC, and music with quick confirmation.",
    policy: "Asks once",
    rule: "Single-use approval",
    dotClass: "bg-hx-amber",
    activeCardClass:
      "border-hx-border-hover bg-hx-surface-hover shadow-[inset_2px_0_0_var(--color-hx-amber)]",
    badgeTextClass: "text-hx-amber",
    source: "Living Room HVAC",
    exampleRequest: "“Lower living room heating while the south window is open.”",
    decision: "Prompts for one confirmation before changing state.",
    auditLine:
      "[14:09:27] gate=guard tier=WRITE op=hvac.set_target result=ALLOW_ONCE",
  },
  {
    id: "EXECUTE",
    description: "Runs household routines, updates, and custom automations.",
    policy: "Asks every time",
    rule: "Fresh approval every run",
    dotClass: "bg-hx-amber",
    activeCardClass:
      "border-hx-border-hover bg-hx-surface-hover shadow-[inset_2px_0_0_var(--color-hx-amber)]",
    badgeTextClass: "text-hx-amber",
    source: "Backup Routine",
    exampleRequest: "“Run tonight’s local backup snapshot and prune old archives.”",
    decision: "Requires fresh human approval every run and never caches it.",
    auditLine:
      "[14:10:42] gate=guard tier=EXECUTE op=infra.backup.run result=PROMPT_REQUIRED",
  },
  {
    id: "SENSITIVE",
    description: "Unlocks doors, disarms alarms, opens gates.",
    policy: "Blocked",
    rule: "Blocked by default",
    dotClass: "bg-hx-rust-bright",
    activeCardClass:
      "border-hx-border-hover bg-hx-surface-hover shadow-[inset_2px_0_0_var(--color-hx-rust-bright)]",
    badgeTextClass: "text-hx-rust-bright",
    source: "Jablotron JA-100",
    exampleRequest: "“Disarm the downstairs alarm and unlock the side gate.”",
    decision:
      "Blocked before execution. Approve on the alarm panel, not in chat.",
    auditLine:
      "[14:12:04] gate=guard tier=SENSITIVE op=jablotron.disarm result=BLOCKED_AWAITING_MANUAL_APPROVAL",
  },
];

export function PermissionMatrix() {
  const [selectedTier, setSelectedTier] = useState<TierId>("READ");
  const active = TIERS.find((tier) => tier.id === selectedTier) ?? TIERS[0];

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label="Permission tiers"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {TIERS.map((tier) => {
          const isActive = tier.id === selectedTier;
          return (
            <button
              key={tier.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedTier(tier.id)}
              className={[
                "flex h-full min-h-[144px] flex-col justify-between rounded-[12px] border p-4 text-left transition-[border-color,background-color,scale] duration-150 ease-out active:scale-[0.985] sm:min-h-[148px] sm:p-5",
                isActive
                  ? tier.activeCardClass
                  : "border-hx-border-hover bg-hx-surface hover:border-hx-border-strong hover:bg-hx-surface-hover",
              ].join(" ")}
            >
              <span className="block">
                <span className="flex items-center gap-2 font-mono text-xs font-medium text-hx-ink">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${tier.dotClass}`}
                    aria-hidden="true"
                  />
                  {tier.id}
                </span>

                <span className="mt-2 block text-xs leading-relaxed text-hx-muted sm:mt-3 sm:text-sm">
                  {tier.description}
                </span>
              </span>

              <span className="mt-4 block font-mono text-xs font-medium text-hx-ink sm:mt-5">
                {tier.policy}
              </span>
            </button>
          );
        })}
      </div>

      <div
        aria-live="polite"
        aria-atomic="false"
        className="rounded-[12px] border border-hx-border bg-hx-surface-deep p-5 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.035)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hx-border pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] border border-hx-border bg-hx-bg px-2.5 py-0.5 font-mono text-xs font-medium ${active.badgeTextClass}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${active.dotClass}`}
                aria-hidden="true"
              />
              {active.id}
            </span>
            <span className="font-mono text-xs text-hx-muted">
              {active.rule}
            </span>
          </div>

          <span className="font-mono text-xs text-hx-muted">
            Target: <span className="text-hx-ink">{active.source}</span>
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs text-hx-muted">Example trigger</p>
            <p className="mt-1 text-sm text-hx-ink">{active.exampleRequest}</p>
          </div>

          <div>
            <p className="font-mono text-xs text-hx-muted">Decision</p>
            <p className="mt-1 text-sm leading-relaxed text-hx-muted">
              {active.decision}
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Example audit log line"
          className="mt-4 overflow-hidden rounded-[10px] border border-hx-border bg-hx-bg px-3.5 py-3"
        >
          <code className="block whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-hx-muted tabular-nums">
            {active.auditLine}
          </code>
        </div>
      </div>
    </div>
  );
}
