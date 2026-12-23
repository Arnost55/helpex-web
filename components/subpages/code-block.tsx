"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CopyCodeBlock({
  title,
  badge,
  code,
  language,
}: {
  title?: string;
  badge?: string;
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-hx-border bg-hx-surface">
      <div className="flex items-center justify-between gap-3 border-b border-hx-border bg-hx-surface-deep px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {title && (
            <span className="truncate font-mono text-xs text-hx-ink">
              {title}
            </span>
          )}
          {(badge || language) && (
            <span className="shrink-0 rounded-md border border-hx-border bg-hx-bg px-2 py-0.5 font-mono text-xs text-hx-muted">
              {badge ?? language}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied to clipboard" : "Copy code to clipboard"}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md border border-hx-border bg-hx-bg px-2.5 font-mono text-xs text-hx-muted transition-colors duration-150 ease-out hover:border-hx-border-hover hover:text-hx-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hx-amber"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-hx-green" aria-hidden="true" />
              <span className="text-hx-ink">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? "Code copied to clipboard" : ""}
        </span>
      </div>

      <div
        role="region"
        aria-label={title ? `${title} code example` : "Code example"}
        tabIndex={0}
        className="overflow-x-auto p-4 sm:p-5"
      >
        <pre className="font-mono text-xs leading-relaxed text-hx-ink sm:text-sm">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
