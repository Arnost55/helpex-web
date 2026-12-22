import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  ShieldAlert,
  Terminal,
  Video,
} from "lucide-react";
import { ArchitectureMap } from "@/components/concept-demo";
import { Reveal } from "@/components/landing/reveal";
import { PageIntro, SectionHeading } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Architecture",
  description: "Explore the modular architecture and permission boundaries HelpeX is building.",
};

const DATA_FLOW_STEPS = [
  { id: "01", label: "Person", sub: "Intent", highlight: false },
  { id: "02", label: "Core", sub: "Reasoning", highlight: false },
  { id: "03", label: "Guard", sub: "Policy gate", highlight: true },
  { id: "04", label: "Integrations", sub: "MCP & tools", highlight: false },
  { id: "05", label: "Local Hardware", sub: "Sensors & NVR", highlight: false },
] as const;

const HARDWARE_SPECS = [
  {
    id: "frigate",
    name: "Frigate NVR",
    icon: Video,
    tags: ["EVENT STREAM", "SNAPSHOTS"],
    badge: "READ · DEFAULT",
    badgeClass: "border-[#22C55E]/40 text-[#22C55E]",
    dotClass: "bg-[#22C55E]",
    summary:
      "Local event stream and snapshots with read-only defaults and selective escalation.",
    note: "Lightweight detection runs first so routine frames are not forwarded to a vision model.",
  },
  {
    id: "onvif",
    name: "ONVIF Cameras",
    icon: Camera,
    tags: ["LOCAL SUBNET", "NO CLOUD RELAY"],
    badge: "UNTRUSTED INPUT",
    badgeClass: "border-[#D97706]/45 text-[#D97706]",
    dotClass: "bg-[#D97706]",
    summary:
      "Local subnet discovery only. Discovery output stays untrusted until an operator confirms it and supplies credentials.",
    note: "No cloud relay is required and discovery itself makes no authenticated HTTP calls.",
  },
  {
    id: "jablotron",
    name: "Jablotron JA-100",
    icon: ShieldAlert,
    tags: ["PERIMETER", "ALARM PANEL"],
    badge: "READ / SENSITIVE",
    badgeClass: "border-[#C2410C]/50 text-[#E06A3B]",
    dotClass: "bg-[#C2410C]",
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
    responsibility: "MCP lifecycle and tool invocation behind policy checks.",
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
    responsibility: "Optional local components where the chosen provider and deployment support them.",
    status: "Deployment dependent",
    active: false,
  },
] as const;

export default function ArchitecturePage() {
  return (
    <div className="bg-[#111110] font-sans text-[#F4F3EF]">
      <PageIntro
        index="02 / 06"
        eyebrow="ARCHITECTURE / SYSTEM MAP"
        title={
          <>
            Built around
            <br />
            <span>clear boundaries.</span>
          </>
        }
        description="HelpeX is designed as a set of cooperating parts: an agent core for reasoning, an authorization boundary for policy, and integrations for tools."
      />

      {/* Data-Flow Strip */}
      <section className="border-t border-[#2A2A27] py-14 lg:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="mb-5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
            REQUEST &amp; AUTHORIZATION FLOW
          </p>
          <Reveal>
            <div
              role="region"
              aria-label="HelpeX request data flow"
              className="flex flex-wrap items-center gap-3"
            >
              {DATA_FLOW_STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center gap-3">
                  <div
                    className={[
                      "rounded-[10px] border px-4 py-3 transition-[border-color,background-color] duration-200",
                      step.highlight
                        ? "border-[#D97706]/55 bg-[#1F1F1C]"
                        : "border-[#2A2A27] bg-[#181816] hover:border-[#44443F]",
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[10px] ${
                          step.highlight ? "text-[#D97706]" : "text-[#9A9993]"
                        }`}
                      >
                        {step.id}
                      </span>
                      <span className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#F4F3EF]">
                        {step.label}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] tracking-[0.06em] text-[#9A9993] uppercase">
                      {step.sub}
                    </p>
                  </div>
                  {index < DATA_FLOW_STEPS.length - 1 && (
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#9A9993]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Hardware & Integrations Spec Cards */}
      <section id="hardware" className="scroll-mt-24 border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="HARDWARE & INTEGRATIONS"
            title="Local sensors, explicit authority."
            copy="Reference boundaries for local cameras, NVR streams, and home-security hardware. Compatibility depends on deployment configuration."
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {HARDWARE_SPECS.map((spec, idx) => {
              const IconComponent = spec.icon;
              const delay = (idx + 1) as 1 | 2 | 3;
              return (
                <Reveal key={spec.id} delay={delay} className="h-full">
                  <article className="flex h-full flex-col justify-between rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 transition-[border-color,background-color,transform] duration-200 hover:border-[#D97706]/50 hover:bg-[#1F1F1C] motion-safe:hover:-translate-y-0.5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#2A2A27] bg-[#111110] text-[#D97706]">
                          <IconComponent className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-[6px] border bg-[#111110] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] uppercase ${spec.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${spec.dotClass}`}
                            aria-hidden="true"
                          />
                          {spec.badge}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-[20px] font-semibold tracking-[-0.015em] text-[#F4F3EF]">
                        {spec.name}
                      </h3>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {spec.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-[5px] border border-[#2A2A27] bg-[#111110] px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#9A9993]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <p className="mt-4 text-[14px] leading-relaxed text-[#F4F3EF]/90">
                        {spec.summary}
                      </p>
                    </div>

                    <p className="mt-5 border-t border-[#2A2A27] pt-3.5 text-[12px] leading-relaxed text-[#9A9993]">
                      {spec.note}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Architecture Map */}
      <section className="border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="A MODULAR SYSTEM"
            title="Explore the relationship."
            copy="Choose a component to see its role in this illustrative model. The repository split reflects these intended responsibilities; the full service topology is not a deployment claim."
          />
          <Reveal>
            <ArchitectureMap />
          </Reveal>
        </div>
      </section>

      {/* Separation of Concerns */}
      <section className="border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
                SEPARATION OF CONCERNS
              </p>
              <h2 className="mt-3 font-display text-[34px] leading-[1.08] font-semibold tracking-[-0.025em] text-[#F4F3EF] sm:text-[42px]">
                Different jobs.
                <br />
                <span className="text-[#D97706]">Different authority.</span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed text-[#9A9993] lg:col-span-6">
              The project’s architecture principle is simple:{" "}
              <strong className="font-semibold text-[#F4F3EF]">
                Core decides. Guard authorizes. Integrations connects.
              </strong>{" "}
              Each boundary should have a clear responsibility.
            </p>
          </div>

          <Reveal className="mt-10 overflow-hidden rounded-[12px] border border-[#2A2A27] bg-[#181816]">
            <div className="hidden grid-cols-12 gap-4 border-b border-[#2A2A27] bg-[#111110] px-5 py-3 font-mono text-[10px] font-medium tracking-[0.12em] text-[#9A9993] uppercase md:grid">
              <span className="col-span-3">COMPONENT</span>
              <span className="col-span-6">RESPONSIBILITY</span>
              <span className="col-span-3 md:text-right">STATUS</span>
            </div>
            <div className="divide-y divide-[#2A2A27]">
              {ROLE_ROWS.map((row) => (
                <div
                  key={row.index}
                  className="grid grid-cols-1 gap-2 px-5 py-4 transition-colors duration-150 hover:bg-[#1F1F1C] md:grid-cols-12 md:items-center md:gap-4"
                >
                  <div className="flex items-center gap-2.5 md:col-span-3">
                    <span className="font-mono text-[11px] text-[#9A9993]">
                      {row.index}
                    </span>
                    <span className="font-display text-[15px] font-semibold text-[#F4F3EF]">
                      {row.component}
                    </span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#9A9993] md:col-span-6">
                    {row.responsibility}
                  </p>
                  <div className="md:col-span-3 md:flex md:justify-end">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-[6px] border bg-[#111110] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.04em] ${
                        row.active
                          ? "border-[#22C55E]/40 text-[#22C55E]"
                          : "border-[#2A2A27] text-[#9A9993]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          row.active ? "bg-[#22C55E]" : "bg-[#9A9993]"
                        }`}
                        aria-hidden="true"
                      />
                      {row.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Honest Note */}
      <section className="border-t border-[#2A2A27] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col gap-5 rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 sm:flex-row sm:items-start sm:p-8">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#2A2A27] bg-[#111110] text-[#9A9993]">
                <Terminal className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="space-y-3">
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
                  WHAT THIS MAP DOESN’T CLAIM
                </p>
                <p className="max-w-[70ch] text-[14px] leading-relaxed text-[#9A9993]">
                  It is not a live network diagram, service-level guarantee, or inventory of connected systems. HelpeX is in private alpha, and implementation is continuing across its repositories.
                </p>
                <Link
                  href="/security/"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#D97706] transition-colors duration-150 hover:text-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                >
                  Read about the security model
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-[#2A2A27] bg-[#181816] py-16 lg:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
              FOR BUILDERS
            </p>
            <h2 className="mt-2 font-display text-[30px] leading-tight font-semibold tracking-[-0.02em] text-[#F4F3EF] sm:text-[34px]">
              Extend the system with care.
            </h2>
          </div>
          <Link
            href="/developers/"
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#D97706] px-5 py-3 text-[14px] font-medium text-[#111110] transition-colors duration-200 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            Developer overview
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
