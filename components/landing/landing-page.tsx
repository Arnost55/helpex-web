import Link from "next/link";
import {
  ArrowDownRight,
  Cpu,
  Download,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CompanionPreview } from "@/components/landing/companion-preview";
import { Navbar } from "@/components/landing/navbar";
import { PermissionMatrix } from "@/components/landing/permission-matrix";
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

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#111110] font-sans text-[#F4F3EF]">
      <Navbar />

      <main
        id="main"
        className="min-h-screen bg-[#111110] text-[#F4F3EF] selection:bg-[#D97706] selection:text-[#111110]"
      >
        {/* Section 2: Hero */}
        <section
          id="features"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-20"
        >
          <Reveal immediate className="max-w-3xl">
            <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#2A2A27] bg-[#181816] px-3 py-1 font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
                aria-hidden="true"
              />
              <span>
                YOUR LOCAL HOME ASSISTANT · 100% PRIVATE · ZERO CLOUD
              </span>
            </p>

            <h1 className="mt-6 font-display text-[clamp(2.3rem,5.4vw,4rem)] leading-[1.06] font-semibold tracking-tight text-[#F4F3EF]">
              The helpful, private AI companion for your home.
            </h1>

            <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-[#9A9993] sm:text-[17px]">
              HelpeX understands natural language, manages your household, and
              connects directly to your local hardware (Frigate, ONVIF,
              Jablotron)—while always asking before performing sensitive
              actions. Built in Rust, runs completely on your machine.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/contact/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#D97706] px-5 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                <Download
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Download for Desktop &amp; Raspberry Pi</span>
              </Link>

              <a
                href="#how-it-helps"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#2A2A27] bg-transparent px-5 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:border-[#44443F] hover:bg-[#181816] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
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
        </section>

        {/* Section 3: Interactive Preview + Everyday Use Cases */}
        <section
          id="how-it-helps"
          className="mx-auto max-w-6xl scroll-mt-20 border-t border-[#2A2A27] px-5 py-16 sm:px-8 sm:py-20"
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

        {/* Section 5: 02 / Fail-Closed Permission Matrix */}
        <section
          id="security-gate"
          className="mx-auto max-w-6xl scroll-mt-20 border-t border-[#2A2A27] px-5 py-16 sm:px-8 sm:py-20"
        >
          <Reveal className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
              02 / Security Gate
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
      </main>

      {/* Section 6: Clean centered monochrome footer */}
      <footer className="border-t border-[#2A2A27] bg-[#111110]">
        <div className="mx-auto max-w-6xl px-5 py-12 text-center sm:px-8">
          <p className="font-mono text-[12px] leading-relaxed text-[#9A9993]">
            100% Open Source · Runs Local · Rust &amp; Slint ·{" "}
            <a
              href="https://github.com/helpex-dev/helpex"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F4F3EF] underline decoration-[#44443F] underline-offset-4 transition-colors duration-150 hover:text-[#D97706] hover:decoration-[#D97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              github.com/helpex-dev/helpex
            </a>
          </p>
          <p className="mt-2 text-[13px] text-[#9A9993]">
            Your home data stays inside your four walls.
          </p>
        </div>
      </footer>
    </div>
  );
}
