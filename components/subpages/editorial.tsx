import type { ReactNode } from "react";
import { DocNav, type DocNavItem } from "@/components/subpages/doc-nav";

export function DocLayout({
  items,
  children,
}: {
  items: readonly DocNavItem[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
      <DocNav items={items} />
      <div className="min-w-0 max-w-3xl">
        <div className="space-y-16">{children}</div>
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
      className={`scroll-mt-24 border-t border-hx-border pt-8 first:border-t-0 first:pt-0 ${className}`}
    >
      <p className="font-mono text-xs text-hx-muted">{label}</p>
      <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-hx-ink sm:text-[32px]">
        {title}
      </h2>
      {intro && (
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hx-muted">
          {intro}
        </p>
      )}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}
