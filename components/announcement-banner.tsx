"use client";

import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { assetPath } from "@/lib/asset-path";

interface AnnouncementBannerData {
  active: boolean;
  message: string;
  ctaLabel: string;
  ctaHref: string;
}

/**
 * Renders the site-wide announcement banner set by the admin site controls
 * (site_settings.site_banner via /api/site/banner). Renders nothing when the
 * banner is inactive or the API is unavailable, so it can never break a page.
 */
export function AnnouncementBanner() {
  const [banner, setBanner] = useState<AnnouncementBannerData | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadBanner() {
      try {
        const response = await fetch(assetPath("/api/site/banner/"), {
          headers: { Accept: "application/json" },
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as { banner: AnnouncementBannerData };
        if (!cancelled) {
          setBanner(data.banner);
        }
      } catch {
        // The announcement banner must never break the page.
      }
    }
    void loadBanner();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!banner || !banner.active || !banner.message.trim()) {
    return null;
  }

  const showCta = Boolean(banner.ctaLabel.trim() && banner.ctaHref.trim());

  return (
    <div
      role="region"
      aria-label="Announcement"
      className="border-b border-hx-border bg-hx-amber/10 px-4 py-2.5 sm:px-6"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-center">
        <span
          className="inline-flex items-center gap-2 text-sm text-hx-ink"
          aria-hidden="true"
        >
          <Megaphone className="h-4 w-4 text-hx-amber" strokeWidth={1.6} />
        </span>
        <p className="text-sm text-hx-ink">{banner.message}</p>
        {showCta && (
          <a
            href={banner.ctaHref}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-hx-amber/30 bg-hx-amber/10 px-2.5 text-xs font-medium text-hx-amber transition-colors duration-150 ease-out hover:border-hx-amber/50 hover:bg-hx-amber/20"
          >
            {banner.ctaLabel}
          </a>
        )}
      </div>
    </div>
  );
}