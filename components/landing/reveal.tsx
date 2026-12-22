"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealDelay = 0 | 1 | 2 | 3 | 4;

interface RevealProps {
  children: ReactNode;
  delay?: RevealDelay;
  immediate?: boolean;
  className?: string;
}

const DELAY_CLASS: Record<RevealDelay, string> = {
  0: "",
  1: "hx-delay-1",
  2: "hx-delay-2",
  3: "hx-delay-3",
  4: "hx-delay-4",
};

export function Reveal({
  children,
  delay = 0,
  immediate = false,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) return;

    const node = ref.current;
    if (!node) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  const classes = ["hx-reveal", DELAY_CLASS[delay], className]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={ref} data-visible={visible ? "true" : "false"} className={classes}>
      {children}
    </div>
  );
}
