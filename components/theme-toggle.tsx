"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

interface ViewTransitionCapableDocument {
  startViewTransition?: (callback: () => void) => ViewTransition;
}

const STORAGE_KEY = "hx-theme";
const RIPPLE_DURATION_MS = 700;

function readStoredTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const transitioning = useRef(false);

  useEffect(() => {
    const initial = readStoredTheme();
    setTheme(initial);
    applyTheme(initial);
  }, []);

  function commitTheme(next: Theme) {
    applyTheme(next);
    setTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures (e.g. private browsing restrictions).
    }
  }

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const doc = document as unknown as ViewTransitionCapableDocument;
    const startViewTransition = doc.startViewTransition;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!startViewTransition || prefersReducedMotion || transitioning.current) {
      commitTheme(next);
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const originX = next === "light" ? 0 : width;
    const originY = next === "light" ? 0 : height;
    const endRadius = Math.hypot(width, height);

    transitioning.current = true;
    let transition: ViewTransition;
    try {
      transition = startViewTransition.call(doc, () => {
        document.documentElement.classList.add("hx-theme-swap");
        commitTheme(next);
      });
    } catch {
      transitioning.current = false;
      commitTheme(next);
      return;
    }
    // `finished` rejects when the transition is skipped or interrupted; catch
    // it so there is no unhandled promise rejection, then always reset state.
    transition.finished
      .catch(() => {})
      .finally(() => {
        transitioning.current = false;
        document.documentElement.classList.remove("hx-theme-swap");
      });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${originX}px ${originY}px)`,
              `circle(${endRadius}px at ${originX}px ${originY}px)`,
            ],
          },
          {
            duration: RIPPLE_DURATION_MS,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
            pseudoElement: "::view-transition-new(root)",
          } as KeyframeAnimationOptions & { pseudoElement: string },
        );
      })
      .catch(() => {
        // If the transition was skipped, the theme change already applied.
      });
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hx-border bg-hx-surface text-hx-ink-secondary transition-[color,background-color,border-color,transform] duration-200 hover:border-hx-border-hover hover:text-hx-ink active:scale-95"
    >
      {isDark ? (
        <Sun className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      )}
    </button>
  );
}
