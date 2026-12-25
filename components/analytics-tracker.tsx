"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { assetPath } from "@/lib/asset-path";
import {
  COOKIE_CONSENT_COOKIE_NAME,
  COOKIE_CONSENT_EVENT,
  COOKIE_CONSENT_STORAGE_KEY,
} from "@/lib/consent";

function readConsent(): boolean {
  try {
    if (window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) === "accepted") {
      return true;
    }
  } catch {
    // Storage may be blocked; fall through to the cookie check.
  }

  const cookies = document.cookie ? document.cookie.split(";") : [];
  return cookies.some(
    (part) => part.trim() === `${COOKIE_CONSENT_COOKIE_NAME}=accepted`,
  );
}

function sendEvent(payload: { type: "page_view" | "download_click"; path: string }) {
  try {
    void fetch(assetPath("/api/analytics/event/"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "same-origin",
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never break the page.
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) {
      return;
    }

    const trackPageView = () => {
      if (!readConsent()) {
        return;
      }
      if (lastTrackedPath.current === pathname) {
        return;
      }
      lastTrackedPath.current = pathname;
      sendEvent({ type: "page_view", path: pathname });
    };

    trackPageView();
    window.addEventListener(COOKIE_CONSENT_EVENT, trackPageView);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, trackPageView);
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!readConsent()) {
        return;
      }
      if (!(event.target instanceof Element)) {
        return;
      }
      const anchor = event.target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }
      const href = anchor.getAttribute("href");
      if (!href) {
        return;
      }

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }

      const isDownload =
        anchor.hasAttribute("data-hx-download") ||
        anchor.hasAttribute("download") ||
        url.hostname.startsWith("downloads.") ||
        /\/(downloads?|releases?)\//i.test(url.pathname);
      if (!isDownload) {
        return;
      }

      const path =
        pathname && !pathname.startsWith("/admin") ? pathname : "/";
      sendEvent({ type: "download_click", path });
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [pathname]);

  return null;
}
