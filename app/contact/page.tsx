import type { Metadata } from "next";
import { ArrowRight, Mail } from "lucide-react";
import { PageIntro } from "@/components/site-shell";
import { Reveal } from "@/components/landing/reveal";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact and early access",
  description:
    "Contact HelpeX about private alpha access, collaboration, or developer conversations.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#111110] text-[#F4F3EF]">
      <PageIntro
        index="06 / 06"
        eyebrow="CONTACT / PRIVATE ALPHA"
        title={
          <>
            Start a
            <br />
            <span>conversation.</span>
          </>
        }
        description="Bring a question, a use case or a point of view. HelpeX is being built in conversation with the people who will use it."
      />

      <section className="border-t border-[#2A2A27] py-16 lg:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-5">
            <aside className="flex h-full flex-col justify-between gap-8 rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 sm:p-8">
              <div className="space-y-4">
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#D97706] uppercase">
                  A direct line
                </p>
                <h2 className="font-display text-2xl font-medium tracking-tight text-[#F4F3EF] sm:text-3xl">
                  Tell us what you’re exploring.
                </h2>
                <p className="text-[14px] leading-relaxed text-[#9A9993]">
                  We’re keeping the current product in private alpha. Early
                  access is by conversation, and a message does not guarantee an
                  invitation.
                </p>
              </div>

              <div className="space-y-4 border-t border-[#2A2A27] pt-6">
                <a
                  href="mailto:spolupraca.arnost@helpex.dev"
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-[#2A2A27] bg-[#111110] px-4 py-3 text-[13px] text-[#F4F3EF] transition-[border-color,transform] duration-200 hover:border-[#D97706]/50 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Mail
                      className="h-4 w-4 shrink-0 text-[#D97706]"
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono">
                      spolupraca.arnost@helpex.dev
                    </span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#9A9993]"
                    aria-hidden="true"
                  />
                </a>

                <div className="space-y-2.5 rounded-[10px] border border-[#2A2A27] bg-[#111110] p-4">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#F4F3EF]">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#22C55E]"
                      aria-hidden="true"
                    />
                    Private alpha
                  </span>
                  <p className="text-[13px] leading-relaxed text-[#9A9993]">
                    Nothing is stored by this website. The form opens your own
                    email app with a prepared draft.
                  </p>
                </div>
              </div>
            </aside>
          </Reveal>

          <Reveal delay={1} className="lg:col-span-7">
            <div
              id="contact-form"
              className="scroll-mt-24 rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 sm:p-8"
            >
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#2A2A27] pb-5">
                <div className="flex items-start gap-3">
                  <span className="font-mono text-[12px] font-medium text-[#D97706]">
                    01
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-medium text-[#F4F3EF]">
                      Write to HelpeX
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[#9A9993]">
                      Your email app will prepare the message.
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="mt-1 h-4 w-4 shrink-0 text-[#9A9993]"
                  aria-hidden="true"
                />
              </div>

              <ContactForm />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
