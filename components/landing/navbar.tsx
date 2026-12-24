"use client";

import Image from "next/image";
import Link from "@/components/site-link";
import { Menu, X } from "lucide-react";
import { AuthNoticeModal } from "@/components/auth-notice-modal";
import { ThemeToggle } from "@/components/theme-toggle";
import { assetPath } from "@/lib/asset-path";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { label: "Product", href: "/product/" },
  { label: "Architecture", href: "/architecture/" },
  { label: "Security", href: "/security/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Developers", href: "/developers/" },
  { label: "About", href: "/about/" },
  { label: "Team", href: "/team/" },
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
  const [authModal, setAuthModal] = useState<"login" | "register" | null>(null);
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

  function openAuthModal(action: "login" | "register") {
    setMenuOpen(false);
    setAuthModal(action);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hx-border bg-hx-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex min-w-0 shrink-0 items-center gap-3">
            <Link
              href="/"
              aria-label="HelpeX home"
              className="inline-flex h-9 items-center rounded-lg py-1 transition-opacity duration-150 ease-out hover:opacity-90"
            >
              <Image
                src={assetPath("/brand/helpex-logo.svg")}
                alt="HelpeX"
                width={1616}
                height={340}
                unoptimized
                className="hx-logo-adapt h-7 w-auto shrink-0 sm:h-7"
              />
            </Link>
            <span className="hidden items-center gap-2 font-mono text-[11px] tracking-tight text-hx-muted xl:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-hx-amber" aria-hidden="true" />
              v0.4-alpha
            </span>
          </div>

          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "inline-flex h-8 items-center whitespace-nowrap rounded-full px-2.5 text-[13px] transition-colors duration-150 ease-out",
                    active
                      ? "bg-hx-surface-subtle/80 font-medium text-hx-ink"
                      : "font-normal text-hx-ink-secondary hover:bg-hx-surface-subtle/60 hover:text-hx-ink",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="hidden h-9 items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-medium text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink sm:inline-flex"
            >
              Log in
            </button>

            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="hx-btn-primary hidden !min-h-9 !px-4 !text-[13px] sm:inline-flex"
            >
              Register
            </button>

            <button
              ref={toggleRef}
              type="button"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-landing-nav"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hx-border bg-hx-surface text-hx-ink transition-colors duration-150 ease-out hover:border-hx-border-hover lg:hidden"
            >
              {menuOpen ? (
                <X className="h-4.5 w-4.5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="h-4.5 w-4.5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div
          id="mobile-landing-nav"
          className={[
            "max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-hx-border bg-hx-bg px-5 py-4 lg:hidden",
            menuOpen ? "block" : "hidden",
          ].join(" ")}
        >
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={[
                    "flex min-h-10 items-center rounded-xl px-3.5 text-sm transition-colors duration-150 ease-out",
                    active
                      ? "bg-hx-surface-subtle/80 font-medium text-hx-ink"
                      : "font-normal text-hx-ink-secondary hover:bg-hx-surface-subtle/60 hover:text-hx-ink",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 flex flex-col gap-2 border-t border-hx-border pt-3">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="hx-btn-secondary !min-h-10 !px-4 !text-sm"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="hx-btn-primary !min-h-10 !px-4 !text-sm"
              >
                Register
              </button>
            </div>
          </nav>
        </div>
      </header>

      <AuthNoticeModal
        open={authModal !== null}
        action={authModal ?? "login"}
        onClose={() => setAuthModal(null)}
      />
    </>
  );
}
