import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Cpu,
  Download,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CompanionPreview } from "@/components/landing/companion-preview";
import { HeroField } from "@/components/landing/hero-field";
import { PermissionMatrix } from "@/components/landing/permission-matrix";
import { PrivacySplit } from "@/components/landing/privacy-split";
import { Reveal } from "@/components/landing/reveal";

const USE_CASES = [
  {
    icon: MessageSquare,
    title: "Natural Household Help",
    description:
      "Everyday questions, camera checks, and quiet reminders without digging through five separate smart-home apps.",
  },
  {
    icon: Sparkles,
    title: "Smart Routines",
    description:
      "Calm automations that run directly on your local network — no cloud tracking, no surprise subscription walls.",
  },
  {
    icon: ShieldCheck,
    title: "Security Perimeter",
    description:
      "Direct integration with Jablotron alarms and Frigate NVR, gated behind explicit local approval rules.",
  },
];

const PILLARS = [
  {
    icon: MessageSquare,
    label: "01",
    title: "Natural Conversation",
    description:
      "Plain English or local voice on your own hardware. Zero cloud accounts required to check your home or run a routine.",
  },
  {
    icon: Lock,
    label: "02",
    title: "Fail-Closed Privacy",
    description:
      "Asks before acting on anything that changes state. Critical actions stay blocked until you approve them manually.",
  },
  {
    icon: Cpu,
    label: "03",
    title: "Hardware Harmony",
    description:
      "Lightweight Rust core runs smoothly on a Raspberry Pi, mini PC, or home server right beside your existing gear.",
  },
];

const INTEGRATIONS = [
  "Frigate NVR",
  "ONVIF cameras",
  "Jablotron JA-100",
  "Ollama",
  "MCP tools",
] as const;

export function LandingPage() {
  return (
    <div className="bg-[#111110] text-[#F4F3EF]">
      {/* Section 2: Hero */}
      <section id="features" className="relative isolate scroll-mt-20 overflow-hidden">
        <div className="hx-hero-bg" aria-hidden="true" />

        <div className="relative mx-auto max-w-6xl px-5 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-20">
          <Reveal
            immediate
            className="mx-auto flex max-w-3xl flex-col items-center text-center"
          >
            <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#2A2A27] bg-[#181816] px-3 py-1 font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
                aria-hidden="true"
              />
              <span>YOUR LOCAL HOME ASSISTANT · 100% PRIVATE · ZERO CLOUD</span>
            </p>

            <div className="mt-10">
              <HeroField />
            </div>

            <h1 className="mt-8 max-w-3xl font-display text-[clamp(2.4rem,5.6vw,4.2rem)] leading-[1.03] font-semibold tracking-[-0.03em] text-[#F4F3EF]">
              The helpful,{" "}
              <span className="text-[#D97706] [text-shadow:0_0_28px_rgba(217,119,6,0.35)]">
                private
              </span>{" "}
              AI companion for your home.
            </h1>

            <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-[#9A9993] sm:text-[17px]">
              HelpeX understands natural language, manages your household, and
              connects directly to your local hardware (Frigate, ONVIF,
              Jablotron)—while always asking before performing sensitive
              actions. Built in Rust, runs completely on your machine.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/product/#downloads"
                className="group inline-flex h-12 items-center justify-center overflow-hidden rounded-[10px] bg-[#D97706] px-5 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                <span className="flex h-[20px] flex-col items-center overflow-hidden">
                  <span className="inline-flex h-[20px] items-center gap-2 whitespace-nowrap transition-transform duration-200 ease-out group-hover:-translate-y-[20px]">
                    <Download
                      className="h-4 w-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Download for Desktop &amp; Raspberry Pi</span>
                  </span>
                  <span className="inline-flex h-[20px] items-center gap-2 whitespace-nowrap transition-transform duration-200 ease-out group-hover:-translate-y-[20px]">
                    <Download
                      className="h-4 w-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Download for Desktop &amp; Raspberry Pi</span>
                  </span>
                </span>
              </Link>

              <a
                href="#how-it-helps"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-[#2A2A27] bg-transparent px-5 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:border-[#44443F] hover:bg-[#181816] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                <span>See How It Works</span>
                <ArrowDownRight
                  className="h-4 w-4 shrink-0 text-[#9A9993]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </div>

            <p className="mt-6 font-mono text-[12px] text-[#9A9993]">
              Rust core · Native Slint UI · Local-only LAN
            </p>
          </Reveal>
        </div>
      </section>

      <section
        aria-label="Runs beside your local stack"
        className="border-y border-[#2A2A27] bg-[#111110]"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden bg-[#2A2A27] sm:grid-cols-3 lg:grid-cols-6">
            <div className="flex min-h-[64px] items-center bg-[#111110] px-4 font-mono text-[10px] tracking-[0.12em] text-[#9A9993] uppercase">
              Runs beside your stack
            </div>
            {INTEGRATIONS.map((name) => (
              <div
                key={name}
                className="flex min-h-[64px] items-center justify-center bg-[#111110] px-3 text-center text-[13px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#181816] hover:text-[#D97706]"
              >
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Interactive Preview + Everyday Use Cases */}
      <section
        id="how-it-helps"
        className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal delay={1} className="lg:col-span-7">
            <CompanionPreview />
          </Reveal>

          <div className="lg:col-span-5">
            <Reveal delay={2}>
              <p className="font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
                Everyday Use Cases
              </p>
              <h2 className="mt-2 font-display text-[26px] leading-tight font-semibold tracking-tight text-[#F4F3EF] sm:text-[30px]">
                What HelpeX does for your family
              </h2>
            </Reveal>

            <div className="mt-6 space-y-3.5">
              {USE_CASES.map((item, idx) => {
                const Icon = item.icon;
                const delay = (idx + 2) as 2 | 3 | 4;
                return (
                  <Reveal key={item.title} delay={delay}>
                    <article className="rounded-[12px] border border-[#2A2A27] bg-[#181816] p-5 transition-[border-color,transform] duration-200 motion-safe:hover:-translate-y-0.5 hover:border-[#D97706]/50">
                      <div className="flex items-start gap-3.5">
                        <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#2A2A27] bg-[#111110] text-[#D97706]">
                          <Icon
                            className="h-4 w-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <h3 className="font-display text-[15px] font-semibold text-[#F4F3EF]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-[#9A9993]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: 01 / How HelpeX Keeps Your Home Safe & Helpful */}
      <section
        id="hardware"
        className="mx-auto max-w-6xl scroll-mt-20 border-t border-[#2A2A27] px-5 py-16 sm:px-8 sm:py-20"
      >
        <Reveal>
          <p className="font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
            01 / Architecture
          </p>
          <h2 className="mt-2 font-display text-[26px] leading-tight font-semibold tracking-tight text-[#F4F3EF] sm:text-[32px]">
            How HelpeX Keeps Your Home Safe &amp; Helpful
          </h2>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            const delay = (idx + 1) as 1 | 2 | 3;
            return (
              <Reveal key={pillar.title} delay={delay} className="h-full">
                <article className="flex h-full flex-col rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 transition-[border-color,transform] duration-200 motion-safe:hover:-translate-y-0.5 hover:border-[#44443F]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#2A2A27] bg-[#111110] text-[#D97706]">
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="font-mono text-[11px] text-[#9A9993]">
                      {pillar.label}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[17px] font-semibold text-[#F4F3EF]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#9A9993]">
                    {pillar.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Section 5: 02 / Local First */}
      <PrivacySplit />

      {/* Section 6: 03 / Fail-Closed Permission Matrix */}
      <section
        id="security-gate"
        className="mx-auto max-w-6xl scroll-mt-20 border-t border-[#2A2A27] px-5 py-16 sm:px-8 sm:py-20"
      >
        <Reveal className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
            03 / Security Gate
          </p>
          <h2 className="mt-2 font-display text-[26px] leading-tight font-semibold tracking-tight text-[#F4F3EF] sm:text-[32px]">
            Fail-Closed Permission Matrix
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#9A9993]">
            Reasoning never grants authority. Every action passes through an
            explicit tier check before it touches your devices — select a tier
            below to inspect how Guard responds.
          </p>
        </Reveal>

        <Reveal delay={1} className="mt-8">
          <PermissionMatrix />
        </Reveal>
      </section>

      {/* Section 7: Closing CTA */}
      <section className="relative isolate overflow-hidden border-t border-[#2A2A27] bg-[#181816]">
        <div className="hx-cta-glow" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 text-center sm:px-8 sm:py-24">
          <Reveal>
            <p className="font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
              Private Alpha
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[#F4F3EF]">
              Your home. Your rules.{" "}
              <span className="text-[#9A9993]">Your data.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#9A9993]">
              Explore the alpha builds, or tell us what your household needs
              next.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/product/#downloads"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#D97706] px-5 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                <Download
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Download App</span>
              </Link>
              <Link
                href="/developers/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#2A2A27] px-5 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:border-[#44443F] hover:bg-[#111110] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                <span>Read the Docs</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
