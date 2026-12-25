import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { PageIntro } from "@/components/site-shell";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact and early access",
  description:
    "Contact HelpeX about private alpha access, collaboration, or developer conversations.",
};

export default function ContactPage() {
  return (
    <div className="bg-hx-bg text-hx-ink">
      <PageIntro
        index="07"
        eyebrow="Contact / Private alpha"
        title="Start a conversation."
        description="Bring a question, a use case or a point of view. HelpeX is being built in conversation with the people who will use it."
      />

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="min-w-0">
          <div className="space-y-4">
            <p className="font-mono text-xs tracking-wide text-hx-muted">
              A direct line
            </p>
            <h2 className="font-display text-2xl leading-[1.12] font-medium tracking-[-0.025em] text-hx-ink sm:text-[34px]">
              Tell us what you’re exploring.
            </h2>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-hx-ink-secondary">
              We’re keeping the current product in private alpha. Early access
              is by conversation, and a message does not guarantee an
              invitation.
            </p>
          </div>

          <div className="hx-panel hx-hover-lift mt-8 space-y-5 rounded-2xl p-5 sm:p-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-hx-muted">
                Email
              </p>
              <a
                href="mailto:spolupraca.arnost@helpex.dev"
                className="mt-2 inline-flex min-h-11 max-w-full items-center gap-2.5 text-sm font-medium text-hx-ink underline decoration-hx-border-strong underline-offset-4 transition-colors duration-150 ease-out hover:decoration-hx-amber"
              >
                <Mail
                  className="h-4 w-4 shrink-0 text-hx-amber"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span className="min-w-0 font-mono text-[13px] break-words sm:text-sm">
                  spolupraca.arnost@helpex.dev
                </span>
              </a>
            </div>

            <div className="border-t border-hx-border pt-4">
              <p className="max-w-[46ch] text-sm leading-relaxed text-hx-muted">
                Messages are submitted securely to /api/contact and delivered by
                email — never stored in a marketing list.
              </p>
            </div>
          </div>
        </div>

        <div
          id="contact-form"
          className="hx-panel min-w-0 scroll-mt-24 rounded-3xl p-6 sm:p-8"
        >
          <div className="border-b border-hx-border pb-5">
            <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-hx-ink">
              Write to HelpeX
            </h3>
            <p className="mt-1 text-sm text-hx-ink-secondary">
              Messages are delivered directly by email.
            </p>
          </div>

          <div className="pt-6">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
