import Link from "@/components/site-link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PermissionMatrix } from "@/components/landing/permission-matrix";
import { PrivacySplit } from "@/components/landing/privacy-split";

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
      <section id="overview" className="border-b border-hx-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
          <div>
            <h1 className="max-w-xl font-display text-4xl leading-[1.06] font-semibold tracking-[-0.02em] text-hx-ink sm:text-5xl lg:text-[52px]">
              A home AI agent that asks before it acts
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-hx-muted sm:text-[17px]">
              Ask what happened on the driveway, or to lower the heating. HelpeX
              answers from your own cameras and sensors. For anything that
              changes state, Guard asks you first.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/product/#downloads"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-hx-amber px-5 text-sm font-medium text-hx-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] transition-[background-color,scale] duration-150 ease-out hover:bg-hx-amber-hover active:scale-[0.97]"
              >
                <span>Alpha build guide</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>

              <a
                href="#permission-gate"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-hx-border bg-transparent px-5 text-sm font-medium text-hx-ink transition-[color,background-color,border-color,scale] duration-150 ease-out hover:border-hx-border-hover hover:bg-hx-surface active:scale-[0.97]"
              >
                <span>See Guard decide</span>
                <ArrowDown
                  className="h-4 w-4 shrink-0 text-hx-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <aside
            aria-label="Example Guard decision"
            className="rounded-2xl border border-hx-border bg-hx-surface p-6 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.035)]"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs text-hx-muted">Guard</p>
              <span className="text-xs text-hx-muted">Example decision</span>
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 rounded-[6px] border border-hx-border bg-hx-bg px-2.5 py-1 font-mono text-xs font-medium text-hx-rust-bright">
              <span
                className="h-1.5 w-1.5 rounded-full bg-hx-rust-bright"
                aria-hidden="true"
              />
              SENSITIVE · Blocked
            </span>

            <p className="mt-4 text-[15px] leading-relaxed text-hx-ink">
              “Disarm the downstairs alarm and unlock the side gate.”
            </p>
            <p className="mt-2 text-sm leading-relaxed text-hx-muted">
              Blocked before execution. Approve on the alarm panel, not in
              chat.
            </p>

            <div className="mt-5 rounded-[10px] border border-hx-border bg-hx-bg px-3.5 py-3">
              <code className="block whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-hx-muted tabular-nums">
                [14:12:04] gate=guard tier=SENSITIVE op=jablotron.disarm{" "}
                <span className="text-hx-rust-bright">
                  result=BLOCKED_AWAITING_MANUAL_APPROVAL
                </span>
              </code>
            </div>

            <div className="mt-4">
              <Link
                href="/security/"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-hx-ink underline-offset-4 transition-colors duration-150 ease-out hover:underline"
              >
                Read the security model
                <ArrowRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section aria-label="Optional integrations" className="border-b border-hx-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:gap-8">
          <span className="shrink-0 font-mono text-xs text-hx-muted">
            Optional integrations
          </span>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:flex-1 lg:justify-between">
            {INTEGRATIONS.map((name) => (
              <li key={name} className="text-sm text-hx-muted">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="permission-gate"
        className="scroll-mt-20 border-b border-hx-border"
      >
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-hx-muted">Permission gate</p>
            <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-hx-ink sm:text-[32px]">
              A permission gate for every action
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-hx-muted">
              Guard is HelpeX&apos;s permission gate. It checks each proposed
              action against a tier before anything runs. Pick a tier to see
              the rule.
            </p>
          </div>

          <div className="mt-8">
            <PermissionMatrix />
          </div>

          <p className="mt-4 text-xs text-hx-muted">
            Illustrative examples, not a live demo.
          </p>
        </div>
      </section>

      <PrivacySplit />

      <section className="bg-hx-bg">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 sm:px-8 sm:py-16 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-xs text-hx-muted">Private alpha</p>
            <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-hx-ink sm:text-[32px]">
              Try the alpha from source
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-hx-muted">
              v0.4 · Desktop, Raspberry Pi, and Linux · no installer yet. Tell
              us what your household needs next.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-hx-amber px-5 text-sm font-medium text-hx-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] transition-[background-color,scale] duration-150 ease-out hover:bg-hx-amber-hover active:scale-[0.97]"
            >
              <span>Contact HelpeX</span>
              <ArrowRight
                className="h-4 w-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/product/#downloads"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-hx-border px-5 text-sm font-medium text-hx-ink transition-[color,background-color,border-color,scale] duration-150 ease-out hover:border-hx-border-hover hover:bg-hx-surface active:scale-[0.97]"
            >
              <span>Alpha build guide</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
