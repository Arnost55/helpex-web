"use client";

import { useEffect, useState } from "react";
import {
  COOKIE_CONSENT_COOKIE_NAME,
  COOKIE_CONSENT_EVENT,
  COOKIE_CONSENT_MAX_AGE_SECONDS,
  COOKIE_CONSENT_STORAGE_KEY,
} from "@/lib/consent";

function hasStoredChoice(): boolean {
  try {
    const stored = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (stored === "accepted" || stored === "declined") {
      return true;
    }
  } catch {
    // Storage blocked; fall through to cookie.
  }

  const cookies = document.cookie ? document.cookie.split(";") : [];
  return cookies.some((part) => {
    const trimmed = part.trim();
    return (
      trimmed === `${COOKIE_CONSENT_COOKIE_NAME}=accepted` ||
      trimmed === `${COOKIE_CONSENT_COOKIE_NAME}=declined`
    );
  });
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!hasStoredChoice());
  }, []);

  function handleChoice(choice: "accepted" | "declined") {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice);
    } catch {
      // Storage may be blocked in strict privacy contexts; the cookie still records the choice.
    }
    try {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${COOKIE_CONSENT_COOKIE_NAME}=${choice}; Max-Age=${COOKIE_CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
    } catch {
      // Ignore cookie write failures; dismiss for this view.
    }
    window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <section
      role="region"
      aria-label="Cookies and analytics"
      className="hx-panel hx-enter-soft fixed bottom-5 left-5 right-5 z-40 rounded-2xl p-4 sm:left-auto sm:max-w-sm"
    >
      <h2 className="font-display text-sm font-medium text-hx-ink">
        Cookies &amp; analytics
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-hx-ink-secondary">
        Essential preferences like your theme stay local. With your consent, we
        send anonymous page-view and download-click counts — no identifiers, no ad
        cookies, no profiles. vCard QR requests are counted in aggregate on the
        server. Analytics only starts after you accept.
      </p>
      <div className="mt-3.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleChoice("accepted")}
          className="hx-btn-primary !min-h-9 !px-4 !text-xs"
        >
          Accept analytics
        </button>
        <button
          type="button"
          onClick={() => handleChoice("declined")}
          className="hx-btn-secondary !min-h-9 !px-4 !text-xs"
        >
          Decline
        </button>
      </div>
    </section>
  );
}
