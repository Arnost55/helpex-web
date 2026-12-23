import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowRight, Plug, Shield, Sparkles } from "lucide-react";
import { LifecycleDemo, WorkspaceDemo } from "@/components/concept-demo";
import { Reveal } from "@/components/landing/reveal";
import { PageIntro, SectionHeading } from "@/components/site-shell";
import { ReleaseTabs } from "@/components/subpages/release-tabs";

export const metadata: Metadata = {
  title: "Product",
  description: "HelpeX is a permissioned personal agent platform in private alpha.",
};

const CAPABILITIES = [
  {
    id: "providers",
    title: "Provider choice",
    status: "IN CODEBASE",
    statusClass: "border-hx-green/40 text-hx-green",
    dotClass: "bg-hx-green",
    icon: Sparkles,
    copy: "Provider adapters include cloud options and a local Ollama path. Runtime routing and failover are not presented as universally verified.",
  },
  {
    id: "tools",
    title: "Connected tools",
    status: "IN CODEBASE",
    statusClass: "border-hx-green/40 text-hx-green",
    dotClass: "bg-hx-green",
    icon: Plug,
    copy: "MCP tool discovery and lifecycle code connect the agent to external capabilities. Availability depends on integration and configuration.",
  },
  {
    id: "permissions",
    title: "Permissioned action",
    status: "ACTIVE DEVELOPMENT",
    statusClass: "border-hx-amber/45 text-hx-amber",
    dotClass: "bg-hx-amber",
    icon: Shield,
    copy: "Policy evaluation can allow, ask for approval, or deny. The full product interface and deployment are still being built.",
  },
] as const;

export default function ProductPage() {
  return (
    <div className="bg-hx-bg font-sans text-hx-ink">
      <PageIntro
        index="01"
        eyebrow="PRODUCT / PRIVATE ALPHA"
        title={
          <>
            Coordinate tools.
            <br />{" "}
            <span>Ask before acting.</span>
          </>
        }
        description="HelpeX connects conversation, local integrations, and an explicit permission boundary — so an agent can help without holding unrestricted authority."
        aside={
          <aside className="flex h-full flex-col rounded-2xl border border-hx-border bg-hx-surface p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-hx-muted">
              Alpha snapshot
            </p>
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
            <p className="mt-4 border-t border-hx-border pt-3 font-mono text-[11px] text-hx-muted">
              Reasoning can propose. Guard decides.
            </p>
          </aside>
        }
      />

      <section className="border-t border-hx-border py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="A WORKSPACE, IN PROGRESS"
            title="See the approval flow in action."
            copy="This concept shows a conversation, an activity trace, and a human approval point. It is illustrative: no live model or tool is connected."
          />
          <Reveal>
            <WorkspaceDemo />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-hx-border py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-hx-muted uppercase">
                CAPABILITIES UNDER DEVELOPMENT
              </p>
              <h2 className="mt-4 font-display text-[36px] leading-[1.06] font-semibold tracking-[-0.025em] text-hx-ink sm:text-[44px]">
                Personal.
                <br />
                Modular.
                <br />
                <span className="text-hx-amber">Permissioned.</span>
              </h2>
            </Reveal>

            <div className="space-y-4 lg:col-span-7">
              {CAPABILITIES.map((item, idx) => {
                const IconComponent = item.icon;
                const delay = (idx + 1) as 1 | 2 | 3;
                return (
                  <Reveal key={item.id} delay={delay}>
                    <article className="flex flex-col gap-4 rounded-[12px] border border-hx-border bg-hx-surface p-6 sm:flex-row sm:items-start">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-hx-border bg-hx-bg text-hx-amber">
                        <IconComponent
                          className="h-[18px] w-[18px]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-hx-ink">
                            {item.title}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-[6px] border bg-hx-bg px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] uppercase ${item.statusClass}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${item.dotClass}`}
                              aria-hidden="true"
                            />
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-hx-muted">
                          {item.copy}
                        </p>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-hx-border py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="A PROPOSED FLOW"
            title="Understand. Decide. Act."
            copy="Explore the lifecycle the HelpeX product is being built around."
          />
          <Reveal>
            <LifecycleDemo />
          </Reveal>
        </div>
      </section>

      <section id="downloads" className="scroll-mt-24 border-t border-hx-border py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="RELEASES / ALPHA BUILDS"
            title="Alpha builds, source first."
            copy="Private alpha targets for Desktop, Raspberry Pi, and Linux. Source build required — no public installer or checksum is published yet."
          />
          <Reveal>
            <ReleaseTabs />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-hx-border bg-hx-surface py-16 lg:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-hx-muted uppercase">
              PRIVATE ALPHA
            </p>
            <h2 className="mt-2 font-display text-[30px] leading-tight font-semibold tracking-[-0.02em] text-hx-ink sm:text-[34px]">
              Help shape what comes next.
            </h2>
          </div>
          <Link
            href="/contact/"
            className="inline-flex min-h-11 items-center gap-2 rounded-[8px] bg-hx-amber px-5 py-3 text-sm font-medium text-hx-bg transition-colors duration-200 hover:bg-hx-amber-hover"
          >
            Contact HelpeX
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
