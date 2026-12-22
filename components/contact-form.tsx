"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";

const CONTACT_EMAIL = "spolupraca.arnost@helpex.dev";

const FIELD_CLASS =
  "w-full min-h-11 rounded-lg border border-hx-border-hover bg-hx-bg px-3.5 py-2.5 text-sm text-hx-ink placeholder:text-hx-muted transition-colors duration-150 hover:border-hx-amber/60 focus:border-hx-amber focus:outline-none";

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
    <form className="space-y-5 text-hx-ink" onSubmit={prepareEmail}>
      <div className="space-y-1.5">
        <label htmlFor="name" className="block font-mono text-xs uppercase tracking-wider text-hx-muted">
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
        <label htmlFor="email" className="block font-mono text-xs uppercase tracking-wider text-hx-muted">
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
        <label htmlFor="interest" className="block font-mono text-xs uppercase tracking-wider text-hx-muted">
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
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="note" className="font-mono text-xs uppercase tracking-wider text-hx-muted">
            A short note
          </label>
          <span id="note-optional" className="font-mono text-[11px] text-hx-muted">
            Optional
          </span>
        </div>
        <textarea
          id="note"
          name="note"
          rows={4}
          maxLength={1500}
          aria-describedby="note-optional"
          placeholder="What would you like to explore?"
          className={`${FIELD_CLASS} resize-y`}
        />
      </div>

      <button
        type="submit"
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-hx-amber px-5 py-3 text-sm font-semibold text-hx-bg transition-colors duration-150 hover:bg-hx-amber-hover"
      >
        Open email draft
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="space-y-3 border-t border-hx-border pt-4">
        <button
          type="button"
          onClick={copyEmail}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-hx-border bg-hx-bg px-4 py-2.5 text-xs font-medium text-hx-ink transition-colors duration-150 hover:border-hx-border-hover hover:bg-hx-surface-hover"
        >
          {copyState === "copied" ? (
            <Check className="h-3.5 w-3.5 text-hx-green" aria-hidden="true" />
          ) : (
            <Mail className="h-3.5 w-3.5 text-hx-muted" aria-hidden="true" />
          )}
          {copyState === "copied" ? "Email address copied" : "Copy email address"}
        </button>

        <p className="font-mono text-xs leading-relaxed text-hx-muted" aria-live="polite">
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
