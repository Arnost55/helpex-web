"use client";

import type { ReactNode } from "react";
import { Footer as LandingFooter } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";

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
    <section className="mx-auto max-w-6xl border-b border-hx-border px-5 pt-16 pb-12 sm:px-8 sm:pt-24 sm:pb-16">
      <div
        className={
          aside
            ? "grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]"
            : "max-w-4xl"
        }
      >
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-hx-muted">
            <span className="tracking-[0.12em]">{index}</span>
            <span className="h-px w-10 bg-hx-amber" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-hx-ink sm:text-5xl lg:text-[3.5rem]">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-hx-muted sm:text-lg">
            {description}
          </p>
        </div>
        {aside && <div className="h-full">{aside}</div>}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
  aside,
}: {
  eyebrow?: string;
  title: ReactNode;
  copy?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-hx-muted">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-hx-ink sm:text-3xl">
          {title}
        </h2>
        {copy && (
          <p className="mt-3 text-[15px] leading-relaxed text-hx-muted">
            {copy}
          </p>
        )}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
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
