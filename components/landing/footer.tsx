import Link from "next/link";

const FOOTER_LINKS = [
  { label: "Product", href: "/product/" },
  { label: "Architecture", href: "/architecture/" },
  { label: "Security", href: "/security/" },
  { label: "Docs", href: "/developers/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-[#2A2A27] bg-[#111110]">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 pb-7 text-[13px] text-[#9A9993]"
        >
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D97706]"
            >
              {item.label}
            </Link>
          ))}
          <a
            href="mailto:spolupraca.arnost@helpex.dev"
            className="transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D97706]"
          >
            spolupraca.arnost@helpex.dev
          </a>
        </nav>

        <div className="border-t border-[#2A2A27]/70 pt-7 text-center">
          <p className="font-mono text-[12px] leading-relaxed text-[#9A9993]">
            100% Open Source · Runs Local · Rust &amp; Slint ·{" "}
            <a
              href="https://github.com/helpex-dev/helpex"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F4F3EF] underline decoration-[#44443F] underline-offset-4 transition-colors duration-150 hover:text-[#D97706] hover:decoration-[#D97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              github.com/helpex-dev/helpex
            </a>
          </p>
          <p className="mt-2 text-[13px] text-[#9A9993]">
            Your home data stays inside your four walls.
          </p>
        </div>
      </div>
    </footer>
  );
}
