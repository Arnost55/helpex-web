import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Lock,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { PermissionMatrix } from "@/components/landing/permission-matrix";
import { Reveal } from "@/components/landing/reveal";
import { PageIntro, SectionHeading } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Security",
  description: "How HelpeX is building permission boundaries and human approval into agent actions.",
};

const TRUST_ITEMS = [
  {
    id: "boundaries",
    icon: Lock,
    title: "Trust boundaries",
    copy: "Requests carry context that can limit inherited authority.",
  },
  {
    id: "audit",
    icon: Activity,
    title: "Auditable intent",
    copy: "Audit and redaction code exists; integrity is not described as tamper-proof.",
  },
  {
    id: "status",
    icon: ShieldCheck,
    title: "Honest status",
    copy: "Private alpha. No independent security certification is claimed.",
  },
] as const;

export default function SecurityPage() {
  return (
    <div className="bg-[#111110] font-sans text-[#F4F3EF]">
      <PageIntro
        index="03 / 06"
        eyebrow="SECURITY / PERMISSION MODEL"
        title={
          <>
            Power requires
            <br />
            <span>boundaries.</span>
          </>
        }
        description="An AI agent should not receive unrestricted authority simply because it can propose an action. HelpeX is built around a separate permission decision."
      />

      {/* Security Principle Statement Card */}
      <section className="border-t border-[#2A2A27] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col gap-6 rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[#D97706]/40 bg-[#111110] text-[#D97706]">
                  <Shield className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="max-w-[60ch]">
                  <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
                    THE SECURITY PRINCIPLE
                  </p>
                  <h2 className="mt-2 font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#F4F3EF] sm:text-[36px]">
                    Reasoning can propose.
                    <br />
                    <span className="text-[#D97706]">Policy decides.</span>
                  </h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#9A9993]">
                    In the codebase, permission decisions are distinct from the agent’s reasoning. A request can be allowed, paused for approval, or denied. This public-alpha site does not connect to those systems.
                  </p>
                </div>
              </div>
              <div className="shrink-0 font-mono text-[12px] leading-snug tracking-[0.12em] text-[#9A9993] lg:text-right">
                SEC
                <br />
                <span className="text-[#F4F3EF]">01</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Fail-Closed Permission Matrix */}
      <section className="border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="PERMISSION CLASSIFICATIONS"
            title="Authority is specific."
            copy="These labels appear in the current HelpeX permission implementation. Select a tier to preview how policy and request context gate each class."
          />
          <Reveal>
            <PermissionMatrix />
          </Reveal>
        </div>
      </section>

      {/* Human Checkpoint */}
      <section className="border-t border-[#2A2A27] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <Reveal className="lg:col-span-6">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
                A HUMAN CHECKPOINT
              </p>
              <h2 className="mt-3 font-display text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F4F3EF] sm:text-[40px]">
                Approval is a decision,
                <br />
                <span className="text-[#D97706]">not a decoration.</span>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-[#9A9993]">
                An approval request should be clear about what is being asked and where it will happen. HelpeX’s backend contains an approval lifecycle; the panel here is only a concept.
              </p>
            </Reveal>

            <Reveal delay={1} className="lg:col-span-6">
              <div className="rounded-[12px] border border-[#D97706]/45 bg-[#181816] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2A27] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#D97706]/40 bg-[#111110] text-[#D97706]">
                      <Shield className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#F4F3EF] uppercase">
                      PERMISSION REQUEST{" "}
                      <span className="ml-1 rounded-[4px] border border-[#D97706]/40 bg-[#111110] px-1.5 py-0.5 text-[10px] text-[#D97706]">
                        CONCEPT
                      </span>
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#9A9993]">
                    03 / 06
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[20px] font-semibold tracking-[-0.015em] text-[#F4F3EF]">
                  May this action proceed?
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#9A9993]">
                  Example action ·{" "}
                  <span className="font-mono text-[12px] font-medium text-[#D97706]">
                    WRITE
                  </span>
                  <br />
                  Update a saved preference
                </p>

                <div className="mt-5 grid grid-cols-2 gap-4 rounded-[10px] border border-[#2A2A27] bg-[#111110] p-4">
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.1em] text-[#9A9993] uppercase">
                      REQUEST ORIGIN
                    </span>
                    <strong className="mt-1 block text-[13px] font-medium text-[#F4F3EF]">
                      User requested
                    </strong>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.1em] text-[#9A9993] uppercase">
                      DECISION
                    </span>
                    <strong className="mt-1 block text-[13px] font-medium text-[#D97706]">
                      Approval needed
                    </strong>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-[8px] border border-[#2A2A27] bg-[#111110] px-4 py-2.5 text-[13px] font-medium text-[#9A9993] opacity-75"
                  >
                    Reject · illustrative
                  </button>
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-[8px] border border-[#D97706]/40 bg-[#D97706]/15 px-4 py-2.5 text-[13px] font-medium text-[#D97706] opacity-75"
                  >
                    Approve · illustrative
                  </button>
                </div>

                <p className="mt-4 font-mono text-[11px] text-[#9A9993]">
                  Static illustration · no action can be run here.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3-Column Trust Grid */}
      <section className="border-t border-[#2A2A27] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {TRUST_ITEMS.map((item, idx) => {
              const IconComponent = item.icon;
              const delay = (idx + 1) as 1 | 2 | 3;
              return (
                <Reveal key={item.id} delay={delay} className="h-full">
                  <div className="flex h-full flex-col rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 transition-[border-color,transform] duration-200 hover:border-[#44443F] motion-safe:hover:-translate-y-0.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#2A2A27] bg-[#111110] text-[#D97706]">
                      <IconComponent className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-[17px] font-semibold tracking-[-0.01em] text-[#F4F3EF]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#9A9993]">
                      {item.copy}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-[#2A2A27] bg-[#181816] py-16 lg:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9A9993] uppercase">
              SECURITY IS A CONTINUING PRACTICE
            </p>
            <h2 className="mt-2 font-display text-[30px] leading-tight font-semibold tracking-[-0.02em] text-[#F4F3EF] sm:text-[34px]">
              Questions are welcome.
            </h2>
          </div>
          <Link
            href="/contact/"
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#D97706] px-5 py-3 text-[14px] font-medium text-[#111110] transition-colors duration-200 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            Contact HelpeX
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
