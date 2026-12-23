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
        index="06"
        eyebrow="Contact / Private alpha"
        title="Start a conversation."
        description="Bring a question, a use case or a point of view. HelpeX is being built in conversation with the people who will use it."
      />

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
        <div className="min-w-0">
          <div className="space-y-4">
            <p className="font-mono text-xs text-hx-muted">A direct line</p>
            <h2 className="font-display text-2xl leading-tight font-semibold tracking-[-0.01em] text-hx-ink sm:text-[32px]">
              Tell us what you’re exploring.
            </h2>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-hx-muted">
              We’re keeping the current product in private alpha. Early access
              is by conversation, and a message does not guarantee an
              invitation.
            </p>
          </div>

          <div className="mt-8 space-y-6">
            <div>
              <p className="font-mono text-xs text-hx-muted">Email</p>
              <a
                href="mailto:spolupraca.arnost@helpex.dev"
                className="mt-2 inline-flex min-h-11 max-w-full items-center gap-2.5 text-sm font-medium text-hx-ink underline decoration-hx-border underline-offset-4 transition-colors duration-150 ease-out hover:decoration-hx-amber"
              >
                <Mail
                  className="h-4 w-4 shrink-0 text-hx-amber"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="min-w-0 font-mono text-[13px] break-words sm:text-sm">
                  spolupraca.arnost@helpex.dev
                </span>
              </a>
            </div>

            <div className="border-t border-hx-border pt-6">
              <p className="max-w-[46ch] text-[15px] leading-relaxed text-hx-muted">
                Nothing is stored by this website. The form opens your own
                email app with a prepared draft.
              </p>
            </div>
          </div>
        </div>

        <div
          id="contact-form"
          className="min-w-0 scroll-mt-24 rounded-2xl border border-hx-border bg-hx-surface p-6 sm:p-8"
        >
          <div className="border-b border-hx-border pb-5">
            <h3 className="font-display text-lg font-semibold tracking-[-0.01em] text-hx-ink">
              Write to HelpeX
            </h3>
            <p className="mt-1 text-sm text-hx-muted">
              Your email app will prepare the message.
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
