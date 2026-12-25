"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { CookieBanner } from "@/components/cookie-banner";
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
    <aside className="hx-panel hx-enter flex h-full flex-col rounded-2xl p-6">
      {label && (
        <p className="mb-3 border-b border-hx-border pb-3 font-mono text-xs text-hx-muted">
          {label}
        </p>
      )}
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
    <section className="relative overflow-hidden border-b border-hx-border bg-hx-bg">
      <div
        aria-hidden="true"
        className="hx-drafting-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_80%_75%_at_50%_0%,black_25%,transparent_80%)]"
      />
      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div
          className={
            aside
              ? "grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end"
              : "max-w-4xl"
          }
        >
          <div className="hx-enter">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-hx-muted">
              <span className="tabular-nums">{index}</span>
              <span className="h-px w-10 bg-hx-amber" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-medium leading-[1.03] tracking-[-0.03em] text-hx-ink sm:text-5xl lg:text-[60px]">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-hx-ink-secondary sm:text-[17px]">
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
  const pathname = usePathname();

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/dashboard")) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] font-sans text-white selection:bg-white selection:text-black">
        {children}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-hx-bg font-sans text-hx-ink selection:bg-hx-ink selection:text-hx-bg">
      <AnnouncementBanner />
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 scroll-mt-16 focus:outline-none">
        {children}
      </main>
      <LandingFooter />
      <CookieBanner />
      <AnalyticsTracker />
    </div>
  );
}
