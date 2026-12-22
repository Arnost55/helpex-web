import Link from "@/components/site-link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PermissionMatrix } from "@/components/landing/permission-matrix";
import { PrivacySplit } from "@/components/landing/privacy-split";
import { Reveal } from "@/components/landing/reveal";

const INTEGRATIONS = [
  "Frigate NVR",
  "ONVIF cameras",
  "Jablotron JA-100",
  "Ollama",
  "MCP tools",
] as const;

const STEPS = [
  {
    number: "01",
    title: "Ask naturally",
    description:
      "Use text or local voice to ask a question, check a camera, or start a routine.",
  },
  {
    number: "02",
    title: "Guard evaluates",
    description:
      "Every proposed action is checked against its permission tier before it runs.",
  },
  {
    number: "03",
    title: "You approve",
    description:
      "State-changing or sensitive actions wait for your explicit approval.",
  },
] as const;

export function LandingPage() {
  return (
    <div className="bg-hx-bg text-hx-ink">
      <section id="overview" className="border-b border-hx-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
          <Reveal immediate>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-hx-muted">
              Local-first home AI
            </p>
            <h1 className="mt-4 max-w-xl font-display text-4xl leading-[1.08] font-semibold tracking-[-0.025em] text-hx-ink sm:text-5xl lg:text-[3.25rem]">
              A local-first AI agent for your home.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-hx-muted sm:text-[17px]">
              HelpeX helps with everyday requests, connects to local tools, and
              asks before sensitive actions. Cloud providers stay opt-in.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/product/#downloads"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-hx-amber px-5 text-sm font-medium text-hx-bg transition-colors duration-150 hover:bg-hx-amber-hover"
              >
                <span>View alpha builds</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-hx-border bg-transparent px-5 text-sm font-medium text-hx-ink transition-colors duration-150 hover:border-hx-border-hover hover:bg-hx-surface"
              >
                <span>See how it works</span>
                <ArrowDown
                  className="h-4 w-4 shrink-0 text-hx-muted"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </div>

            <p className="mt-5 font-mono text-xs text-hx-muted">
              Rust core · Native Slint UI · Source builds only
            </p>
          </Reveal>

          <Reveal immediate className="min-w-0">
            <aside
              aria-label="HelpeX at a glance"
              className="rounded-2xl border border-hx-border bg-hx-surface p-5 sm:p-6"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-hx-muted">
                At a glance
              </p>
              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="font-display text-[15px] font-semibold text-hx-ink">
                    Local-first core
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-hx-muted">
                    Runs beside your existing hardware. Cloud providers are
                    optional.
                  </dd>
                </div>
                <div className="border-t border-hx-border pt-4">
                  <dt className="font-display text-[15px] font-semibold text-hx-ink">
                    Permission gate
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-hx-muted">
                    State-changing and sensitive actions wait for your
                    approval.
                  </dd>
                </div>
                <div className="border-t border-hx-border pt-4">
                  <dt className="font-display text-[15px] font-semibold text-hx-ink">
                    Private alpha
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-hx-muted">
                    Source builds for Desktop, Raspberry Pi, and Linux.
                  </dd>
                </div>
              </dl>
              <div className="mt-5 border-t border-hx-border pt-4">
                <Link
                  href="/security/"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-hx-ink transition-colors duration-150 hover:text-hx-amber"
                >
                  See how permissions work
                  <ArrowRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      <section aria-label="Supported integrations" className="border-b border-hx-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 sm:px-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-hx-muted">
            Works with
          </span>
          {INTEGRATIONS.map((name) => (
            <span key={name} className="text-sm text-hx-muted">
              {name}
            </span>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-wider text-hx-muted">
              01 / How it works
            </p>
            <h2 className="mt-2 max-w-2xl font-display text-2xl font-semibold tracking-tight text-hx-ink sm:text-3xl">
              Helpful actions, with a clear boundary.
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={(idx + 1) as 1 | 2 | 3}>
                <div className="border-t border-hx-border pt-4">
                  <span className="font-mono text-xs text-hx-amber">
                    {step.number}
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-hx-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-hx-muted">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <PrivacySplit />

      <section
        id="security-gate"
        className="mx-auto max-w-6xl scroll-mt-20 border-t border-hx-border px-5 py-14 sm:px-8 sm:py-16"
      >
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-hx-muted">
            03 / Permission gate
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-hx-ink sm:text-3xl">
            A permission gate for every action.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-hx-muted">
            Select a tier to see what Guard allows, asks, or blocks before an
            action touches your devices.
          </p>
        </Reveal>

        <Reveal delay={1} className="mt-8">
          <PermissionMatrix />
        </Reveal>
      </section>

      <section className="border-t border-hx-border bg-hx-bg">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-hx-muted">
              Private alpha
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-hx-ink sm:text-3xl">
              Try the alpha from source.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-hx-muted">
              View the release targets, or tell us what your household needs
              next.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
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
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-hx-border px-5 text-sm font-medium text-hx-ink transition-colors duration-150 hover:border-hx-border-hover hover:bg-hx-surface"
            >
              <span>Developer docs</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
