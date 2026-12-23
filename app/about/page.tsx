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
    "HelpeX is an independent personal AI agent platform in private alpha.",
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
        description="HelpeX is an independent effort to build a more capable personal AI agent — one that can work with your tools without putting human control aside."
        aside={
          <AsideCard label="Status">
            <p className="mt-3 font-display text-lg leading-snug font-medium text-hx-ink">
              Private alpha · Active development
            </p>
            <p className="mt-2 text-sm leading-relaxed text-hx-muted">
              Source-available under the HelpeX Community License.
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
          <p className="text-[15px] leading-relaxed text-hx-muted">
            Chat is only one way to work with AI. A personal agent can help
            coordinate context, providers and tools. But greater capability
            makes boundaries more important, not less.
          </p>
          <p className="text-[15px] leading-relaxed text-hx-muted">
            HelpeX is being built around that tension: make a system that can
            assist and act, while giving people a meaningful role in deciding
            what happens next.
          </p>
          <p>
            <Link
              href="/security/"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-hx-ink underline-offset-4 transition-colors duration-150 ease-out hover:underline"
            >
              Explore the security approach
              <ArrowRight
                className="h-4 w-4 shrink-0"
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
          <ul className="border-t border-hx-border">
            {PRINCIPLES.map((principle) => {
              const PrincipleIcon = principle.icon;
              return (
                <li
                  key={principle.number}
                  className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 gap-y-1 border-b border-hx-border py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-6"
                >
                  <span
                    className="font-mono text-xs leading-6 text-hx-muted tabular-nums"
                    aria-hidden="true"
                  >
                    {principle.number}
                  </span>
                  <h3 className="flex items-center gap-2.5 font-display text-lg leading-6 font-semibold tracking-[-0.01em] text-hx-ink">
                    <PrincipleIcon
                      className="h-4 w-4 shrink-0 text-hx-muted"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    {principle.title}
                  </h3>
                  <p className="col-start-2 max-w-2xl text-[15px] leading-relaxed text-hx-muted">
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
          <p className="inline-flex items-center gap-2 font-mono text-xs text-hx-muted">
            <span
              className="h-1.5 w-1.5 rounded-full bg-hx-green"
              aria-hidden="true"
            />
            Active development
          </p>
          <p className="text-[15px] leading-relaxed text-hx-muted">
            HelpeX is not a finished public product. We’re building the
            foundations, validating boundaries and learning from thoughtful
            early conversations.
          </p>
          <div className="border-t border-hx-border pt-6">
            <Link
              href="/contact/"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-hx-amber px-5 text-sm font-medium text-hx-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] transition-[background-color,scale] duration-150 ease-out hover:bg-hx-amber-hover active:scale-[0.97]"
            >
              <span>Contact HelpeX</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </div>
        </DocSection>
      </DocLayout>
    </div>
  );
}
