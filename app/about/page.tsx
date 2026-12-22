import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  KeyRound,
  SlidersHorizontal,
} from "lucide-react";
import { PageIntro } from "@/components/site-shell";
import { Reveal } from "@/components/landing/reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "HelpeX is an independent personal AI agent platform in private alpha.",
};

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
    <div className="bg-[#111110] text-[#F4F3EF]">
      <PageIntro
        index="05 / 06"
        eyebrow="ABOUT / HELPEX"
        title={
          <>
            Personal intelligence
            <br />
            <span>should answer to you.</span>
          </>
        }
        description="HelpeX is an independent effort to build a more capable personal AI agent — one that can work with your tools without putting human control aside."
      />

      <section className="border-t border-[#2A2A27] py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#D97706] uppercase">
                  Why HelpeX exists
                </p>
              </div>
              <div className="max-w-2xl space-y-5 lg:col-span-8">
                <h2 className="font-display text-3xl font-medium tracking-tight text-[#F4F3EF] sm:text-4xl">
                  Intelligence should be useful.
                  <br />
                  <span className="text-[#9A9993]">
                    Authority should be earned.
                  </span>
                </h2>
                <p className="text-[15px] leading-relaxed text-[#9A9993]">
                  Chat is only one way to work with AI. A personal agent can
                  help coordinate context, providers and tools. But greater
                  capability makes boundaries more important, not less.
                </p>
                <p className="text-[15px] leading-relaxed text-[#9A9993]">
                  HelpeX is being built around that tension: make a system that
                  can assist and act, while giving people a meaningful role in
                  deciding what happens next.
                </p>
                <div className="pt-1">
                  <Link
                    href="/security/"
                    className="inline-flex items-center gap-2 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:text-[#D97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                  >
                    Explore the security approach
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[#2A2A27] py-16 lg:py-24">
        <div className="mx-auto max-w-6xl space-y-10 px-5 sm:px-8">
          <Reveal>
            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#9A9993] uppercase">
                Design principles
              </p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#F4F3EF] sm:text-4xl">
                Built around{" "}
                <span className="text-[#9A9993]">people, not prompts.</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {PRINCIPLES.map((principle, index) => {
              const PrincipleIcon = principle.icon;
              return (
                <Reveal
                  key={principle.number}
                  delay={((index % 4) + 1) as 1 | 2 | 3 | 4}
                >
                  <article className="flex h-full flex-col justify-between rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 transition-[border-color,transform] duration-200 hover:border-[#D97706]/50 motion-safe:hover:-translate-y-0.5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-[12px] font-medium text-[#D97706]">
                        {principle.number}
                      </span>
                      <PrincipleIcon
                        className="h-4 w-4 text-[#9A9993]"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-8 space-y-2">
                      <h3 className="font-display text-xl font-medium text-[#F4F3EF]">
                        {principle.title}
                      </h3>
                      <p className="text-[14px] leading-relaxed text-[#9A9993]">
                        {principle.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-[#2A2A27] py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 transition-[border-color,transform] duration-200 hover:border-[#44443F] sm:p-10">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#9A9993] uppercase">
                      Where we are
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A27] bg-[#111110] px-2.5 py-0.5 font-mono text-[11px] text-[#9A9993]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#22C55E]"
                        aria-hidden="true"
                      />
                      Active development
                    </span>
                  </div>
                  <h2 className="font-display text-3xl font-medium tracking-tight text-[#F4F3EF] sm:text-4xl">
                    Private alpha.{" "}
                    <span className="text-[#9A9993]">Actively building.</span>
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#9A9993]">
                    HelpeX is not a finished public product. We’re building the
                    foundations, validating boundaries and learning from
                    thoughtful early conversations.
                  </p>
                </div>

                <Link
                  href="/contact/"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#D97706] px-5 py-2.5 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                >
                  Get in touch
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
