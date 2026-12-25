import type { ReactNode } from "react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { DocNav, type DocNavItem } from "@/components/subpages/doc-nav";

export function DocLayout({
  items,
  children,
}: {
  items: readonly DocNavItem[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16">
      <DocNav items={items} />
      <div className="min-w-0 max-w-4xl">
        <div className="space-y-20">{children}</div>
      </div>
    </div>
  );
}

export function DocSection({
  id,
  label,
  title,
  intro,
  children,
  className = "",
}: {
  id: string;
  label: string;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 border-t border-hx-border pt-10 first:border-t-0 first:pt-0 ${className}`}
    >
      <ScrollReveal>
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-hx-muted">
          {label}
        </p>
        <h2 className="mt-2.5 font-display text-2xl font-medium leading-[1.12] tracking-[-0.028em] text-hx-ink sm:text-[34px]">
          {title}
        </h2>
        {intro && (
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hx-ink-secondary">
            {intro}
          </p>
        )}
        <div className="mt-7 space-y-6">{children}</div>
      </ScrollReveal>
    </section>
  );
}
