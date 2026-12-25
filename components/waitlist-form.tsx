"use client";

import { FormEvent, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { assetPath } from "@/lib/asset-path";

const FIELD_CLASS =
  "w-full min-h-11 rounded-xl border border-hx-border-hover bg-hx-surface-subtle px-3.5 py-2.5 text-sm text-hx-ink placeholder:text-hx-muted transition-colors duration-150 ease-out hover:border-hx-border-strong focus:border-hx-ink focus:bg-hx-surface focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hx-amber";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function WaitlistForm() {
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const isSubmitting = submitState === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      email: String(form.get("email") ?? "").trim(),
      name: String(form.get("name") ?? "").trim(),
      website: String(form.get("website") ?? ""),
    };

    setSubmitState("submitting");
    setErrorMessage("");

    try {
      const response = await fetch(assetPath("/api/waitlist/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setSubmitState("error");
        setErrorMessage(
          data?.error?.trim() ||
            "Could not add you to the waitlist right now. Please try again later.",
        );
        return;
      }

      formElement.reset();
      setSubmitState("success");
    } catch {
      setSubmitState("error");
      setErrorMessage(
        "Network error while joining the waitlist. Please try again later.",
      );
    }
  }

  if (submitState === "success") {
    return (
      <div className="space-y-4" role="status" aria-live="polite">
        <div className="rounded-2xl border border-hx-green/30 bg-hx-green-soft p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-hx-green"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-hx-ink">
                You&rsquo;re on the waitlist.
              </p>
              <p className="text-sm leading-relaxed text-hx-ink-secondary">
                We&rsquo;ll email you when private alpha access opens up.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form className="space-y-5 text-hx-ink" onSubmit={handleSubmit}>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="space-y-1.5">
        <label htmlFor="waitlist-email" className="block text-sm font-medium text-hx-ink">
          Email address
        </label>
        <input
          id="waitlist-email"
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
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="waitlist-name" className="text-sm font-medium text-hx-ink">
            Name
          </label>
          <span id="waitlist-name-optional" className="text-xs text-hx-muted">
            Optional
          </span>
        </div>
        <input
          id="waitlist-name"
          name="name"
          autoComplete="name"
          maxLength={100}
          disabled={isSubmitting}
          aria-describedby="waitlist-name-optional"
          placeholder="Your name"
          className={FIELD_CLASS}
        />
      </div>

      {submitState === "error" && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-xl border border-hx-rust/35 bg-hx-rust-soft px-4 py-3 text-sm text-hx-ink"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-hx-rust"
              strokeWidth={1.75}
              aria-hidden="true"
            />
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
            Joining…
          </>
        ) : (
          <>
            Join the waitlist
            <ArrowRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </>
        )}
      </button>

      <p className="border-t border-hx-border pt-4 text-xs leading-relaxed text-hx-muted">
        Waitlist only. We store the email you enter (and optional name) to
        contact you about early access — not for marketing, analytics, profiles,
        or anything else. Never sold or shared; ask us to delete it anytime.
      </p>
    </form>
  );
}
