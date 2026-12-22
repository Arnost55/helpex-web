"use client";

import { CheckCircle2, RotateCcw, ShieldAlert, XCircle } from "lucide-react";
import { useState } from "react";

type ZoneId = "living-room" | "gate" | "driveway";
type ApprovalState = "pending" | "approved" | "denied";

interface ZoneInfo {
  id: ZoneId;
  label: string;
  statusLine: string;
}

const ZONES: ZoneInfo[] = [
  {
    id: "living-room",
    label: "Living Room",
    statusLine: "Jablotron · Living Room · window open",
  },
  {
    id: "gate",
    label: "Gate",
    statusLine: "ONVIF · Gate cam · online",
  },
  {
    id: "driveway",
    label: "Driveway",
    statusLine: "Frigate · Driveway · idle",
  },
];

export function CompanionPreview() {
  const [activeZone, setActiveZone] = useState<ZoneId>("gate");
  const [approval, setApproval] = useState<ApprovalState>("pending");

  const currentZone = ZONES.find((zone) => zone.id === activeZone) ?? ZONES[1];

  return (
    <div className="rounded-[14px] border border-[#2A2A27] bg-[#181816] transition-[border-color,transform] duration-200 motion-safe:hover:-translate-y-0.5 hover:border-[#44443F]">
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2A27] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A3A35]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A3A35]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A3A35]" />
          </div>
          <span className="font-mono text-[12px] text-[#F4F3EF]">
            helpex companion
          </span>
        </div>

        <span className="rounded-full border border-[#2A2A27] bg-[#111110] px-2.5 py-0.5 font-mono text-[11px] text-[#9A9993]">
          ~14 MB RAM · Native Slint
        </span>
      </div>

      {/* App body */}
      <div className="grid grid-cols-1 lg:grid-cols-[172px_minmax(0,1fr)]">
        {/* Zones sidebar / mobile pill strip */}
        <aside
          aria-label="Active home zones"
          className="border-b border-[#2A2A27] p-3 lg:border-r lg:border-b-0"
        >
          <p className="mb-2 hidden px-2 font-mono text-[10px] tracking-wider text-[#9A9993] uppercase lg:block">
            Zones
          </p>
          <div className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
            {ZONES.map((zone) => {
              const isSelected = zone.id === activeZone;
              return (
                <button
                  key={zone.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveZone(zone.id)}
                  className={[
                    "inline-flex shrink-0 items-center justify-between gap-2.5 rounded-[10px] border px-3 py-2 text-left text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] lg:w-full",
                    isSelected
                      ? "border-[#44443F] bg-[#22221F] text-[#F4F3EF]"
                      : "border-transparent bg-transparent text-[#9A9993] hover:bg-[#1F1F1C] hover:text-[#F4F3EF]",
                  ].join(" ")}
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
                      aria-hidden="true"
                    />
                    <span className="font-medium">{zone.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Conversation pane */}
        <div className="flex flex-col justify-between p-4 sm:p-5">
          <div>
            {/* Zone status header */}
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#2A2A27] pb-3">
              <div className="inline-flex min-w-0 items-center gap-2 font-mono text-[11px] text-[#9A9993]">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
                  aria-hidden="true"
                />
                <span className="truncate">{currentZone.statusLine}</span>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-[#9A9993]">
                LAN only
              </span>
            </div>

            {/* Messages */}
            <div className="space-y-3.5">
              {/* User message */}
              <div className="flex justify-end">
                <div className="max-w-[90%] rounded-[12px] border border-[#2A2A27] bg-[#22221F] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#F4F3EF]">
                  Is the backyard gate closed? If not, remind me at sunset.
                </div>
              </div>

              {/* Assistant reply */}
              <div className="flex justify-start">
                <div className="max-w-[94%] space-y-1.5">
                  <p className="font-mono text-[10px] tracking-wide text-[#9A9993] uppercase">
                    HelpeX · local core
                  </p>
                  <p className="text-[13px] leading-relaxed text-[#F4F3EF]">
                    Checking the local ONVIF camera at the backyard gate.
                    It&apos;s latched closed right now — no motion since 18:14.
                    I&apos;ll still send you a quiet check-in at sunset just in
                    case.
                  </p>
                </div>
              </div>

              {/* Inline permission gate card */}
              <div
                aria-live="polite"
                className={[
                  "rounded-[12px] border p-3.5 transition-colors duration-200",
                  approval === "pending"
                    ? "border-[#D97706]/45 bg-[#D97706]/6"
                    : "border-[#2A2A27] bg-[#141412]",
                ].join(" ")}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-wide text-[#D97706]">
                    <ShieldAlert
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>ALLOW ACTION?</span>
                  </div>
                  <span className="rounded-[6px] border border-[#D97706]/40 bg-[#181816] px-2 py-0.5 font-mono text-[10px] font-medium text-[#D97706]">
                    WRITE
                  </span>
                </div>

                <p className="mt-2 text-[13px] leading-relaxed text-[#F4F3EF]">
                  Pause living room heating while the south window is open
                  (detected by Jablotron sensor).
                </p>

                {approval === "pending" ? (
                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setApproval("denied")}
                      className="inline-flex h-8 items-center justify-center rounded-[8px] border border-[#2A2A27] bg-[#181816] px-3 font-mono text-[11px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:border-[#44443F] hover:bg-[#22221F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                    >
                      DENY
                    </button>
                    <button
                      type="button"
                      onClick={() => setApproval("approved")}
                      className="inline-flex h-8 items-center justify-center rounded-[8px] bg-[#D97706] px-3 font-mono text-[11px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                    >
                      ALLOW (ALWAYS ASK)
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex items-start gap-2 text-[12px] leading-relaxed">
                      {approval === "approved" ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9A9993]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                      <span className="text-[#F4F3EF]">
                        {approval === "approved"
                          ? "Approved once — living room heating paused. Will ask again next time."
                          : "Action denied — heating left unchanged."}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2A2A27] pt-2.5">
                      <code className="font-mono text-[10px] text-[#9A9993]">
                        {approval === "approved"
                          ? "[18:16:04] gate=guard tier=WRITE result=ALLOW_ONCE"
                          : "[18:16:04] gate=guard tier=WRITE result=DENIED_BY_USER"}
                      </code>
                      <button
                        type="button"
                        onClick={() => setApproval("pending")}
                        className="inline-flex items-center gap-1.5 rounded-[6px] px-2 py-1 font-mono text-[10px] text-[#9A9993] transition-colors duration-150 hover:bg-[#22221F] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                      >
                        <RotateCcw
                          className="h-3 w-3"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        Reset demo
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#2A2A27] pt-3">
            <span className="font-mono text-[11px] text-[#9A9993]">
              Interactive preview · Local simulation only
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
