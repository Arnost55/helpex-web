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
    <div className="overflow-hidden rounded-xl border border-[#2A2A27] bg-[#181816]">
      <div className="flex items-center justify-between gap-3 border-b border-[#2A2A27] bg-[#141413] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {title && (
            <span className="truncate font-mono text-[12px] text-[#F4F3EF]">
              {title}
            </span>
          )}
          {(badge || language) && (
            <span className="shrink-0 rounded-md border border-[#2A2A27] bg-[#111110] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#9A9993]">
              {badge ?? language}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied to clipboard" : "Copy code to clipboard"}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-[#2A2A27] bg-[#111110] px-2.5 font-mono text-[11px] text-[#9A9993] transition-colors duration-150 hover:border-[#44443F] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
              <span className="text-[#F4F3EF]">Copied</span>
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

      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#F4F3EF] sm:p-5 sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
