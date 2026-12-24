"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Check, CheckCircle2, Loader2, Mail } from "lucide-react";
import { assetPath } from "@/lib/asset-path";

const CONTACT_EMAIL = "spolupraca.arnost@helpex.dev";

const FIELD_CLASS =
  "w-full min-h-11 rounded-xl border border-hx-border-hover bg-hx-surface-subtle px-3.5 py-2.5 text-sm text-hx-ink placeholder:text-hx-muted transition-colors duration-150 ease-out hover:border-hx-border-strong focus:border-hx-ink focus:bg-hx-surface focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hx-amber";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const copyTimer = useRef<number | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current);
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      interest: String(form.get("interest") ?? "Early access").trim(),
      note: String(form.get("note") ?? "").trim(),
      website: String(form.get("website") ?? ""),
    };

    setSubmitState("submitting");
    setErrorMessage("");
    if (copyState === "copied") setCopyState("idle");

    try {
      const response = await fetch(assetPath("/api/contact/"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;

      if (!response.ok || !data?.ok) {
        setSubmitState("error");
        setErrorMessage(
          data?.error?.trim() ||
            `Could not send your message right now. Please try again or email ${CONTACT_EMAIL} directly.`,
        );
        return;
      }

      formElement.reset();
      setSubmitState("success");
    } catch {
      setSubmitState("error");
      setErrorMessage(
        `Network error while sending your message. Please try again or email ${CONTACT_EMAIL} directly.`,
      );
    }
  }

  function handleReset() {
    formRef.current?.reset();
    setErrorMessage("");
    setSubmitState("idle");
  }

  async function copyEmail() {
    if (!navigator.clipboard?.writeText) {
      setCopyState("error");
      return;
    }
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyState("copied");
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current);
      }
      copyTimer.current = window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
    }
  }

  if (submitState === "success") {
    return (
      <div className="space-y-5 text-hx-ink" role="status" aria-live="polite">
        <div className="rounded-2xl border border-hx-green/30 bg-hx-green-soft p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-hx-green" strokeWidth={1.75} aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-hx-ink">
                Message sent — thanks for reaching out.
              </p>
              <p className="text-sm leading-relaxed text-hx-ink-secondary">
                We’ve delivered your note to HelpeX by email and will reply directly if needed.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="hx-btn-secondary inline-flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium active:scale-[0.98]"
        >
          Send another message
        </button>
      </div>
    );
  }

  const isSubmitting = submitState === "submitting";

  return (
    <form ref={formRef} className="space-y-5 text-hx-ink" onSubmit={handleSubmit}>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="space-y-1.5">
        <label htmlFor="name" className="block text-sm font-medium text-hx-ink">
          Name
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          maxLength={100}
          required
          disabled={isSubmitting}
          placeholder="Your name"
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-medium text-hx-ink">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          disabled={isSubmitting}
          placeholder="you@example.com"
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="interest" className="block text-sm font-medium text-hx-ink">
          I’m interested in
        </label>
        <select
          id="interest"
          name="interest"
          defaultValue="Early access"
          disabled={isSubmitting}
          className={FIELD_CLASS}
        >
          <option>Early access</option>
          <option>Product collaboration</option>
          <option>Developer conversation</option>
          <option>Something else</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="note" className="text-sm font-medium text-hx-ink">
            A short note
          </label>
          <span id="note-optional" className="text-xs text-hx-muted">
            Optional
          </span>
        </div>
        <textarea
          id="note"
          name="note"
          rows={4}
          maxLength={2000}
          disabled={isSubmitting}
          aria-describedby="note-optional"
          placeholder="What would you like to explore?"
          className={`${FIELD_CLASS} resize-y`}
        />
      </div>

      {submitState === "error" && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-xl border border-hx-rust/35 bg-hx-rust-soft px-4 py-3 text-sm text-hx-ink"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-hx-rust" strokeWidth={1.75} aria-hidden="true" />
            <p className="leading-relaxed">{errorMessage}</p>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="hx-btn-primary inline-flex min-h-12 w-full items-center justify-center gap-2 px-5 py-3 text-sm font-medium active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            Send message
            <ArrowRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </>
        )}
      </button>

      <div className="space-y-3 border-t border-hx-border pt-4">
        <button
          type="button"
          onClick={copyEmail}
          className="hx-btn-secondary inline-flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium active:scale-[0.98]"
        >
          {copyState === "copied" ? (
            <Check className="h-3.5 w-3.5 text-hx-green" aria-hidden="true" />
          ) : (
            <Mail className="h-3.5 w-3.5 text-hx-muted" aria-hidden="true" />
          )}
          {copyState === "copied" ? "Email address copied" : "Copy email address"}
        </button>

        <p className="text-xs leading-relaxed text-hx-muted" aria-live="polite">
          {copyState === "error"
            ? `Clipboard unavailable. Copy manually: ${CONTACT_EMAIL}`
            : copyState === "copied"
              ? "Email address copied."
              : "Messages are submitted securely to /api/contact and delivered by email — never stored in a marketing list."}
        </p>
      </div>
    </form>
  );
}
