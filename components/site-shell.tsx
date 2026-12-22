"use client";

import type { ReactNode } from "react";
import { Footer as LandingFooter } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";

export function Header() {
  return <Navbar />;
}

export function Footer() {
  return <LandingFooter />;
}

export function PageIntro({
  eyebrow,
  title,
  description,
  index,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  index: string;
}) {
  return (
    <section className="mx-auto max-w-6xl border-b border-[#2A2A27] px-5 pt-16 pb-12 sm:px-8 sm:pt-24 sm:pb-16">
      <div className="mb-6 flex items-center gap-3">
        <span className="font-mono text-[11px] tracking-[0.12em] text-[#9A9993]">
          {index}
        </span>
        <span className="h-px w-10 bg-[#D97706]" aria-hidden="true" />
      </div>
      <div className="max-w-4xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9A9993]">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-medium leading-[1.05] tracking-[-0.03em] text-[#F4F3EF] sm:text-5xl lg:text-[3.5rem]">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#9A9993] sm:text-lg">
          {description}
        </p>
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
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9A9993]">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-[#F4F3EF] sm:text-3xl">
          {title}
        </h2>
        {copy && (
          <p className="mt-3 text-[15px] leading-relaxed text-[#9A9993]">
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
    <div className="flex min-h-screen flex-col bg-[#111110] font-sans text-[#F4F3EF] selection:bg-[#D97706] selection:text-[#111110]">
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <LandingFooter />
    </div>
  );
}
