"use client";

import { Cpu, Globe, Plug, ShieldCheck, User, ChevronRight } from "lucide-react";
import { useState } from "react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-hx-amber focus-visible:outline-offset-2";

const COMPONENTS = [
  {
    key: "person",
    label: "You",
    sub: "Intent and control",
    icon: User,
    description:
      "A person sets the goal and remains the decision-maker for consequential actions.",
  },
  {
    key: "core",
    label: "Agent core",
    sub: "Plan and coordinate",
    icon: Cpu,
    description:
      "The core handles conversation and proposes tool calls. It does not own unrestricted system authority.",
  },
  {
    key: "guard",
    label: "Permission layer",
    sub: "Evaluate and gate",
    icon: ShieldCheck,
    description:
      "A separate boundary evaluates action permissions and can require approval or deny a request.",
  },
  {
    key: "tools",
    label: "Connected tools",
    sub: "Tools and services",
    icon: Plug,
    description:
      "Integrations expose capabilities to the agent. Availability and scope depend on the user’s own setup.",
  },
  {
    key: "world",
    label: "Your environment",
    sub: "Local and cloud",
    icon: Globe,
    description:
      "Providers and infrastructure can vary. Local models are one supported direction, not a universal deployment guarantee.",
  },
] as const;

export function ArchitectureMap() {
  const [active, setActive] = useState<string>("guard");
  const activeIndex = Math.max(
    0,
    COMPONENTS.findIndex((item) => item.key === active)
  );
  const selected = COMPONENTS[activeIndex] ?? COMPONENTS[2];
  const SelectedIcon = selected.icon;

  return (
    <div className="hx-panel overflow-hidden rounded-3xl">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <div
          role="tablist"
          aria-label="Architecture components"
          aria-orientation="vertical"
          className="divide-y divide-hx-border border-b border-hx-border bg-hx-surface-subtle lg:border-b-0 lg:border-r"
        >
          {COMPONENTS.map((item, index) => {
            const isActive = item.key === active;
            const ItemIcon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                id={`map-tab-${item.key}`}
                aria-selected={isActive}
                aria-controls="map-detail"
                onClick={() => setActive(item.key)}
                onKeyDown={(event) => {
                  let next = index;
                  if (event.key === "ArrowDown")
                    next = (index + 1) % COMPONENTS.length;
                  else if (event.key === "ArrowUp")
                    next = (index - 1 + COMPONENTS.length) % COMPONENTS.length;
                  else if (event.key === "Home") next = 0;
                  else if (event.key === "End") next = COMPONENTS.length - 1;
                  else return;
                  event.preventDefault();
                  const key = COMPONENTS[next].key;
                  setActive(key);
                  document.getElementById(`map-tab-${key}`)?.focus();
                }}
                className={[
                  "flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors duration-150 ease-out sm:px-5",
                  FOCUS_RING,
                  isActive
                    ? "bg-hx-surface text-hx-ink shadow-[inset_3px_0_0_var(--color-hx-amber)]"
                    : "text-hx-muted hover:bg-hx-surface-hover hover:text-hx-ink",
                ].join(" ")}
              >
                <span
                  className={[
                    "w-5 shrink-0 font-mono text-xs tabular-nums",
                    isActive ? "text-hx-amber" : "text-hx-muted",
                  ].join(" ")}
                >
                  0{index + 1}
                </span>
                <span
                  className={[
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-150",
                    isActive
                      ? "border-hx-amber/25 bg-hx-amber-soft text-hx-amber"
                      : "border-hx-border bg-hx-surface text-hx-muted",
                  ].join(" ")}
                >
                  <ItemIcon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-sm font-medium text-hx-ink">
                    {item.label}
                  </span>
                  <span className="block text-xs text-hx-muted">
                    {item.sub}
                  </span>
                </span>
                <ChevronRight
                  className={[
                    "h-4 w-4 shrink-0 transition-transform duration-150 ease-out",
                    isActive ? "translate-x-0.5 text-hx-amber" : "text-hx-border-strong",
                  ].join(" ")}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <div
          id="map-detail"
          role="tabpanel"
          aria-labelledby={`map-tab-${active}`}
          className="flex min-h-[290px] flex-col justify-between bg-hx-surface p-6 sm:p-8"
        >
          <div key={active} className="hx-enter-soft">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-xs tracking-wide text-hx-muted tabular-nums">
                Component 0{activeIndex + 1} / 05
              </p>
              <span className="rounded-full border border-hx-border bg-hx-surface-subtle px-2.5 py-0.5 font-mono text-[11px] text-hx-ink-secondary">
                {selected.sub}
              </span>
            </div>
            <div className="mt-7 flex h-12 w-12 items-center justify-center rounded-2xl border border-hx-amber/20 bg-hx-amber-soft text-hx-amber">
              <SelectedIcon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-medium tracking-[-0.025em] text-hx-ink sm:text-[28px]">
              {selected.label}
            </h3>
            <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-hx-ink-secondary">
              {selected.description}
            </p>
          </div>

          <div className="mt-8 flex items-center gap-2 border-t border-hx-border pt-4 font-mono text-xs text-hx-muted">
            <span
              className="h-1.5 w-1.5 rounded-full bg-hx-amber"
              aria-hidden="true"
            />
            <span>Illustrative boundary model</span>
          </div>
        </div>
      </div>

      <p className="border-t border-hx-border bg-hx-surface-subtle px-4 py-3 font-mono text-xs text-hx-muted sm:px-6">
        Architecture concept. Not a live network diagram or deployment claim.
      </p>
    </div>
  );
}
