import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowRight } from "lucide-react";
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
    copy: "Provider adapters include cloud options and a local Ollama path. Runtime routing and failover are not presented as universally verified.",
  },
  {
    id: "tools",
    title: "Connected tools",
    status: "In codebase",
    dotClass: "bg-hx-green",
    copy: "MCP tool discovery and lifecycle code connect the agent to external capabilities. Availability depends on integration and configuration.",
  },
  {
    id: "permissions",
    title: "Permissioned action",
    status: "Active development",
    dotClass: "bg-hx-amber",
    copy: "Policy evaluation can allow, ask for approval, or deny. The full product interface and deployment are still being built.",
  },
] as const;

const ACTION_STEPS = [
  {
    id: "intent",
    title: "Intent",
    copy: "You ask in conversation. The agent restates the goal and names the tool it intends to use.",
  },
  {
    id: "proposal",
    title: "Proposal",
    copy: "Reasoning drafts a concrete request with its arguments. A proposal is only a suggestion; nothing has run yet.",
  },
  {
    id: "guard-check",
    title: "Guard check",
    copy: "Guard evaluates the proposal against the permission tier for that tool, then allows it, asks you for approval, or denies it.",
  },
  {
    id: "execution",
    title: "Authorized execution",
    copy: "Only after Guard allows it does the tool run, and the outcome is recorded so you can see what happened.",
  },
] as const;

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-hx-amber focus-visible:outline-offset-2";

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
                <dd className="font-medium text-hx-ink">Native Slint</dd>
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
          <ul className="border-t border-hx-border">
            {CAPABILITIES.map((item) => (
              <li key={item.id} className="border-b border-hx-border py-6">
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.01em] text-hx-ink">
                    {item.title}
                  </h3>
                  <p className="flex items-center gap-2 text-xs text-hx-muted sm:justify-end">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.dotClass}`}
                      aria-hidden="true"
                    />
                    <span>{item.status}</span>
                  </p>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-hx-muted">
                  {item.copy}
                </p>
              </li>
            ))}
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
          <ol className="border-t border-hx-border">
            {ACTION_STEPS.map((step, index) => (
              <li
                key={step.id}
                className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 gap-y-1 border-b border-hx-border py-5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-6"
              >
                <span
                  className="font-mono text-xs leading-6 text-hx-muted tabular-nums"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-lg leading-6 font-semibold tracking-[-0.01em] text-hx-ink">
                  {step.title}
                </h3>
                <p className="col-start-2 max-w-2xl text-sm leading-relaxed text-hx-muted">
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
          intro="Private alpha targets for Desktop, Raspberry Pi, and Linux. Source build required; no public installer or checksum is published yet."
        >
          <ReleaseTabs />
        </DocSection>

        <DocSection
          id="next-step"
          label="Next step"
          title="Help shape what comes next"
          intro="The alpha is built in the open and installed from source. Try it on your own hardware, or tell us which device or provider you want supported."
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact/"
              className={`group inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-hx-amber px-5 text-sm font-medium text-hx-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] transition-[background-color,scale] duration-150 ease-out hover:bg-hx-amber-hover active:scale-[0.97] ${FOCUS_RING}`}
            >
              <span>Contact HelpeX</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/developers/"
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-hx-border bg-transparent px-5 text-sm font-medium text-hx-ink transition-[color,background-color,border-color,scale] duration-150 ease-out hover:border-hx-border-hover hover:bg-hx-surface active:scale-[0.97] ${FOCUS_RING}`}
            >
              <span>Developer docs</span>
            </Link>
          </div>
        </DocSection>
      </DocLayout>
    </div>
  );
}
