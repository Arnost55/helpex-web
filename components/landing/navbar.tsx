"use client";

import Image from "next/image";
import Link from "@/components/site-link";
import { Menu, X } from "lucide-react";
import { assetPath } from "@/lib/asset-path";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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

  return (
    <header className="sticky top-0 z-40 border-b border-hx-border bg-hx-bg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label="HelpeX home"
            className="inline-flex min-h-11 items-center rounded-lg py-1 transition-opacity duration-150 ease-out hover:opacity-90"
          >
            <Image
              src={assetPath("/brand/helpex-logo.svg")}
              alt="HelpeX"
              width={1616}
              height={340}
              unoptimized
              className="h-7 w-auto shrink-0 sm:h-8"
            />
          </Link>
          <span className="hidden rounded-[6px] border border-hx-border bg-hx-surface px-2 py-0.5 font-mono text-xs text-hx-muted sm:inline-flex">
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
                  "inline-flex h-11 items-center rounded-lg border px-3 text-sm font-medium transition-colors duration-150 ease-out",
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
            className="hidden h-11 items-center justify-center rounded-[10px] bg-hx-amber px-4 text-sm font-medium text-hx-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] transition-[background-color,scale] duration-150 ease-out hover:bg-hx-amber-hover active:scale-[0.97] sm:inline-flex"
          >
            Alpha build guide
          </Link>

          <button
            ref={toggleRef}
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-landing-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-hx-border bg-hx-surface text-hx-ink transition-colors duration-150 ease-out hover:border-hx-border-hover lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-landing-nav"
        className={[
          "max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-hx-bg px-5 py-4 lg:hidden",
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
                  "flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium transition-colors duration-150 ease-out",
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
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-[10px] bg-hx-amber px-4 text-sm font-medium text-hx-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] transition-[background-color,scale] duration-150 ease-out hover:bg-hx-amber-hover active:scale-[0.97]"
          >
            Alpha build guide
          </Link>
        </nav>
      </div>
    </header>
  );
}
