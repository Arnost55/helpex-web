"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";

const CONTACT_EMAIL = "spolupraca.arnost@helpex.dev";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[#D97706] focus-visible:outline-offset-2";

const FIELD_CLASS =
  "w-full rounded-lg border border-[#2A2A27] bg-[#111110] px-3.5 py-2.5 text-sm text-[#F4F3EF] placeholder:text-[#9A9993] transition-colors duration-150 hover:border-[#44443F] focus:border-[#D97706] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#D97706] focus-visible:outline-offset-2";

export function ContactForm() {
  const [ready, setReady] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim().slice(0, 100);
    const email = String(form.get("email") ?? "").trim().slice(0, 254);
    const interest = String(form.get("interest") ?? "Early access").trim().slice(0, 80);
    const note = String(form.get("note") ?? "").trim().slice(0, 1500);
    const body = [`Name: ${name}`, `Email: ${email}`, `Interest: ${interest}`, "", note].join("\n");
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`HelpeX — ${interest}`)}&body=${encodeURIComponent(body)}`;
    setReady(true);
    if (copyState === "copied") setCopyState("idle");
    window.location.assign(href);
  }

  async function copyEmail() {
    if (!navigator.clipboard?.writeText) {
      setCopyState("error");
      return;
    }
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <form
      className="space-y-5 rounded-xl border border-[#2A2A27] bg-[#181816] p-6 text-[#F4F3EF]"
      onSubmit={prepareEmail}
    >
      <div className="space-y-1.5">
        <label htmlFor="name" className="block font-mono text-xs uppercase tracking-wider text-[#9A9993]">
          Name
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          maxLength={100}
          required
          placeholder="Your name"
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="block font-mono text-xs uppercase tracking-wider text-[#9A9993]">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          placeholder="you@example.com"
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="interest" className="block font-mono text-xs uppercase tracking-wider text-[#9A9993]">
          I’m interested in
        </label>
        <select id="interest" name="interest" defaultValue="Early access" className={FIELD_CLASS}>
          <option>Early access</option>
          <option>Product collaboration</option>
          <option>Developer conversation</option>
          <option>Something else</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="note" className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-[#9A9993]">
          <span>A short note</span>
          <span className="text-[11px] normal-case tracking-normal text-[#9A9993]/80">Optional</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={4}
          maxLength={1500}
          placeholder="What would you like to explore?"
          className={`${FIELD_CLASS} resize-y`}
        />
      </div>

      <button
        type="submit"
        className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-3 text-sm font-semibold text-[#111110] transition-all duration-150 hover:bg-[#EA8A1A] motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`}
      >
        Open email draft
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="space-y-3 border-t border-[#2A2A27] pt-4">
        <button
          type="button"
          onClick={copyEmail}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#2A2A27] bg-[#111110] px-4 py-2.5 text-xs font-medium text-[#F4F3EF] transition-all duration-150 hover:border-[#44443F] hover:bg-[#1F1F1C] motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`}
        >
          {copyState === "copied" ? (
            <Check className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
          ) : (
            <Mail className="h-3.5 w-3.5 text-[#9A9993]" aria-hidden="true" />
          )}
          {copyState === "copied" ? "Email address copied" : "Copy email address"}
        </button>

        <p className="font-mono text-xs leading-relaxed text-[#9A9993]" aria-live="polite">
          {copyState === "error"
            ? `Clipboard unavailable. Copy manually: ${CONTACT_EMAIL}`
            : copyState === "copied"
              ? "Email address copied."
              : ready
                ? `Your email app should open with a draft. If it didn’t, copy ${CONTACT_EMAIL} or write directly.`
                : "This form opens your email app. HelpeX does not collect or store these details here."}
        </p>
      </div>
    </form>
  );
}
