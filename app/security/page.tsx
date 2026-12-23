import type { Metadata } from "next";
import Link from "@/components/site-link";
import { Activity, ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { PermissionMatrix } from "@/components/landing/permission-matrix";
import { DocLayout, DocSection } from "@/components/subpages/editorial";
import type { DocNavItem } from "@/components/subpages/doc-nav";
import { AsideCard, PageIntro } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Security",
  description: "How HelpeX is building permission boundaries and human approval into agent actions.",
};

const SECTION_NAV: readonly DocNavItem[] = [
  { href: "#permission-tiers", label: "Permission tiers" },
  { href: "#approval-lifecycle", label: "Approval lifecycle" },
  { href: "#trust-boundaries", label: "Trust boundaries" },
  { href: "#status", label: "Status" },
];

const APPROVAL_STEPS = [
  {
    id: "01",
    title: "Request is explicit",
    copy: "A proposed action names what it would change, where it would happen, and which tier it belongs to before any decision is taken.",
  },
  {
    id: "02",
    title: "Decision is separate",
    copy: "Policy evaluates the request against its tier and the context it carries. It can allow, pause for approval, or deny — independently of the agent’s reasoning.",
  },
  {
    id: "03",
    title: "Sensitive actions stay blocked by default",
    copy: "Sensitive operations fail closed. They are not auto-approved in sequence and are intended to be confirmed at the device or panel itself.",
  },
] as const;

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
    <div className="bg-hx-bg font-sans text-hx-ink">
      <PageIntro
        index="03"
        eyebrow="Security / Permission model"
        title="Power requires boundaries."
        description="An AI agent should not receive unrestricted authority simply because it can propose an action. HelpeX is built around a separate permission decision."
        aside={
          <AsideCard label="Guard rule">
            <p className="mt-3 font-display text-xl leading-snug font-semibold tracking-[-0.01em] text-hx-ink">
              Reasoning can propose. Policy decides.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-hx-muted">
              Permission decisions are separate from agent reasoning.
            </p>
          </AsideCard>
        }
      />

      <DocLayout items={SECTION_NAV}>
        <DocSection
          id="permission-tiers"
          label="Permission classifications"
          title="Authority is specific"
          intro="These labels appear in the current HelpeX permission implementation. Select a tier to preview how policy and request context gate each class."
        >
          <PermissionMatrix />
          <p className="text-xs text-hx-muted">
            Illustrative examples, not a live demo.
          </p>
        </DocSection>

        <DocSection
          id="approval-lifecycle"
          label="Human checkpoint"
          title="Approval is a decision, not a decoration"
          intro="An approval request should be clear about what is being asked and where it will happen. HelpeX’s backend contains an approval lifecycle; this site only describes it."
        >
          <ol className="border-t border-hx-border">
            {APPROVAL_STEPS.map((step) => (
              <li
                key={step.id}
                className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 border-b border-hx-border py-5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-6"
              >
                <span className="pt-0.5 text-sm tabular-nums text-hx-muted">
                  {step.id}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-[17px] leading-snug font-semibold text-hx-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-hx-muted">
                    {step.copy}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <p className="max-w-2xl text-sm leading-relaxed text-hx-muted">
            HelpeX’s backend contains the approval lifecycle described above.
            This site is concept-only: it does not connect to that backend and
            no action can be executed here.
          </p>
        </DocSection>

        <DocSection
          id="trust-boundaries"
          label="Trust boundaries"
          title="What the page can and cannot claim"
        >
          <ul className="border-t border-hx-border">
            {TRUST_ITEMS.map((item) => {
              const IconComponent = item.icon;
              return (
                <li key={item.id} className="border-b border-hx-border py-5">
                  <div className="flex items-start gap-3">
                    <IconComponent
                      className="mt-1 h-4 w-4 shrink-0 text-hx-muted"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-[17px] leading-snug font-semibold text-hx-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-hx-muted">
                        {item.copy}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </DocSection>

        <DocSection
          id="status"
          label="Status"
          title="Security is a continuing practice"
        >
          <div className="max-w-2xl space-y-4 text-[15px] leading-relaxed text-hx-muted">
            <p>
              HelpeX is in private alpha. There is no public installer and no
              independent security certification is claimed.
            </p>
            <p>
              Permission boundaries, approval handling and audit code are still
              being built and reviewed, and this page is updated as that work
              changes. If something here reads as a stronger claim than the
              implementation supports, tell us.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
            <Link
              href="/architecture/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-hx-border px-5 text-sm font-medium text-hx-ink transition-[color,background-color,border-color,scale] duration-150 ease-out hover:border-hx-border-hover hover:bg-hx-surface active:scale-[0.97]"
            >
              <span>Read the architecture</span>
            </Link>
          </div>
        </DocSection>
      </DocLayout>
    </div>
  );
}
