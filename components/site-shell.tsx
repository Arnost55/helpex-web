"use client";

import type { ReactNode } from "react";
import { Footer as LandingFooter } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";

export function AsideCard({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <aside className="flex h-full flex-col rounded-2xl border border-hx-border bg-hx-surface p-5 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.035)]">
      {label && <p className="font-mono text-xs text-hx-muted">{label}</p>}
      {children}
    </aside>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  index,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  index: string;
  aside?: ReactNode;
}) {
  return (
    <section className="border-b border-hx-border">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div
          className={
            aside
              ? "grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end"
              : "max-w-4xl"
          }
        >
          <div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-hx-muted">
              <span>{index}</span>
              <span className="h-px w-10 bg-hx-amber" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-hx-ink sm:text-5xl lg:text-[52px]">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-hx-muted sm:text-[17px]">
              {description}
            </p>
          </div>
          {aside && <div className="h-full">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-hx-bg font-sans text-hx-ink selection:bg-hx-amber selection:text-hx-bg">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 scroll-mt-16 focus:outline-none">
        {children}
      </main>
      <LandingFooter />
    </div>
  );
}
