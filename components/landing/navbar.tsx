"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface NavItem {
  label: string;
  href: string;
  anchor?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Features", href: "#features", anchor: true },
  { label: "How It Helps", href: "#how-it-helps", anchor: true },
  { label: "Security Gate", href: "#security-gate", anchor: true },
  { label: "Hardware", href: "#hardware", anchor: true },
  { label: "Docs", href: "/developers/" },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isDocsActive =
    pathname === "/developers/" || pathname === "/developers";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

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
      ? "bg-[#111110]/90 border-b border-[#2A2A27] backdrop-blur-md"
      : "bg-[#111110]/60 border-b border-transparent",
  ].join(" ");

  return (
    <header className={headerClasses}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-[8px] py-1 text-[#F4F3EF] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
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
                stroke="#F4F3EF"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M7.75 11.7 12 8.2l4.25 3.5"
                stroke="#F4F3EF"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.5 11.5v4.25h5V11.5"
                stroke="#F4F3EF"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="13.5" r="1.2" fill="#D97706" />
            </svg>
            <span className="font-display text-[15px] font-semibold tracking-tight text-[#F4F3EF]">
              helpex.dev
            </span>
          </Link>
          <span className="hidden rounded-full border border-[#2A2A27] bg-[#181816] px-2 py-0.5 font-mono text-[10px] tracking-wide text-[#9A9993] sm:inline-flex">
            v0.4-alpha
          </span>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => {
            const resolvedHref = item.anchor && !isHome ? `/${item.href}` : item.href;
            const isActive = item.href === "/developers/" && isDocsActive;
            const linkClass = [
              "relative py-1 text-[13px] font-medium transition-colors duration-150 hover:text-[#F4F3EF] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:bg-[#D97706] after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D97706]",
              isActive
                ? "text-[#F4F3EF] after:scale-x-100"
                : "text-[#9A9993] after:scale-x-0",
            ].join(" ");

            if (resolvedHref.startsWith("/")) {
              return (
                <Link
                  key={item.href}
                  href={resolvedHref}
                  aria-current={isActive ? "page" : undefined}
                  className={linkClass}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <a key={item.href} href={resolvedHref} className={linkClass}>
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[#2A2A27] bg-[#181816] px-2.5 py-1 font-mono text-[11px] text-[#9A9993] lg:inline-flex">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
              aria-hidden="true"
            />
            <span>Local Core Ready</span>
          </div>

          <Link
            href="/product/#downloads"
            className="hidden h-9 items-center justify-center rounded-[10px] bg-[#D97706] px-3.5 text-[13px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] sm:inline-flex"
          >
            Download App
          </Link>

          <button
            ref={toggleRef}
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-landing-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#2A2A27] bg-[#181816] text-[#F4F3EF] transition-colors duration-150 hover:border-[#44443F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-landing-nav"
          className="border-t border-[#2A2A27] bg-[#111110] px-5 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const resolvedHref = item.anchor && !isHome ? `/${item.href}` : item.href;
              const isActive = item.href === "/developers/" && isDocsActive;
              const linkClass = [
                "rounded-[8px] px-3 py-2.5 text-[14px] font-medium transition-colors duration-150 hover:bg-[#181816] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]",
                isActive ? "bg-[#181816] text-[#F4F3EF]" : "text-[#F4F3EF]",
              ].join(" ");

              if (resolvedHref.startsWith("/")) {
                return (
                  <Link
                    key={item.href}
                    href={resolvedHref}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <a
                  key={item.href}
                  href={resolvedHref}
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#2A2A27] pt-4">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#9A9993]">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
                aria-hidden="true"
              />
              <span>Local Core Ready</span>
            </div>
            <Link
              href="/product/#downloads"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-9 items-center justify-center rounded-[10px] bg-[#D97706] px-3.5 text-[13px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              Download App
            </Link>
          </div>
        </div>
      )}

      <div
        ref={progressRef}
        aria-hidden="true"
        className="hx-scroll-progress pointer-events-none h-px w-full origin-left bg-[#D97706]/80"
      />
    </header>
  );
}
