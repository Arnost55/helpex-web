"use client";

import { useEffect, useState } from "react";
import { assetPath } from "@/lib/asset-path";
import { ScrollReveal } from "@/components/scroll-reveal";

export interface PublicFaqItem {
  question: string;
  answer: string;
}

interface FaqListProps {
  /** Built-in FAQ entries used when no admin-managed FAQs are published. */
  fallback: readonly PublicFaqItem[];
}

/**
 * Renders the FAQ list from admin site controls (site_settings.site_faqs via
 * /api/site/faqs). Falls back to the built-in list when the admin store is
 * empty or unreachable.
 */
export function FaqList({ fallback }: FaqListProps) {
  const [items, setItems] = useState<PublicFaqItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadFaqs() {
      try {
        const response = await fetch(assetPath("/api/site/faqs/"), {
          headers: { Accept: "application/json" },
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as { faqs: PublicFaqItem[] };
        if (!cancelled) {
          setItems(data.faqs ?? []);
        }
      } catch {
        // Fall back to the built-in FAQ list.
      }
    }
    void loadFaqs();
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = items && items.length > 0 ? items : [...fallback];
  if (visible.length === 0) {
    return null;
  }

  return (
    <dl className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
      {visible.map((item, index) => (
        <ScrollReveal key={`${index}-${item.question}`} delay={index + 1}>
          <dt className="font-display text-lg font-medium tracking-[-0.015em] text-hx-ink">
            {item.question}
          </dt>
          <dd className="mt-2.5 text-sm leading-relaxed text-hx-ink-secondary">
            {item.answer}
          </dd>
        </ScrollReveal>
      ))}
    </dl>
  );
}