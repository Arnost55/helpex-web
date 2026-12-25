import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowRight, Check } from "lucide-react";
import { AsideCard, PageIntro } from "@/components/site-shell";
import { ScrollReveal } from "@/components/scroll-reveal";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Early-stage pricing direction for HelpeX. Checkout, subscriptions, and public accounts are not open yet.",
};

const TIERS = [
  {
    name: "Community",
    badge: "Self-hosted",
    price: "TBD",
    sublabel: "Planned free tier",
    description:
      "For individuals who want to explore the public parts of HelpeX on their own hardware.",
    features: [
      "Local core and basic Guard rules",
      "Public components only",
      "Source-available parts under the HelpeX Community License",
      "Community discussions",
    ],
    ctaLabel: "View source",
    ctaHref: "/developers/",
    primary: false,
    highlighted: false,
  },
  {
    name: "Household",
    badge: "Early access",
    price: "Pricing TBD",
    sublabel: "Not open yet",
    description:
      "Designed for families running HelpeX across desktop, ARM boards, and mobile companions.",
    features: [
      "Multi-device household setup (planned)",
      "Managed updates (planned)",
      "Expanded integrations (planned)",
      "Guided Guard policy presets (planned)",
    ],
    ctaLabel: "Join the waitlist",
    ctaHref: "/#waitlist",
    primary: true,
    highlighted: true,
  },
  {
    name: "Private Deployment",
    badge: "Custom",
    price: "Contact us",
    sublabel: "By agreement",
    description:
      "Tailored home, multi-property, or small-team setups built in direct conversation.",
    features: [
      "Private modules where applicable",
      "Multi-property or small-team topology",
      "Integration guidance",
      "Direct engineering contact",
    ],
    ctaLabel: "Contact HelpeX",
    ctaHref: "/contact/",
    primary: false,
    highlighted: false,
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "Why aren't prices final yet?",
    answer:
      "HelpeX is an early-stage startup still in private alpha; we won't lock people into premature subscriptions before the core product is ready.",
  },
  {
    question: "Is all of HelpeX open source?",
    answer:
      "No. HelpeX is an early-stage startup: parts of the platform are source-available, and not all code is public.",
  },
  {
    question: "Can I create an account today?",
    answer:
      "No. Login and registration are disabled during early stage; use the contact form at /contact/ (delivered by email once mail env is configured) if you want to talk.",
  },
] as const;

export default function PricingPage() {
  return (
    <div className="bg-hx-bg text-hx-ink">
      <PageIntro
        index="Pricing"
        eyebrow="Pricing / Early stage"
        title="Plans are still taking shape."
        description="HelpeX is an early-stage startup in private alpha. Checkout, subscriptions, and public accounts are not open yet — this page outlines our current direction."
        aside={
          <AsideCard label="Early-stage startup">
            <p className="mt-3 font-display text-lg leading-snug font-medium text-hx-ink">
              No billing live yet
            </p>
            <p className="mt-2 text-sm leading-relaxed text-hx-muted">
              Pricing below reflects our current direction and may change before
              launch.
            </p>
          </AsideCard>
        }
      />

      <section
        aria-label="Planned tiers"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TIERS.map((tier, index) => (
            <ScrollReveal
              key={tier.name}
              delay={index + 1}
              className={[
                "hx-panel hx-hover-lift flex flex-col rounded-2xl p-7",
                tier.highlighted ? "border-t-2 border-t-hx-amber" : "",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-hx-ink">
                  {tier.name}
                </h2>
                <span
                  className={[
                    "rounded-md border px-2 py-0.5 font-mono text-[11px]",
                    tier.highlighted
                      ? "border-hx-amber/30 bg-hx-amber-soft/50 text-hx-amber"
                      : "border-hx-border bg-hx-surface-subtle text-hx-muted",
                  ].join(" ")}
                >
                  {tier.badge}
                </span>
              </div>

              <div className="mt-6">
                <p className="font-display text-3xl font-medium tracking-[-0.03em] text-hx-ink">
                  {tier.price}
                </p>
                <p className="mt-1 font-mono text-xs text-hx-muted">
                  {tier.sublabel}
                </p>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-hx-ink-secondary">
                {tier.description}
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-hx-border pt-6">
                {tier.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-hx-ink-secondary"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-hx-amber"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link
                  href={tier.ctaHref}
                  className={[
                    tier.primary ? "hx-btn-primary" : "hx-btn-secondary",
                    "group w-full justify-center",
                  ].join(" ")}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <p className="mt-6 font-mono text-xs text-hx-muted">
          No checkout, no credit card, and no public subscriptions are active
          today.
        </p>
      </section>

      <section
        aria-labelledby="pricing-faq-heading"
        className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-24"
      >
        <div className="border-t border-hx-border pt-14">
          <ScrollReveal className="max-w-2xl">
            <p className="font-mono text-xs tracking-wide text-hx-muted">
              Status &amp; FAQ
            </p>
            <h2
              id="pricing-faq-heading"
              className="mt-3 font-display text-2xl leading-[1.12] font-medium tracking-[-0.025em] text-hx-ink sm:text-[34px]"
            >
              Straight answers before launch
            </h2>
          </ScrollReveal>

          <dl className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {FAQ_ITEMS.map((item, index) => (
              <ScrollReveal key={item.question} delay={index + 1}>
                <dt className="font-display text-lg font-medium tracking-[-0.015em] text-hx-ink">
                  {item.question}
                </dt>
                <dd className="mt-2.5 text-sm leading-relaxed text-hx-ink-secondary">
                  {item.answer}
                </dd>
              </ScrollReveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-28">
        <ScrollReveal className="flex flex-col gap-8 rounded-3xl border border-white/[0.08] bg-[#141416] p-8 text-[#f4f3ef] sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 font-mono text-xs text-white/65">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]"
                aria-hidden="true"
              />
              Early-stage startup · Private alpha
            </p>
            <h2 className="mt-3 font-display text-2xl leading-[1.12] font-medium tracking-[-0.025em] text-[#f4f3ef] sm:text-3xl">
              Interested in early access or a custom setup?
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/75">
              Tell us about your hardware, household, or integration needs. No
              obligation and no account required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
            <Link
              href="/product/"
              className="hx-btn-ghost-dark inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium active:scale-[0.98]"
            >
              <span>Explore product</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
