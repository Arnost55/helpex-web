import Link from "@/components/site-link";
import {
  ArrowDownRight,
  ArrowRight,
  Cpu,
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
    title: "Natural household help",
    description:
      "Ask everyday questions, check camera status, and set quiet reminders without bouncing between smart-home apps.",
  },
  {
    icon: Sparkles,
    title: "Local routines",
    description:
      "Automations run on your own network when you configure them — no cloud tracking or surprise subscription walls.",
  },
  {
    icon: ShieldCheck,
    title: "Permissioned controls",
    description:
      "Connect Jablotron alarms and Frigate NVR through rules that ask before anything changes state.",
  },
];

const PILLARS = [
  {
    icon: MessageSquare,
    label: "01",
    title: "Natural conversation",
    description:
      "Use text or local voice on your own hardware. No cloud account is required for local features.",
  },
  {
    icon: Lock,
    label: "02",
    title: "Fail-closed privacy",
    description:
      "State-changing actions go through Guard. Critical actions stay blocked until you explicitly approve them.",
  },
  {
    icon: Cpu,
    label: "03",
    title: "Hardware harmony",
    description:
      "A Rust core designed to run alongside your existing gear — a Raspberry Pi, mini PC, or home server.",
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
    <div className="bg-hx-bg text-hx-ink">
      <section id="features" className="relative isolate scroll-mt-20 overflow-hidden">
        <div className="hx-hero-bg" aria-hidden="true" />

        <div className="relative mx-auto max-w-6xl px-5 pt-10 pb-12 sm:px-8 sm:pt-12 sm:pb-14">
          <Reveal
            immediate
            className="mx-auto flex max-w-3xl flex-col items-center text-center"
          >
            <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-hx-border bg-hx-surface px-3 py-1 font-mono text-xs tracking-wide text-hx-muted">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-hx-amber"
                aria-hidden="true"
              />
              <span>Home AI · Cloud optional · Private alpha</span>
            </p>

            <div className="mt-5">
              <HeroField />
            </div>

            <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.3rem,5vw,3.75rem)] leading-[1.03] font-semibold tracking-[-0.03em] text-hx-ink">
              <span className="block">
                The <span className="text-hx-amber">local-first</span> AI
              </span>
              <span className="block">companion for your home.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-hx-muted sm:text-[17px]">
              HelpeX is a personal AI agent for your home — built to understand
              requests, use connected tools, and ask before sensitive actions.
              Cloud providers are opt-in.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/product/#downloads"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-hx-amber px-5 text-sm font-medium text-hx-bg transition-colors duration-150 hover:bg-hx-amber-hover"
              >
                <span>View alpha builds</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>

              <a
                href="#how-it-helps"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-hx-border bg-transparent px-5 text-sm font-medium text-hx-ink transition-colors duration-150 hover:border-hx-border-hover hover:bg-hx-surface"
              >
                <span>See how it works</span>
                <ArrowDownRight
                  className="h-4 w-4 shrink-0 text-hx-muted"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        aria-label="Runs beside your local stack"
        className="border-y border-hx-border bg-hx-bg"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden bg-hx-border sm:grid-cols-3 lg:grid-cols-6">
            <div className="flex min-h-[64px] items-center bg-hx-bg px-4 font-mono text-[11px] tracking-[0.12em] text-hx-muted uppercase">
              Runs beside your stack
            </div>
            {INTEGRATIONS.map((name) => (
              <div
                key={name}
                className="flex min-h-[64px] items-center justify-center bg-hx-bg px-3 text-center text-sm font-medium text-hx-ink"
              >
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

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
              <p className="font-mono text-xs tracking-wider text-hx-muted uppercase">
                Everyday use cases
              </p>
              <h2 className="mt-2 font-display text-[26px] leading-tight font-semibold tracking-tight text-hx-ink sm:text-[30px]">
                What HelpeX is built to help with
              </h2>
            </Reveal>

            <div className="mt-6 space-y-3.5">
              {USE_CASES.map((item, idx) => {
                const Icon = item.icon;
                const delay = (idx + 2) as 2 | 3 | 4;
                return (
                  <Reveal key={item.title} delay={delay}>
                    <article className="rounded-[12px] border border-hx-border bg-hx-surface p-5">
                      <div className="flex items-start gap-3.5">
                        <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-hx-border bg-hx-bg text-hx-amber">
                          <Icon
                            className="h-4 w-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <h3 className="font-display text-[15px] font-semibold text-hx-ink">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-hx-muted">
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

      <section
        id="principles"
        className="mx-auto max-w-6xl scroll-mt-20 border-t border-hx-border px-5 py-16 sm:px-8 sm:py-20"
      >
        <Reveal>
          <p className="font-mono text-xs tracking-wider text-hx-muted uppercase">
            01 / Core principles
          </p>
          <h2 className="mt-2 font-display text-[26px] leading-tight font-semibold tracking-tight text-hx-ink sm:text-[32px]">
            Helpful by design. Permissioned by default.
          </h2>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            const delay = (idx + 1) as 1 | 2 | 3;
            return (
              <Reveal key={pillar.title} delay={delay} className="h-full">
                <article className="flex h-full flex-col rounded-[12px] border border-hx-border bg-hx-surface p-6">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-hx-border bg-hx-bg text-hx-amber">
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="font-mono text-xs text-hx-muted">
                      {pillar.label}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[17px] font-semibold text-hx-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-hx-muted">
                    {pillar.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <PrivacySplit />

      <section
        id="security-gate"
        className="mx-auto max-w-6xl scroll-mt-20 border-t border-hx-border px-5 py-16 sm:px-8 sm:py-20"
      >
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs tracking-wider text-hx-muted uppercase">
            03 / Security gate
          </p>
          <h2 className="mt-2 font-display text-[26px] leading-tight font-semibold tracking-tight text-hx-ink sm:text-[32px]">
            Fail-closed permission matrix
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-hx-muted">
            Reasoning never grants authority. Every proposed action is evaluated
            against an explicit tier before it can touch your devices — select a
            tier below to see how Guard responds.
          </p>
        </Reveal>

        <Reveal delay={1} className="mt-8">
          <PermissionMatrix />
        </Reveal>
      </section>

      <section className="relative isolate overflow-hidden border-t border-hx-border bg-hx-surface">
        <div className="hx-cta-glow" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 text-center sm:px-8 sm:py-24">
          <Reveal>
            <p className="font-mono text-xs tracking-wider text-hx-muted uppercase">
              Private alpha
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-hx-ink">
              Your home. Your rules.{" "}
              <span className="text-hx-muted">Your choice of cloud.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-hx-muted">
              Alpha builds are source-only for now. See what exists today, or
              tell us what your household needs next.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/product/#downloads"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-hx-amber px-5 text-sm font-medium text-hx-bg transition-colors duration-150 hover:bg-hx-amber-hover"
              >
                <span>View alpha builds</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/developers/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-hx-border px-5 text-sm font-medium text-hx-ink transition-colors duration-150 hover:border-hx-border-hover hover:bg-hx-bg"
              >
                <span>Developer docs</span>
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
