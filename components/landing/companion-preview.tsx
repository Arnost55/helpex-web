"use client";

import { CheckCircle2, RotateCcw, ShieldAlert, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type ZoneId = "living-room" | "gate" | "driveway";
type ApprovalState = "pending" | "approved" | "denied";

interface ZoneInfo {
  id: ZoneId;
  label: string;
  statusLine: string;
  approvalQuestion: string;
  target: string;
  operation: string;
}

const ZONES: ZoneInfo[] = [
  {
    id: "living-room",
    label: "Living Room",
    statusLine: "Jablotron · Living Room · window open",
    approvalQuestion:
      "Pause living room heating while the south window is open (detected by Jablotron sensor).",
    target: "Living Room HVAC",
    operation: "hvac.set_target",
  },
  {
    id: "gate",
    label: "Gate",
    statusLine: "ONVIF · Gate cam · online",
    approvalQuestion:
      "Open the side gate for the courier and close it again after two minutes.",
    target: "Gate access",
    operation: "onvif.gate.open",
  },
  {
    id: "driveway",
    label: "Driveway",
    statusLine: "Frigate · Driveway · idle",
    approvalQuestion:
      "Turn on the driveway light for five minutes when motion is detected.",
    target: "Driveway light",
    operation: "light.driveway.on",
  },
];

export function CompanionPreview() {
  const [activeZone, setActiveZone] = useState<ZoneId>("gate");
  const [approval, setApproval] = useState<ApprovalState>("pending");
  const statusRef = useRef<HTMLParagraphElement>(null);
  const allowRef = useRef<HTMLButtonElement>(null);
  const interacted = useRef(false);

  const currentZone = ZONES.find((zone) => zone.id === activeZone) ?? ZONES[1];

  useEffect(() => {
    if (!interacted.current) return;
    if (approval === "pending") {
      allowRef.current?.focus();
    } else {
      statusRef.current?.focus();
    }
  }, [approval]);

  function selectZone(zoneId: ZoneId) {
    interacted.current = false;
    setActiveZone(zoneId);
    setApproval("pending");
  }

  function decide(next: ApprovalState) {
    interacted.current = true;
    setApproval(next);
  }

  function resetDemo() {
    interacted.current = true;
    setApproval("pending");
  }

  const resultCode =
    approval === "approved"
      ? `result=ALLOW_ONCE`
      : approval === "denied"
        ? `result=DENIED_BY_USER`
        : `result=AWAITING_APPROVAL`;

  return (
    <div className="rounded-[14px] border border-hx-border bg-hx-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hx-border px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A3A35]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A3A35]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A3A35]" />
          </div>
          <span className="font-mono text-xs text-hx-ink">
            helpex companion
          </span>
        </div>

        <span className="rounded-full border border-hx-border bg-hx-bg px-2.5 py-0.5 font-mono text-[11px] text-hx-muted">
          Concept preview · Native Slint
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[172px_minmax(0,1fr)]">
        <aside
          aria-label="Active home zones"
          className="border-b border-hx-border p-3 lg:border-r lg:border-b-0"
        >
          <p className="mb-2 hidden px-2 font-mono text-[11px] tracking-wider text-hx-muted uppercase lg:block">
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
                  onClick={() => selectZone(zone.id)}
                  className={[
                    "inline-flex min-h-11 shrink-0 items-center justify-between gap-2.5 rounded-[10px] border px-3 py-2 text-left text-[13px] transition-colors duration-150 lg:w-full",
                    isSelected
                      ? "border-hx-border-hover bg-hx-surface-hover text-hx-ink"
                      : "border-transparent bg-transparent text-hx-muted hover:bg-hx-surface-hover hover:text-hx-ink",
                  ].join(" ")}
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-hx-green"
                      aria-hidden="true"
                    />
                    <span className="font-medium">{zone.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="flex flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-hx-border pb-3">
              <div className="inline-flex min-w-0 items-center gap-2 font-mono text-xs text-hx-muted">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-hx-green"
                  aria-hidden="true"
                />
                <span className="truncate">{currentZone.statusLine}</span>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-hx-muted">
                LAN only
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="flex justify-end">
                <div className="max-w-[90%] rounded-[12px] border border-hx-border bg-hx-surface-hover px-3.5 py-2.5 text-[13px] leading-relaxed text-hx-ink">
                  Is the backyard gate closed? If not, remind me at sunset.
                </div>
              </div>

              <div className="flex justify-start">
                <div className="max-w-[94%] space-y-1.5">
                  <p className="font-mono text-[11px] tracking-wide text-hx-muted uppercase">
                    HelpeX · local core
                  </p>
                  <p className="text-[13px] leading-relaxed text-hx-ink">
                    Checking the local ONVIF camera at the backyard gate.
                    It&apos;s latched closed right now — no motion since 18:14.
                    I&apos;ll still send you a quiet check-in at sunset just in
                    case.
                  </p>
                </div>
              </div>

              <div
                aria-live="polite"
                className={[
                  "rounded-[12px] border p-3.5 transition-colors duration-200",
                  approval === "pending"
                    ? "border-hx-amber/45 bg-hx-amber/5"
                    : "border-hx-border bg-hx-bg",
                ].join(" ")}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wide text-hx-amber">
                    <ShieldAlert
                      className="h-4 w-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Allow action?</span>
                  </div>
                  <span className="rounded-[6px] border border-hx-amber/40 bg-hx-surface px-2 py-0.5 font-mono text-[11px] font-medium text-hx-amber">
                    WRITE
                  </span>
                </div>

                <p className="mt-2 text-[13px] leading-relaxed text-hx-ink">
                  {currentZone.approvalQuestion}
                </p>

                {approval === "pending" ? (
                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => decide("denied")}
                      className="inline-flex min-h-11 items-center justify-center rounded-[8px] border border-hx-border bg-hx-surface px-4 font-mono text-xs font-medium text-hx-ink transition-colors duration-150 hover:border-hx-border-hover hover:bg-hx-surface-hover"
                    >
                      Deny
                    </button>
                    <button
                      ref={allowRef}
                      type="button"
                      onClick={() => decide("approved")}
                      className="inline-flex min-h-11 items-center justify-center rounded-[8px] bg-hx-amber px-4 font-mono text-xs font-medium text-hx-bg transition-colors duration-150 hover:bg-hx-amber-hover"
                    >
                      Allow once
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    <p
                      ref={statusRef}
                      tabIndex={-1}
                      className="flex items-start gap-2 text-[12px] leading-relaxed text-hx-ink"
                    >
                      {approval === "approved" ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-hx-green"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-hx-muted"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {approval === "approved"
                          ? `${currentZone.target} approved once. Will ask again next time.`
                          : `${currentZone.target} denied. Nothing changed.`}
                      </span>
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hx-border pt-2.5">
                      <code className="font-mono text-[11px] text-hx-muted">
                        {`[18:16:04] gate=guard tier=WRITE op=${currentZone.operation} ${resultCode}`}
                      </code>
                      <button
                        type="button"
                        onClick={resetDemo}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-[6px] px-2 py-1 font-mono text-[11px] text-hx-muted transition-colors duration-150 hover:bg-hx-surface-hover hover:text-hx-ink"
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

          <div className="mt-4 flex items-center justify-between border-t border-hx-border pt-3">
            <span className="font-mono text-xs text-hx-muted">
              Concept preview · Local simulation only
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
