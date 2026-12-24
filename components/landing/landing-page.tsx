import Link from "@/components/site-link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PermissionMatrix } from "@/components/landing/permission-matrix";
import { PrivacySplit } from "@/components/landing/privacy-split";
import { ScrollReveal } from "@/components/scroll-reveal";
import { WaitlistForm } from "@/components/waitlist-form";

const INTEGRATIONS = [
  { name: "Surveillance systems", role: "Full surveillance system support" },
  { name: "Alarm panels", role: "Boundary-aware control" },
  { name: "Smart home devices", role: "Context and everyday control" },
  { name: "Local AI models", role: "Optional on-device inference" },
  { name: "Tool connectors", role: "Explicit integrations" },
] as const;

const BOUNDARY_STEPS = [
  { index: "01", label: "You", detail: "Request", isGuard: false },
  { index: "02", label: "Core", detail: "Decides", isGuard: false },
  { index: "03", label: "Guard", detail: "Authorizes", isGuard: true },
  { index: "04", label: "Integrations", detail: "Connects", isGuard: false },
  { index: "05", label: "Hardware", detail: "Executes", isGuard: false },
] as const;

export function LandingPage() {
  return (
    <div className="bg-hx-bg text-hx-ink">
      {/* Band 1 — Monumental Editorial Hero */}
      <section
        id="overview"
        className="relative overflow-hidden px-5 pt-24 pb-20 sm:px-8 sm:pt-32 sm:pb-28 lg:pt-36 lg:pb-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[-18%] mx-auto h-[620px] max-w-6xl"
        >
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(229,154,52,0.22),rgba(229,154,52,0.07)_40%,transparent_72%)] blur-2xl" />
          <div className="absolute inset-x-[22%] top-[18%] h-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.10),transparent_70%)] blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <p className="hx-enter inline-flex items-center gap-2 font-mono text-xs tracking-wide text-hx-muted">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-hx-amber"
              aria-hidden="true"
            />
            <span>Early-stage startup · Private alpha · Not all code is public</span>
          </p>

          <h1 className="hx-enter hx-delay-1 mx-auto mt-6 font-display text-[44px] leading-[1.02] font-medium tracking-[-0.038em] text-hx-ink sm:text-[64px] lg:text-[78px]">
            All in one control for everything.
          </h1>

          <p className="hx-enter hx-delay-2 mx-auto mt-7 max-w-2xl text-[17px] leading-relaxed text-hx-ink-secondary sm:text-[20px]">
            HelpeX brings your cameras, sensors, alarms, and connected systems
            into one control — and asks before anything changes state.
          </p>

          <div className="hx-enter hx-delay-3 mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/product/#downloads" className="hx-btn-primary group">
              <span>Alpha build guide</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:translate-x-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </Link>

            <a href="#permission-gate" className="hx-btn-secondary">
              <span>See Guard decide</span>
              <ArrowDown
                className="h-4 w-4 shrink-0 text-hx-muted"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </a>
          </div>

          <p className="hx-enter hx-delay-4 mt-8 font-mono text-xs text-hx-muted">
            Early-stage startup · Local-first · Not all code is public
          </p>
        </div>
      </section>

      {/* Band 2 — Quiet Open Integration Row */}
      <section
        aria-label="Optional integrations"
        className="border-t border-hx-border bg-hx-bg"
      >
        <ScrollReveal className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
            {INTEGRATIONS.map((item) => (
              <li
                key={item.name}
                className="flex flex-col gap-1 transition-opacity duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:opacity-80"
              >
                <span className="text-sm font-medium text-hx-ink">
                  {item.name}
                </span>
                <span className="text-xs text-hx-muted">{item.role}</span>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </section>

      {/* Band 3 — Dramatic Dark Contrast Permission Gate */}
      <section
        id="permission-gate"
        className="scroll-mt-20 bg-hx-void py-24 text-[#f7f6f2] sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl">
            <p className="font-mono text-xs text-[#9f9e96]">Permission gate</p>
            <h2 className="mt-3 font-display text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-[#f7f6f2] sm:text-[42px]">
              One boundary for every action
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#b4b3ac]">
              Guard checks each proposed action against a tier before anything
              runs. Select a tier to inspect the policy and an illustrative
              audit trace.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={1} className="mt-12 sm:mt-14">
            <PermissionMatrix />
          </ScrollReveal>

          <p className="mt-10 text-xs text-[#9f9e96]">
            Illustrative examples, not a live demo.
          </p>
        </div>
      </section>

      {/* Band 4 — Light Editorial Architectural Boundary */}
      <section
        aria-label="Architecture boundary flow"
        className="border-b border-hx-border bg-hx-paper py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl">
            <p className="font-mono text-xs text-hx-muted">Architecture</p>
            <h2 className="mt-3 font-display text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-hx-ink sm:text-[40px]">
              Reasoning never holds direct authority
            </h2>
          </ScrollReveal>

          <ol className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-7">
            {BOUNDARY_STEPS.map((step, index) => (
              <li key={step.label}>
                <ScrollReveal
                  delay={index + 1}
                  className={[
                    "pt-5",
                    step.isGuard
                      ? "border-t-2 border-hx-amber"
                      : "border-t border-hx-border",
                  ].join(" ")}
                >
                  <span className="font-mono text-xs text-hx-muted tabular-nums">
                    {step.index}
                  </span>
                  <p className="mt-4 font-display text-xl font-medium tracking-[-0.015em] text-hx-ink">
                    {step.label}
                  </p>
                  <p
                    className={[
                      "mt-1 text-sm",
                      step.isGuard
                        ? "font-medium text-hx-amber"
                        : "text-hx-ink-secondary",
                    ].join(" ")}
                  >
                    {step.detail}
                  </p>
                </ScrollReveal>
              </li>
            ))}
          </ol>

          <ScrollReveal delay={2} className="mt-14 flex flex-col gap-4 border-t border-hx-border pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-[15px] leading-relaxed text-hx-ink-secondary">
              “Core decides. Guard authorizes. Integrations connects. Vision
              observes. Infra runs it.”
            </p>
            <Link
              href="/architecture/"
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-hx-ink underline-offset-4 transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:underline"
            >
              Read the architecture
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:translate-x-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* Band 5 — Local-First Open Editorial Split */}
      <PrivacySplit />

      {/* Band 6 — Waitlist */}
      <section
        id="waitlist"
        className="scroll-mt-20 border-t border-hx-border bg-hx-bg py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <ScrollReveal className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-16">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-hx-muted">Waitlist</p>
              <h2 className="mt-3 font-display text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-hx-ink sm:text-[40px]">
                Be told when private alpha opens.
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-hx-ink-secondary sm:text-base">
                HelpeX is in private alpha today. Leave your email and we&rsquo;ll
                reach out when access opens — no account, no newsletter.
              </p>

              <div className="mt-6 max-w-xl rounded-2xl border border-hx-border bg-hx-surface px-4 py-3.5 sm:px-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-hx-amber">
                  Waitlist only
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-hx-ink-secondary">
                  Your email is used for one thing: letting you know when HelpeX
                  early access opens. Not marketing, not analytics, not a
                  profile — and never sold or shared. Ask us to delete it anytime
                  at{" "}
                  <a
                    href="mailto:spolupraca.arnost@helpex.dev"
                    className="break-all text-hx-ink underline decoration-hx-border-strong underline-offset-4 transition-colors duration-150 ease-out hover:decoration-hx-amber"
                  >
                    spolupraca.arnost@helpex.dev
                  </a>
                  .
                </p>
              </div>
            </div>

            <div className="hx-panel rounded-3xl p-6 sm:p-8">
              <div className="border-b border-hx-border pb-5">
                <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-hx-ink">
                  Join the waitlist
                </h3>
                <p className="mt-1 text-sm text-hx-ink-secondary">
                  One email when early access opens.
                </p>
              </div>
              <div className="pt-6">
                <WaitlistForm />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Band 7 — Closing Dark Editorial Card */}
      <section className="bg-hx-bg px-5 pb-24 sm:px-8 sm:pb-28">
        <ScrollReveal className="mx-auto flex max-w-7xl flex-col gap-10 rounded-[28px] border border-white/10 bg-[#141416] p-10 text-[#f4f3ef] sm:p-16 lg:flex-row lg:items-center lg:justify-between lg:p-20">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-[#9f9e96]">Private alpha</p>
            <h2 className="mt-3 font-display text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-[#f4f3ef] sm:text-4xl lg:text-[46px]">
              Build HelpeX from source
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#b4b3ac] sm:text-base">
              v0.4 · Desktop, ARM boards, and Linux. No public installer yet —
              tell us what your household needs next.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/product/#downloads" className="hx-btn-light group">
              <span>Alpha build guide</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:translate-x-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </Link>
            <Link href="/contact/" className="hx-btn-ghost-dark">
              <span>Contact HelpeX</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
