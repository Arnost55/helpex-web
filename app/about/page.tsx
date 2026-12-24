import type { Metadata } from "next";
import Link from "@/components/site-link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  KeyRound,
  SlidersHorizontal,
} from "lucide-react";
import { AsideCard, PageIntro } from "@/components/site-shell";
import { DocLayout, DocSection } from "@/components/subpages/editorial";
import type { DocNavItem } from "@/components/subpages/doc-nav";

export const metadata: Metadata = {
  title: "About",
  description:
    "HelpeX is an early-stage startup building a personal AI agent platform in private alpha. Not all code is public.",
};

const NAV_ITEMS: readonly DocNavItem[] = [
  { href: "#why", label: "Why HelpeX exists" },
  { href: "#principles", label: "Design principles" },
  { href: "#status", label: "Where we are" },
];

const PRINCIPLES = [
  {
    number: "01",
    title: "Accountability",
    description:
      "Show the path from request to action, including where a decision is needed.",
    icon: Eye,
  },
  {
    number: "02",
    title: "Permission",
    description:
      "Keep authority explicit and context-aware. Reasoning alone should not grant access.",
    icon: KeyRound,
  },
  {
    number: "03",
    title: "Choice",
    description:
      "Design for different tools, providers and infrastructure where supported.",
    icon: SlidersHorizontal,
  },
  {
    number: "04",
    title: "Honesty",
    description:
      "Mark what is being built, what is conceptual and what is verified.",
    icon: CheckCircle2,
  },
] as const;

export default function AboutPage() {
  return (
    <div className="bg-hx-bg text-hx-ink">
      <PageIntro
        index="05"
        eyebrow="About / HelpeX"
        title="Personal intelligence should answer to you."
        description="HelpeX is an early-stage startup building a more capable personal AI agent — one that can work with your tools without putting human control aside."
        aside={
          <AsideCard label="Status">
            <p className="mt-3 font-display text-lg leading-snug font-medium text-hx-ink">
              Early-stage startup · Private alpha
            </p>
            <p className="mt-2 text-sm leading-relaxed text-hx-muted">
              Some components are source-available under the HelpeX Community
              License. Not all code is public.
            </p>
          </AsideCard>
        }
      />

      <DocLayout items={NAV_ITEMS}>
        <DocSection
          id="why"
          label="Why HelpeX exists"
          title="Intelligence should be useful. Authority should be earned."
        >
          <p className="text-[15px] leading-relaxed text-hx-ink-secondary">
            Chat is only one way to work with AI. A personal agent can help
            coordinate context, providers and tools. But greater capability
            makes boundaries more important, not less.
          </p>
          <p className="text-[15px] leading-relaxed text-hx-ink-secondary">
            HelpeX is being built around that tension: make a system that can
            assist and act, while giving people a meaningful role in deciding
            what happens next.
          </p>
          <p>
            <Link
              href="/security/"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-hx-ink underline-offset-4 transition-colors duration-150 ease-out hover:underline"
            >
              Explore the security approach
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </p>
        </DocSection>

        <DocSection
          id="principles"
          label="Design principles"
          title="Built around people, not prompts"
        >
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PRINCIPLES.map((principle) => {
              const PrincipleIcon = principle.icon;
              return (
                <li
                  key={principle.number}
                  className="hx-panel hx-hover-lift rounded-2xl p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-hx-border bg-hx-surface-subtle text-hx-amber">
                      <PrincipleIcon
                        className="h-4 w-4"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </div>
                    <span
                      className="font-mono text-xs tabular-nums text-hx-muted"
                      aria-hidden="true"
                    >
                      {principle.number}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-medium tracking-[-0.015em] text-hx-ink">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-hx-ink-secondary">
                    {principle.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </DocSection>

        <DocSection
          id="status"
          label="Where we are"
          title="Private alpha. Actively building."
        >
          <div className="rounded-3xl border border-white/[0.08] bg-[#141416] p-8 text-[#f4f3ef] sm:p-12">
            <p className="inline-flex items-center gap-2 font-mono text-xs text-white/65">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]"
                aria-hidden="true"
              />
              Active development
            </p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/75">
              HelpeX is an early-stage startup, not a finished public product.
              Some parts are source-available, and not all code is public as we
              build the foundations, validate boundaries, and learn from early
              conversations.
            </p>
            <div className="mt-6">
              <Link
                href="/contact/"
                className="hx-btn-light group inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium active:scale-[0.98]"
              >
                <span>Contact HelpeX</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </DocSection>
      </DocLayout>
    </div>
  );
}
