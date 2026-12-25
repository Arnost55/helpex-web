import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowRight } from "lucide-react";
import { AsideCard, PageIntro } from "@/components/site-shell";
import { DocLayout, DocSection } from "@/components/subpages/editorial";
import { ArchitectureMap } from "@/components/subpages/architecture-map";

export const metadata: Metadata = {
  title: "Architecture",
  description: "Explore the modular architecture and permission boundaries HelpeX is building.",
};

const NAV_ITEMS = [
  { href: "#system-map", label: "System map" },
  { href: "#request-flow", label: "Request flow" },
  { href: "#integrations", label: "Integrations" },
  { href: "#modules", label: "Modules" },
  { href: "#status", label: "Status" },
] as const;

const DATA_FLOW_STEPS = [
  { id: "01", label: "Person", sub: "Intent", highlight: false },
  { id: "02", label: "Core", sub: "Reasoning", highlight: false },
  { id: "03", label: "Guard", sub: "Policy gate", highlight: true },
  { id: "04", label: "Integrations", sub: "Tools & connectors", highlight: false },
  { id: "05", label: "Local hardware", sub: "Sensors & NVR", highlight: false },
] as const;

const HARDWARE_SPECS = [
  {
    id: "surveillance",
    name: "Surveillance systems",
    tags: ["Event stream", "Snapshots"],
    status: "Read · default",
    statusClass: "text-hx-green",
    dotClass: "bg-hx-green",
    summary:
      "Full surveillance system support: local event streams and snapshots with read-only defaults and selective escalation.",
    note: "Lightweight detection runs first so routine frames are not forwarded to a vision model.",
  },
  {
    id: "cameras",
    name: "IP cameras",
    tags: ["Local network", "No cloud relay"],
    status: "Untrusted input",
    statusClass: "text-hx-amber",
    dotClass: "bg-hx-amber",
    summary:
      "Local network discovery only. Discovery output stays untrusted until an operator confirms it and supplies credentials.",
    note: "No cloud relay is required and discovery itself makes no authenticated HTTP calls.",
  },
  {
    id: "alarm-panels",
    name: "Alarm panels",
    tags: ["Perimeter", "Alarm control"],
    status: "Read · sensitive",
    statusClass: "text-hx-rust",
    dotClass: "bg-hx-rust",
    summary:
      "Perimeter, window, and alarm sensors with passive READ monitoring and strictly isolated control paths.",
    note: "SENSITIVE arm and disarm operations are hard-gated fail-closed by explicit manual approval.",
  },
] as const;

const ROLE_ROWS = [
  {
    index: "01",
    component: "Core",
    responsibility: "Conversation, provider adapters, planning and coordination.",
    status: "In codebase",
    active: true,
  },
  {
    index: "02",
    component: "Guard",
    responsibility: "Policy decisions, authorization boundaries and approval state.",
    status: "In codebase",
    active: true,
  },
  {
    index: "03",
    component: "Integrations",
    responsibility: "Tool lifecycle and tool invocation behind policy checks.",
    status: "In codebase",
    active: true,
  },
  {
    index: "04",
    component: "Providers",
    responsibility: "Model adapters that can be selected for a supported setup.",
    status: "Adapters in codebase",
    active: true,
  },
  {
    index: "05",
    component: "Local infrastructure",
    responsibility:
      "Optional local components where the chosen provider and deployment support them.",
    status: "Deployment dependent",
    active: false,
  },
] as const;

const UNDERLINE_LINK =
  "inline-flex min-h-11 items-center text-sm text-hx-ink underline decoration-hx-border-strong underline-offset-4 transition-colors duration-150 ease-out hover:decoration-hx-amber";

export default function ArchitecturePage() {
  return (
    <>
      <PageIntro
        index="02"
        eyebrow="Architecture / System map"
        title="Built around clear boundaries."
        description="HelpeX is designed as a set of cooperating parts: an agent core for reasoning, an authorization boundary for policy, and integrations for tools."
        aside={
          <AsideCard label="Core principle">
            <p className="mt-3 text-sm leading-relaxed text-hx-ink">
              Core decides. Guard authorizes. Integrations connects. Vision
              observes. Infra runs it.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-hx-muted">
              This page describes intended boundaries, not a deployment
              guarantee.
            </p>
          </AsideCard>
        }
      />

      <DocLayout items={NAV_ITEMS}>
        <DocSection
          id="system-map"
          label="Modular system"
          title="Explore the relationship"
          intro="Choose a component to see its role in this illustrative model. The repository split reflects these intended responsibilities; the full service topology is not a deployment claim."
        >
          <ArchitectureMap />
          <p className="text-xs leading-relaxed text-hx-muted">
            The model is written in plain language on purpose: component labels
            describe intended responsibilities, not a live service topology.
          </p>
        </DocSection>

        <DocSection
          id="request-flow"
          label="Request and authorization flow"
          title="Intent moves through explicit boundaries"
        >
          <ol
            aria-label="Request and authorization flow"
            className="hx-panel grid grid-cols-1 divide-y divide-hx-border overflow-hidden rounded-2xl md:grid-cols-5 md:divide-x md:divide-y-0"
          >
            {DATA_FLOW_STEPS.map((step) => (
              <li
                key={step.id}
                className={[
                  "flex flex-col justify-between gap-4 p-4 sm:p-5",
                  step.highlight
                    ? "bg-hx-amber-soft/60 shadow-[inset_3px_0_0_var(--color-hx-amber)] md:shadow-[inset_0_3px_0_var(--color-hx-amber)]"
                    : "bg-hx-surface",
                ].join(" ")}
              >
                <span
                  className={
                    step.highlight
                      ? "font-mono text-xs tabular-nums text-hx-amber"
                      : "font-mono text-xs tabular-nums text-hx-muted"
                  }
                >
                  {step.id}
                </span>
                <div>
                  <span className="block font-display text-[15px] font-medium text-hx-ink">
                    {step.label}
                  </span>
                  <span className="mt-1 block text-xs text-hx-ink-secondary">
                    {step.sub}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </DocSection>

        <DocSection
          id="integrations"
          label="Hardware and integrations"
          title="Local sensors, explicit authority"
          intro="Reference boundaries for local cameras, NVR streams, and home-security hardware. Compatibility depends on deployment configuration."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {HARDWARE_SPECS.map((spec) => (
              <article
                key={spec.id}
                className="hx-panel hx-hover-lift flex flex-col justify-between rounded-2xl p-5 sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${spec.statusClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${spec.dotClass}`}
                        aria-hidden="true"
                      />
                      {spec.status}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-medium leading-snug tracking-[-0.015em] text-hx-ink">
                    {spec.name}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {spec.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-hx-border bg-hx-surface-subtle px-2 py-0.5 font-mono text-[11px] text-hx-ink-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-hx-ink-secondary">
                    {spec.summary}
                  </p>
                </div>

                <p className="mt-5 border-t border-hx-border pt-3.5 text-xs leading-relaxed text-hx-muted">
                  {spec.note}
                </p>
              </article>
            ))}
          </div>
        </DocSection>

        <DocSection
          id="modules"
          label="Separation of concerns"
          title="Different jobs, different authority"
        >
          <p className="max-w-2xl text-sm leading-relaxed text-hx-ink-secondary">
            The project’s architecture principle is simple:{" "}
            <strong className="font-medium text-hx-ink">
              Core decides. Guard authorizes. Integrations connects.
            </strong>{" "}
            Each boundary should have a clear responsibility.
          </p>

          <div className="hx-panel overflow-hidden rounded-2xl">
            <div className="hidden grid-cols-[minmax(0,170px)_minmax(0,1fr)_auto] gap-x-6 border-b border-hx-border bg-hx-surface-subtle px-5 py-3 md:grid">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-hx-muted">
                Component
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-hx-muted">
                Responsibility
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-hx-muted">
                Status
              </span>
            </div>

            <ul className="divide-y divide-hx-border">
              {ROLE_ROWS.map((row) => (
                <li
                  key={row.index}
                  className="grid grid-cols-1 gap-y-2 px-5 py-4 transition-colors duration-150 hover:bg-hx-surface-hover/60 md:grid-cols-[minmax(0,170px)_minmax(0,1fr)_auto] md:items-baseline md:gap-x-6"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs tabular-nums text-hx-muted">
                      {row.index}
                    </span>
                    <h3 className="font-display text-[15px] font-medium text-hx-ink">
                      {row.component}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-hx-ink-secondary">
                    {row.responsibility}
                  </p>

                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-hx-muted">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        row.active ? "bg-hx-green" : "bg-hx-border-strong"
                      }`}
                      aria-hidden="true"
                    />
                    {row.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </DocSection>

        <DocSection
          id="status"
          label="What this map does not claim"
          title="An illustrative model, not a service guarantee"
        >
          <p className="max-w-2xl text-sm leading-relaxed text-hx-ink-secondary">
            It is not a live network diagram, service-level guarantee, or
            inventory of connected systems. HelpeX is in private alpha, and
            implementation is continuing across its repositories.
          </p>

          <div className="flex flex-col items-start gap-x-8 gap-y-1 sm:flex-row sm:flex-wrap">
            <Link href="/security/" className={UNDERLINE_LINK}>
              Read the security model
            </Link>
            <Link href="/developers/" className={UNDERLINE_LINK}>
              Developer docs
            </Link>
          </div>
        </DocSection>
      </DocLayout>

      <section className="border-t border-hx-border">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/[0.08] bg-[#141416] p-8 text-[#f4f3ef] sm:flex-row sm:items-center sm:p-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-white/55">
                Next step
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium leading-tight tracking-[-0.025em] text-[#f4f3ef] sm:text-[32px]">
                Extend the system with care.
              </h2>
            </div>
            <Link
              href="/developers/"
              className="hx-btn-light group inline-flex h-11 shrink-0 items-center justify-center gap-2 px-5 text-sm font-medium active:scale-[0.98]"
            >
              Developer docs
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
