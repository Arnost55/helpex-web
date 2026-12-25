"use client";

import { useEffect, useState } from "react";

export interface DocNavItem {
  href: string;
  label: string;
}

export function DocNav({
  items,
  label = "On this page",
}: {
  items: readonly DocNavItem[];
  label?: string;
}) {
  const [active, setActive] = useState(items[0]?.href.slice(1) ?? "");

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.href.slice(1)))
      .filter((section): section is HTMLElement => section !== null);

    if (!sections.length || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible[0]) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -62% 0px", threshold: [0, 0.1] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  return (
    <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <nav aria-label={label}>
        <p className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-hx-muted lg:block">
          {label}
        </p>
        <ul className="flex gap-x-5 overflow-x-auto border-b border-hx-border pb-2 text-sm lg:mt-4 lg:block lg:space-y-0.5 lg:overflow-visible lg:border-b-0 lg:border-l lg:border-hx-border lg:pb-0">
          {items.map((item) => {
            const id = item.href.slice(1);
            const isActive = active === id;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setActive(id)}
                  aria-current={isActive ? "location" : undefined}
                  className={[
                    "flex min-h-10 items-center whitespace-nowrap border-b-2 px-0 text-[13px] transition-colors duration-150 ease-out lg:-ml-px lg:border-b-0 lg:border-l-2 lg:pl-4",
                    isActive
                      ? "border-hx-amber font-medium text-hx-ink"
                      : "border-transparent text-hx-muted hover:text-hx-ink-secondary lg:hover:border-hx-border-strong",
                  ].join(" ")}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
