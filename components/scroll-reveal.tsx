"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  threshold?: number;
}

function resolveDelayStep(delay: number): string | undefined {
  if (delay <= 0) {
    return undefined;
  }
  if (delay <= 5) {
    return String(Math.round(delay));
  }
  const step = Math.min(5, Math.max(1, Math.round(delay / 75)));
  return String(step);
}

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  threshold = 0.12,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    if (
      typeof IntersectionObserver === "undefined" ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold]);

  const delayStep = resolveDelayStep(delay);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      data-delay={delayStep}
      className={className ? `hx-reveal ${className}` : "hx-reveal"}
    >
      {children}
    </div>
  );
}
