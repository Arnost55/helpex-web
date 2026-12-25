import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowRight, Cpu, Plug, ShieldCheck } from "lucide-react";
import { AsideCard, PageIntro } from "@/components/site-shell";
import { DocLayout, DocSection } from "@/components/subpages/editorial";
import type { DocNavItem } from "@/components/subpages/doc-nav";
import { ReleaseTabs } from "@/components/subpages/release-tabs";

export const metadata: Metadata = {
  title: "Product",
  description: "HelpeX is a permissioned personal agent platform in private alpha.",
};

const NAV_ITEMS: readonly DocNavItem[] = [
  { href: "#capabilities", label: "Capabilities" },
  { href: "#action-flow", label: "Action flow" },
  { href: "#downloads", label: "Alpha builds" },
  { href: "#next-step", label: "Next step" },
];

const CAPABILITIES = [
  {
    id: "providers",
    title: "Provider choice",
    status: "In codebase",
    dotClass: "bg-hx-green",
    icon: Cpu,
    copy: "Provider adapters include cloud options and a local model path. Runtime routing and failover are not presented as universally verified.",
  },
  {
    id: "tools",
    title: "Connected tools",
    status: "In codebase",
    dotClass: "bg-hx-green",
    icon: Plug,
    copy: "Tool discovery and lifecycle code connect the agent to external capabilities. Availability depends on integration and configuration.",
  },
  {
    id: "permissions",
    title: "Permissioned action",
    status: "Active development",
    dotClass: "bg-hx-amber",
    icon: ShieldCheck,
    copy: "Policy evaluation can allow, ask for approval, or deny. The full product interface and deployment are still being built.",
  },
] as const;

const ACTION_STEPS = [
  {
    id: "intent",
    title: "Intent",
    highlight: false,
    copy: "You ask in conversation. The agent restates the goal and names the tool it intends to use.",
  },
  {
    id: "proposal",
    title: "Proposal",
    highlight: false,
    copy: "Reasoning drafts a concrete request with its arguments. A proposal is only a suggestion; nothing has run yet.",
  },
  {
    id: "guard-check",
    title: "Guard check",
    highlight: true,
    copy: "Guard evaluates the proposal against the permission tier for that tool, then allows it, asks you for approval, or denies it.",
  },
  {
    id: "execution",
    title: "Authorized execution",
    highlight: false,
    copy: "Only after Guard allows it does the tool run, and the outcome is recorded so you can see what happened.",
  },
] as const;

export default function ProductPage() {
  return (
    <div className="bg-hx-bg font-sans text-hx-ink">
      <PageIntro
        index="01"
        eyebrow="Product / Private alpha"
        title="Coordinate tools. Ask before acting."
        description="HelpeX connects conversation, local integrations, and an explicit permission boundary — so an agent can help without holding unrestricted authority."
        aside={
          <AsideCard label="Alpha snapshot">
            <dl className="mt-4 flex flex-1 flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-4 border-b border-hx-border pb-3">
                <dt className="text-hx-muted">Stage</dt>
                <dd className="font-medium text-hx-ink">Private alpha</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-hx-border pb-3">
                <dt className="text-hx-muted">Install</dt>
                <dd className="font-medium text-hx-ink">Source build only</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-hx-border pb-3">
                <dt className="text-hx-muted">Desktop UI</dt>
                <dd className="font-medium text-hx-ink">Native desktop</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-hx-muted">Approval</dt>
                <dd className="font-medium text-hx-ink">Separate Guard gate</dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-hx-border pt-3 text-xs text-hx-muted">
              Reasoning can propose. Guard decides.
            </p>
          </AsideCard>
        }
      />

      <DocLayout items={NAV_ITEMS}>
        <DocSection
          id="capabilities"
          label="Capabilities under development"
          title="What the platform is being built to do"
        >
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const IconComponent = item.icon;
              return (
                <li
                  key={item.id}
                  className="hx-panel hx-hover-lift flex flex-col justify-between rounded-2xl p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-hx-border bg-hx-surface-subtle text-hx-amber">
                        <IconComponent
                          className="h-4 w-4"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-hx-muted">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.dotClass}`}
                          aria-hidden="true"
                        />
                        <span>{item.status}</span>
                      </p>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-medium tracking-[-0.015em] text-hx-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-hx-ink-secondary">
                      {item.copy}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="text-xs leading-relaxed text-hx-muted">
            Status reflects what is present in the codebase today, not a
            shipped product surface.
          </p>
        </DocSection>

        <DocSection
          id="action-flow"
          label="A proposed flow"
          title="Ask. Check. Approve."
          intro="How a request is meant to move through HelpeX once the platform is complete. This is a conceptual model, not a live trace."
        >
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {ACTION_STEPS.map((step, index) => (
              <li
                key={step.id}
                className={[
                  "hx-panel hx-hover-lift rounded-2xl p-5 sm:p-6",
                  step.highlight
                    ? "border-hx-amber/20 bg-hx-amber-soft/55 shadow-[inset_0_2px_0_var(--color-hx-amber)]"
                    : "",
                ].join(" ")}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs leading-6 tabular-nums ${
                      step.highlight ? "text-hx-amber" : "text-hx-muted"
                    }`}
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {step.highlight && (
                    <span className="rounded-md border border-hx-amber/25 bg-hx-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-hx-amber">
                      Gate
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-display text-lg leading-6 font-medium tracking-[-0.015em] text-hx-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-hx-ink-secondary">
                  {step.copy}
                </p>
              </li>
            ))}
          </ol>
          <p className="max-w-2xl text-xs leading-relaxed text-hx-muted">
            Guard is HelpeX&apos;s permission gate. It is separate from the
            reasoning loop: reasoning can propose, Guard decides whether the
            proposal is allowed, needs your approval, or is denied.
          </p>
        </DocSection>

        <DocSection
          id="downloads"
          label="Releases / Alpha builds"
          title="Alpha builds, source first"
          intro="Private alpha targets for Desktop, ARM boards, and Linux. Source build required; no public installer or checksum is published yet."
        >
          <ReleaseTabs />
        </DocSection>

        <DocSection
          id="next-step"
          label="Next step"
          title="Help shape what comes next"
          intro="HelpeX is an early-stage startup in private alpha. Not all code is public, and there is no public installer yet — tell us which device or provider you want supported."
        >
          <div className="rounded-3xl border border-white/[0.08] bg-[#141416] p-8 text-[#f4f3ef] sm:p-12">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/55">
              Early-stage startup · Private alpha
            </p>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75">
              Explore what is available for developers or share the hardware and
              providers you want supported next.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/contact/"
                className="hx-btn-light group inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium active:scale-[0.98]"
              >
                <span>Contact HelpeX</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/developers/"
                className="hx-btn-ghost-dark inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium active:scale-[0.98]"
              >
                <span>Developer docs</span>
              </Link>
            </div>
          </div>
        </DocSection>
      </DocLayout>
    </div>
  );
}
