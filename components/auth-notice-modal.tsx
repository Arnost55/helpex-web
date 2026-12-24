"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import Link from "@/components/site-link";

export interface AuthNoticeModalProps {
  open: boolean;
  action: "login" | "register";
  onClose: () => void;
}

export function AuthNoticeModal({ open, action, onClose }: AuthNoticeModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [open, onClose]);

  if (!open) return null;

  const actionLabel = action === "login" ? "Log in" : "Register";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="hx-panel hx-enter-soft relative w-full max-w-md rounded-2xl p-6 sm:p-7"
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Close dialog"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-hx-border bg-hx-surface text-hx-ink-secondary transition-colors duration-150 ease-out hover:border-hx-border-hover hover:text-hx-ink"
        >
          <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <p className="inline-flex items-center gap-2 font-mono text-xs text-hx-amber">
          <span className="h-1.5 w-1.5 rounded-full bg-hx-amber" aria-hidden="true" />
          Early-stage startup
        </p>

        <h2
          id={titleId}
          className="mt-3 pr-8 font-display text-2xl font-medium tracking-[-0.02em] text-hx-ink"
        >
          We&rsquo;re in an early stage
        </h2>

        <p
          id={descriptionId}
          className="mt-3 text-sm leading-relaxed text-hx-ink-secondary"
        >
          <span className="font-medium text-hx-ink">{actionLabel}</span> is currently
          disabled. Accounts, sign-in, and registration are not open yet. Nothing is
          allowed right now while we build HelpeX in early stage. You can preview
          the planned dashboard while we prepare sign-in.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="hx-btn-primary !min-h-10 !px-5 !text-sm"
          >
            Close
          </button>
          <Link
            href="/dashboard/"
            onClick={onClose}
            className="hx-btn-secondary !min-h-10 !px-5 !text-sm"
          >
            Preview dashboard
          </Link>
          <Link
            href="/contact/"
            onClick={onClose}
            className="hx-btn-secondary !min-h-10 !px-5 !text-sm"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
