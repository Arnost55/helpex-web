"use client";

import { useState } from "react";

type TierId = "READ" | "WRITE" | "EXECUTE" | "SENSITIVE";

interface PermissionTier {
  id: TierId;
  description: string;
  policyTag: string;
  policyLabel: string;
  dotClass: string;
  activeCardClass: string;
  badgeClass: string;
  source: string;
  exampleRequest: string;
  decision: string;
  auditLine: string;
}

const TIERS: PermissionTier[] = [
  {
    id: "READ",
    description: "Answers questions about sensors, cameras, and status.",
    policyTag: "Passive.",
    policyLabel: "Allowed automatically",
    dotClass: "bg-[#22C55E]",
    activeCardClass: "border-[#22C55E]/50 bg-[#1F1F1C] motion-safe:-translate-y-0.5",
    badgeClass: "border-[#22C55E]/40 text-[#22C55E]",
    source: "Frigate NVR",
    exampleRequest: "“Was anyone near the driveway after 10 PM?”",
    decision: "Answered locally from event history. No state changed.",
    auditLine:
      "[14:08:11] gate=guard tier=READ op=frigate.events.list result=ALLOW_PASSIVE",
  },
  {
    id: "WRITE",
    description: "Controls lights, HVAC, and music with quick confirmation.",
    policyTag: "Asks once.",
    policyLabel: "Single-use approval",
    dotClass: "bg-[#D97706]",
    activeCardClass: "border-[#D97706]/60 bg-[#1F1F1C] motion-safe:-translate-y-0.5",
    badgeClass: "border-[#D97706]/45 text-[#D97706]",
    source: "Living Room HVAC",
    exampleRequest: "“Lower living room heating while the south window is open.”",
    decision: "Prompts with an inline confirmation card before changing state.",
    auditLine:
      "[14:09:27] gate=guard tier=WRITE op=hvac.set_target result=ALLOW_ONCE",
  },
  {
    id: "EXECUTE",
    description: "Runs household routines, updates, and custom automations.",
    policyTag: "Asks every time.",
    policyLabel: "No standing grant",
    dotClass: "bg-[#D97706]",
    activeCardClass: "border-[#D97706]/60 bg-[#1F1F1C] motion-safe:-translate-y-0.5",
    badgeClass: "border-[#D97706]/45 text-[#D97706]",
    source: "Backup Routine",
    exampleRequest: "“Run tonight’s local backup snapshot and prune old archives.”",
    decision: "Requires fresh human approval every run — never cached.",
    auditLine:
      "[14:10:42] gate=guard tier=EXECUTE op=infra.backup.run result=PROMPT_REQUIRED",
  },
  {
    id: "SENSITIVE",
    description: "Unlocks doors, disarms alarms, opens gates.",
    policyTag: "Hard stop — never automatic.",
    policyLabel: "Blocked by default",
    dotClass: "bg-[#C2410C]",
    activeCardClass: "border-[#C2410C]/60 bg-[#1F1F1C] motion-safe:-translate-y-0.5",
    badgeClass: "border-[#C2410C]/50 text-[#E06A3B]",
    source: "Jablotron JA-100",
    exampleRequest: "“Disarm the downstairs alarm and unlock the side gate.”",
    decision: "Halted fail-closed by Guard until explicitly approved on device.",
    auditLine:
      "[14:12:04] gate=guard tier=SENSITIVE op=jablotron.disarm result=BLOCKED_AWAITING_MANUAL_APPROVAL",
  },
];

export function PermissionMatrix() {
  const [selectedTier, setSelectedTier] = useState<TierId>("SENSITIVE");
  const active = TIERS.find((tier) => tier.id === selectedTier) ?? TIERS[3];

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label="Permission tiers"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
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
                "flex h-full flex-col justify-between rounded-[12px] border p-5 text-left transition-[border-color,background-color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]",
                isActive
                  ? tier.activeCardClass
                  : "border-[#2A2A27] bg-[#181816] hover:border-[#44443F]",
              ].join(" ")}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[12px] font-medium tracking-wide text-[#F4F3EF]">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${tier.dotClass}`}
                      aria-hidden="true"
                    />
                    {tier.id}
                  </span>
                </div>

                <p className="mt-3 text-[13px] leading-relaxed text-[#9A9993]">
                  {tier.description}
                </p>
              </div>

              <p className="mt-5 font-mono text-[11px] font-medium text-[#F4F3EF]">
                {tier.policyTag}
              </p>
            </button>
          );
        })}
      </div>

      {/* Live audit preview strip */}
      <div
        aria-live="polite"
        className="rounded-[12px] border border-[#2A2A27] bg-[#181816] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2A27] pb-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] border bg-[#111110] px-2.5 py-0.5 font-mono text-[11px] font-medium ${active.badgeClass}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${active.dotClass}`}
                aria-hidden="true"
              />
              {active.id}
            </span>
            <span className="font-mono text-[11px] text-[#9A9993]">
              {active.policyLabel}
            </span>
          </div>

          <span className="font-mono text-[11px] text-[#9A9993]">
            Target:{" "}
            <span className="text-[#F4F3EF]">{active.source}</span>
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-center">
          <div className="space-y-1">
            <p className="font-mono text-[10px] tracking-wider text-[#9A9993] uppercase">
              Example trigger
            </p>
            <p className="text-[14px] text-[#F4F3EF]">
              {active.exampleRequest}
            </p>
          </div>

          <div className="space-y-1">
            <p className="font-mono text-[10px] tracking-wider text-[#9A9993] uppercase">
              Gate decision
            </p>
            <p className="text-[14px] text-[#9A9993]">{active.decision}</p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-[10px] border border-[#2A2A27] bg-[#111110] px-3.5 py-2.5">
          <code className="whitespace-nowrap font-mono text-[11px] text-[#9A9993]">
            {active.auditLine}
          </code>
        </div>
      </div>
    </div>
  );
}
