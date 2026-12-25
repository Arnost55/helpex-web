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
    <div className="hx-panel-well overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {title && (
            <span className="truncate font-mono text-xs text-[#f4f3ef]">
              {title}
            </span>
          )}
          {(badge || language) && (
            <span className="shrink-0 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/60">
              {badge ?? language}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied to clipboard" : "Copy code to clipboard"}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-white/10 px-2.5 font-mono text-xs text-[#f4f3ef] transition-colors duration-150 ease-out hover:border-white/25 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hx-amber"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#4cc38a]" aria-hidden="true" />
              <span className="text-[#f4f3ef]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-white/70" aria-hidden="true" />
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
        <pre className="font-mono text-xs leading-relaxed text-[#f4f3ef] sm:text-[13px]">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
