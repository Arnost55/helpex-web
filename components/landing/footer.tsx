import Image from "next/image";
import Link from "@/components/site-link";
import { assetPath } from "@/lib/asset-path";

const FOOTER_LINKS = [
  { label: "Product", href: "/product/" },
  { label: "Architecture", href: "/architecture/" },
  { label: "Security", href: "/security/" },
  { label: "Developers", href: "/developers/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-hx-border bg-hx-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-4 pb-7 md:flex-row md:items-center md:justify-between">
          <Link
            href="/"
            aria-label="HelpeX home"
            className="inline-flex min-h-11 w-fit items-center rounded-lg py-1 transition-opacity duration-150 ease-out hover:opacity-90"
          >
            <Image
              src={assetPath("/brand/helpex-logo.svg")}
              alt="HelpeX"
              width={1616}
              height={340}
              unoptimized
              className="h-6 w-auto"
            />
          </Link>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-hx-muted"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center px-2 transition-colors duration-150 ease-out hover:text-hx-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-hx-border/70 pt-7">
          <p className="font-mono text-xs leading-relaxed text-hx-muted">
            Source-available under the HelpeX Community License · Rust &amp;
            Slint ·{" "}
            <a
              href="https://github.com/helpex-dev/helpex"
              target="_blank"
              rel="noopener noreferrer"
              className="text-hx-ink underline decoration-hx-border-hover underline-offset-4 transition-colors duration-150 ease-out hover:text-hx-amber hover:decoration-hx-amber"
            >
              github.com/helpex-dev/helpex
            </a>
          </p>
          <p className="mt-2 text-sm text-hx-muted">
            Contact:{" "}
            <a
              href="mailto:spolupraca.arnost@helpex.dev"
              className="text-hx-ink underline decoration-hx-border-hover underline-offset-4 transition-colors duration-150 ease-out hover:text-hx-amber hover:decoration-hx-amber"
            >
              spolupraca.arnost@helpex.dev
            </a>
          </p>
          <p className="mt-4 font-mono text-xs text-hx-muted">
            © 2026 HelpeX
          </p>
        </div>
      </div>
    </footer>
  );
}
