"use client";

import Link from "@/components/site-link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { label: "Product", href: "/product/" },
  { label: "Architecture", href: "/architecture/" },
  { label: "Security", href: "/security/" },
  { label: "Developers", href: "/developers/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

function isActivePath(pathname: string, href: string) {
  const current = pathname.replace(/\/+$/, "") || "/";
  const target = href.replace(/\/+$/, "") || "/";
  return current === target;
}

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 12);

      const el = progressRef.current;
      if (el) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          el.style.transform = "scaleX(0)";
        } else {
          const doc = document.documentElement;
          const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
          const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
          el.style.transform = `scaleX(${ratio})`;
        }
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const headerClasses = [
    "sticky top-0 z-40 transition-colors duration-200",
    scrolled
      ? "border-b border-hx-border bg-hx-bg/90 backdrop-blur-md"
      : "border-b border-transparent bg-hx-bg/60",
  ].join(" ");

  return (
    <header className={headerClasses}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg py-1 text-hx-ink transition-opacity duration-150 hover:opacity-90"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M12 2.75 4.25 6.4v5.15c0 4.63 3.25 8.58 7.75 9.7 4.5-1.12 7.75-5.07 7.75-9.7V6.4L12 2.75Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M7.75 11.7 12 8.2l4.25 3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.5 11.5v4.25h5V11.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="13.5" r="1.2" fill="#D97706" />
            </svg>
            <span className="font-display text-[15px] font-semibold tracking-tight text-hx-ink">
              HelpeX
            </span>
          </Link>
          <span className="hidden rounded-full border border-hx-border bg-hx-surface px-2 py-0.5 font-mono text-[11px] tracking-wide text-hx-muted sm:inline-flex">
            v0.4-alpha
          </span>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "inline-flex h-11 items-center rounded-lg border px-3 text-sm font-medium transition-colors duration-150",
                  active
                    ? "border-hx-border bg-hx-surface-hover text-hx-ink"
                    : "border-transparent text-hx-muted hover:bg-hx-surface hover:text-hx-ink",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/product/#downloads"
            className="hidden h-11 items-center justify-center rounded-[10px] bg-hx-amber px-4 text-sm font-medium text-hx-bg transition-colors duration-150 hover:bg-hx-amber-hover sm:inline-flex"
          >
            View alpha builds
          </Link>

          <button
            ref={toggleRef}
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-landing-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-hx-border bg-hx-surface text-hx-ink transition-colors duration-150 hover:border-hx-border-hover lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-landing-nav"
        className={[
          "border-t border-hx-border bg-hx-bg px-5 py-4 lg:hidden",
          menuOpen ? "block" : "hidden",
        ].join(" ")}
      >
        <nav aria-label="Mobile navigation" className="mx-auto flex max-w-6xl flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={[
                  "flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium transition-colors duration-150",
                  active
                    ? "border-hx-border bg-hx-surface-hover text-hx-ink"
                    : "border-transparent text-hx-ink hover:bg-hx-surface",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/product/#downloads"
            onClick={() => setMenuOpen(false)}
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-[10px] bg-hx-amber px-4 text-sm font-medium text-hx-bg transition-colors duration-150 hover:bg-hx-amber-hover"
          >
            View alpha builds
          </Link>
        </nav>
      </div>

      <div
        ref={progressRef}
        aria-hidden="true"
        className="hx-scroll-progress pointer-events-none h-px w-full origin-left bg-hx-amber/80"
      />
    </header>
  );
}
