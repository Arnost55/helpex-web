import Link from "@/components/site-link";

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
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pb-7 text-[13px] text-hx-muted"
        >
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center px-2 transition-colors duration-150 hover:text-hx-ink"
            >
              {item.label}
            </Link>
          ))}
          <a
            href="mailto:spolupraca.arnost@helpex.dev"
            className="inline-flex min-h-11 items-center px-2 transition-colors duration-150 hover:text-hx-ink"
          >
            spolupraca.arnost@helpex.dev
          </a>
        </nav>

        <div className="border-t border-hx-border/70 pt-7 text-center">
          <p className="font-mono text-xs leading-relaxed text-hx-muted">
            Source-available under the HelpeX Community License · Rust &amp; Slint ·{" "}
            <a
              href="https://github.com/helpex-dev/helpex"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-hx-ink underline decoration-hx-border-hover underline-offset-4 transition-colors duration-150 hover:text-hx-amber hover:decoration-hx-amber"
            >
              github.com/helpex-dev/helpex
            </a>
          </p>
          <p className="mt-2 text-[13px] text-hx-muted">
            Local-first by default. Cloud providers are opt-in.
          </p>
          <p className="mt-4 font-mono text-[11px] text-hx-muted">
            © 2026 HelpeX
          </p>
        </div>
      </div>
    </footer>
  );
}
