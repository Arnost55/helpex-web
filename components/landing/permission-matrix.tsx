"use client";

import { useState } from "react";

type TierId = "READ" | "WRITE" | "EXECUTE" | "SENSITIVE";

interface PermissionTier {
  id: TierId;
  policyLabel: string;
  ruleHeadline: string;
  description: string;
  underlineClass: string;
  accentTextClass: string;
  source: string;
  exampleRequest: string;
  decision: string;
  auditPrefix: string;
  auditResult: string;
}

const TIERS: PermissionTier[] = [
  {
    id: "READ",
    policyLabel: "Allowed",
    ruleHeadline: "Allowed automatically",
    description:
      "Answers questions about sensors, cameras, and status without changing device state.",
    underlineClass: "bg-hx-green-dark",
    accentTextClass: "text-hx-green-dark",
    source: "Surveillance system",
    exampleRequest: "“Was anyone near the driveway after 10 PM?”",
    decision: "Answered locally from event history. No state changed.",
    auditPrefix: "[14:08:11] gate=guard tier=READ op=surveillance.events.list ",
    auditResult: "result=ALLOW_PASSIVE",
  },
  {
    id: "WRITE",
    policyLabel: "Asks once",
    ruleHeadline: "Single-use approval",
    description:
      "Controls lights, HVAC, and everyday settings with one explicit confirmation.",
    underlineClass: "bg-hx-amber-dark",
    accentTextClass: "text-hx-amber-dark",
    source: "Living Room HVAC",
    exampleRequest:
      "“Lower living room heating while the south window is open.”",
    decision: "Prompts for one confirmation before changing state.",
    auditPrefix: "[14:09:27] gate=guard tier=WRITE op=hvac.set_target ",
    auditResult: "result=ALLOW_ONCE",
  },
  {
    id: "EXECUTE",
    policyLabel: "Asks every time",
    ruleHeadline: "Fresh approval every run",
    description:
      "Runs household routines, updates, and custom automations without caching consent.",
    underlineClass: "bg-hx-amber-dark",
    accentTextClass: "text-hx-amber-dark",
    source: "Local Backup Routine",
    exampleRequest:
      "“Run tonight’s local backup snapshot and prune old archives.”",
    decision:
      "Requires fresh human approval every run and never caches the permission.",
    auditPrefix: "[14:10:42] gate=guard tier=EXECUTE op=infra.backup.run ",
    auditResult: "result=PROMPT_REQUIRED",
  },
  {
    id: "SENSITIVE",
    policyLabel: "Blocked",
    ruleHeadline: "Blocked by default",
    description:
      "Unlocks doors, disarms alarms, and opens gates. Refused from chat by policy.",
    underlineClass: "bg-hx-rust-bright",
    accentTextClass: "text-hx-rust-bright",
    source: "Alarm panel",
    exampleRequest: "“Disarm the downstairs alarm and unlock the side gate.”",
    decision:
      "Blocked before execution. Approve on the alarm panel, not in chat.",
    auditPrefix: "[14:12:04] gate=guard tier=SENSITIVE op=alarm.disarm ",
    auditResult: "result=BLOCKED_AWAITING_MANUAL_APPROVAL",
  },
];

export function PermissionMatrix() {
  const [selectedTier, setSelectedTier] = useState<TierId>("READ");
  const active = TIERS.find((tier) => tier.id === selectedTier) ?? TIERS[0];

  return (
    <div>
      {/* Horizontal underline tab bar */}
      <div
        role="group"
        aria-label="Permission tiers"
        className="flex flex-wrap gap-x-8 gap-y-2 border-b border-white/10"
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
                "relative flex min-h-12 items-baseline gap-2.5 pb-4 pt-1 text-left transition-[color,border-color] duration-250 ease-[cubic-bezier(0.4,0,0.2,1)]",
                isActive ? "text-white" : "text-[#9f9e96] hover:text-[#e2e1dc]",
              ].join(" ")}
            >
              <span className="font-mono text-xs font-medium tracking-wider">
                {tier.id}
              </span>
              <span
                className={[
                  "text-xs",
                  isActive ? tier.accentTextClass : "text-[#8e8d85]",
                ].join(" ")}
              >
                {tier.policyLabel}
              </span>

              {isActive && (
                <span
                  aria-hidden="true"
                  className={`hx-enter-soft absolute inset-x-0 bottom-[-1px] h-[2px] ${tier.underlineClass}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Open 2-column asymmetric split */}
      <div
        key={active.id}
        aria-live="polite"
        aria-atomic="false"
        className="hx-enter-soft grid gap-10 pt-10 sm:pt-12 lg:grid-cols-[1fr_1.15fr] lg:items-start lg:gap-16"
      >
        {/* Left: policy headline, description, target */}
        <div className="flex flex-col justify-between gap-8">
          <div>
            <p className={`font-mono text-xs font-medium ${active.accentTextClass}`}>
              {active.id} tier
            </p>
            <h3 className="mt-3 font-display text-3xl leading-[1.1] font-medium tracking-[-0.025em] text-white sm:text-[36px]">
              {active.ruleHeadline}
            </h3>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#b4b3ac]">
              {active.description}
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-white/10 pt-5 text-sm">
            <span className="text-[#9f9e96]">Target:</span>
            <span className="font-medium text-[#f7f6f2]">{active.source}</span>
          </div>
        </div>

        {/* Right: elevated dark surface */}
        <div className="rounded-2xl bg-white/[0.04] p-6 sm:p-8">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#9f9e96]">
                Example trigger
              </p>
              <p className="mt-2 text-lg leading-snug text-white">
                {active.exampleRequest}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#9f9e96]">Decision</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#c6c5be]">
                {active.decision}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Example audit log line"
            className="mt-7 rounded-xl bg-black/40 px-4 py-3.5"
          >
            <code className="block whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#a8a79f] tabular-nums">
              {active.auditPrefix}
              <span className={active.accentTextClass}>
                {active.auditResult}
              </span>
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
