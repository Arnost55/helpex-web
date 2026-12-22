import type { Metadata } from "next";
import Link from "next/link";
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
    statusClass: "border-[#22C55E]/40 text-[#22C55E]",
    dotClass: "bg-[#22C55E]",
    icon: Sparkles,
    copy: "Provider adapters include cloud options and a local Ollama path. Runtime routing and failover are not presented as universally verified.",
  },
  {
    id: "tools",
    title: "Connected tools",
    status: "IN CODEBASE",
    statusClass: "border-[#22C55E]/40 text-[#22C55E]",
    dotClass: "bg-[#22C55E]",
    icon: Plug,
    copy: "MCP tool discovery and lifecycle code connect the agent to external capabilities. Availability depends on integration and configuration.",
  },
  {
    id: "permissions",
    title: "Permissioned action",
    status: "ACTIVE DEVELOPMENT",
    statusClass: "border-[#D97706]/45 text-[#D97706]",
    dotClass: "bg-[#D97706]",
    icon: Shield,
    copy: "Policy evaluation can allow, ask for approval, or deny. The full product interface and deployment are still being built.",
  },
] as const;

export default function ProductPage() {
  return (
    <div className="bg-[#111110] font-sans text-[#F4F3EF]">
      <PageIntro
        index="01 / 06"
        eyebrow="PRODUCT / PRIVATE ALPHA"
        title={
          <>
            More than a chat.
            <br />
            <span>A system that can help.</span>
          </>
        }
        description="HelpeX is a personal AI agent platform designed to understand your context, coordinate tools and keep action under your control."
      />

      {/* Workspace Concept */}
      <section className="border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="A WORKSPACE, IN PROGRESS"
            title="See the idea in motion."
            copy="This concept shows a conversation, an activity trace and a human approval point. It is illustrative: no live model or tool is connected."
          />
          <Reveal>
            <WorkspaceDemo />
          </Reveal>
        </div>
      </section>

      {/* Capabilities */}
      <section className="border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
                CAPABILITIES UNDER DEVELOPMENT
              </p>
              <h2 className="mt-4 font-display text-[36px] leading-[1.06] font-semibold tracking-[-0.025em] text-[#F4F3EF] sm:text-[44px]">
                Personal.
                <br />
                Modular.
                <br />
                <span className="text-[#D97706]">Permissioned.</span>
              </h2>
            </Reveal>

            <div className="space-y-4 lg:col-span-7">
              {CAPABILITIES.map((item, idx) => {
                const IconComponent = item.icon;
                const delay = (idx + 1) as 1 | 2 | 3;
                return (
                  <Reveal key={item.id} delay={delay}>
                    <article className="flex flex-col gap-4 rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 transition-[border-color,background-color,transform] duration-200 hover:border-[#D97706]/50 hover:bg-[#1F1F1C] motion-safe:hover:-translate-y-0.5 sm:flex-row sm:items-start">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#2A2A27] bg-[#111110] text-[#D97706]">
                        <IconComponent className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#F4F3EF]">
                            {item.title}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-[6px] border bg-[#111110] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] uppercase ${item.statusClass}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${item.dotClass}`}
                              aria-hidden="true"
                            />
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-2.5 text-[14px] leading-relaxed text-[#9A9993]">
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

      {/* Lifecycle */}
      <section className="border-t border-[#2A2A27] py-20 lg:py-24">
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

      {/* Releases & Downloads */}
      <section id="downloads" className="scroll-mt-24 border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="RELEASES / ALPHA BUILDS"
            title="Run HelpeX locally."
            copy="Alpha release metadata, checksum verification steps, and runtime footprint notes across desktop, Raspberry Pi, and Linux targets."
          />
          <Reveal>
            <ReleaseTabs />
          </Reveal>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-[#2A2A27] bg-[#181816] py-16 lg:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
              PRIVATE ALPHA
            </p>
            <h2 className="mt-2 font-display text-[30px] leading-tight font-semibold tracking-[-0.02em] text-[#F4F3EF] sm:text-[34px]">
              Help shape what comes next.
            </h2>
          </div>
          <Link
            href="/contact/"
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#D97706] px-5 py-3 text-[14px] font-medium text-[#111110] transition-colors duration-200 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            Talk with HelpeX
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
