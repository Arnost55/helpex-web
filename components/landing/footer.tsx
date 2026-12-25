import Image from "next/image";
import Link from "@/components/site-link";
import { assetPath } from "@/lib/asset-path";

const PLATFORM_LINKS = [
  { label: "Product", href: "/product/" },
  { label: "Architecture", href: "/architecture/" },
  { label: "Security", href: "/security/" },
  { label: "Pricing", href: "/pricing/" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-hx-border bg-hx-bg">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8">
        <div className="grid gap-10 pb-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-12">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label="HelpeX home"
              className="inline-flex h-9 w-fit items-center rounded-lg py-1 transition-opacity duration-150 ease-out hover:opacity-90"
            >
              <Image
                src={assetPath("/brand/helpex-logo.svg")}
                alt="HelpeX"
                width={1616}
                height={340}
                unoptimized
                className="hx-logo-adapt h-6 w-auto"
              />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-hx-ink-secondary">
              All in one control for everything. An early-stage startup building
              a home AI agent with a separate Guard permission gate. Not all code
              is public.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 font-mono text-xs text-hx-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-hx-amber" aria-hidden="true" />
              Early-stage startup · Source build only
            </p>
          </div>

          <nav aria-label="Platform links">
            <h2 className="font-mono text-xs font-medium text-hx-muted">Platform</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Build links">
            <h2 className="font-mono text-xs font-medium text-hx-muted">Build</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/developers/"
                  className="text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink"
                >
                  Developers
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/helpex-dev/helpex"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink"
                >
                  Source repository
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Project links">
            <h2 className="font-mono text-xs font-medium text-hx-muted">Project</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about/"
                  className="text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/team/"
                  className="text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink"
                >
                  Team
                </Link>
              </li>
              <li>
                <Link
                  href="/contact/"
                  className="text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink"
                >
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href="mailto:spolupraca.arnost@helpex.dev"
                  className="break-all text-hx-ink-secondary transition-colors duration-150 ease-out hover:text-hx-ink"
                >
                  spolupraca.arnost@helpex.dev
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-hx-border pt-6 font-mono text-xs text-hx-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Early-stage startup · Partial source-available · Not all code is public</p>
          <p className="tabular-nums">© 2026 HelpeX</p>
        </div>
      </div>
    </footer>
  );
}
