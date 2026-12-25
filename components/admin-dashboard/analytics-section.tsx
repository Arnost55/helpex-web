"use client";

import type { AnalyticsData } from "@/lib/analytics-store";
import {
  Panel,
  SectionHeader,
  SparkBars,
  formatNumber,
} from "@/components/admin-dashboard/ui";

export function AnalyticsSection({ data }: { data: AnalyticsData }) {
  const { pageViews, downloads, waitlistConversion, qrScans } = data;
  const maxOsCount = Math.max(1, ...downloads.byOs.map((item) => item.count));

  return (
    <div>
      <SectionHeader
        eyebrow="05 / Analytics"
        title="Site metrics"
        description="Real server-side counters from anonymous site events. Client tracking only runs after cookie consent; no third-party scripts or identifiers."
      />

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Panel className="flex flex-col p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[10px] text-white/40 uppercase tracking-[0.08em]">
              Page views
            </p>
            <span className="font-mono text-[10px] text-white/35">
              {pageViews.change}
            </span>
          </div>
          <p className="mt-2 font-display text-[28px] leading-none font-medium tracking-[-0.03em] text-white tabular-nums">
            {formatNumber(pageViews.total)}
          </p>
          <p className="mt-2 text-[11px] text-white/35">
            Public pages · last 14 days trend
          </p>
          <div className="mt-auto pt-4">
            <SparkBars
              values={pageViews.series}
              label={`Daily page views over the last 14 days, total ${formatNumber(pageViews.total)}.`}
            />
          </div>
        </Panel>

        <Panel className="flex flex-col p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[10px] text-white/40 uppercase tracking-[0.08em]">
              Download clicks
            </p>
            <span className="font-mono text-[10px] text-white/35">by OS</span>
          </div>
          <p className="mt-2 font-display text-[28px] leading-none font-medium tracking-[-0.03em] text-white tabular-nums">
            {formatNumber(downloads.total)}
          </p>

          <ul className="mt-3 space-y-2">
            {downloads.byOs.map((item) => {
              const pct = Math.round((item.count / maxOsCount) * 100);
              return (
                <li key={item.os}>
                  <div className="flex items-baseline justify-between gap-2 text-[11px]">
                    <span className="text-white/60">{item.os}</span>
                    <span className="font-mono text-white/40 tabular-nums">
                      {formatNumber(item.count)}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-1 h-1 overflow-hidden bg-white/10"
                  >
                    <div
                      className="h-full bg-white/70"
                      style={{
                        width:
                          item.count === 0
                            ? "0%"
                            : `${Math.max(2, pct)}%`,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto pt-4">
            <SparkBars
              values={downloads.series}
              label={`Daily download clicks over the last 14 days, total ${formatNumber(downloads.total)}.`}
            />
          </div>
        </Panel>

        <Panel className="flex flex-col p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[10px] text-white/40 uppercase tracking-[0.08em]">
              Waitlist conversion
            </p>
            <span className="font-mono text-[10px] text-white/35">14d</span>
          </div>
          <p className="mt-2 font-display text-[28px] leading-none font-medium tracking-[-0.03em] text-white tabular-nums">
            {(waitlistConversion.rate * 100).toFixed(1)}%
          </p>
          <p className="mt-2 text-[11px] text-white/35">
            {formatNumber(waitlistConversion.signups)} signups /{" "}
            {formatNumber(waitlistConversion.visits)} page views
          </p>
          <div className="mt-auto pt-4">
            <SparkBars
              values={waitlistConversion.series}
              label={`Daily waitlist conversion rate over the last 14 days, currently ${(waitlistConversion.rate * 100).toFixed(1)} percent.`}
            />
          </div>
        </Panel>

        <Panel className="flex flex-col p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[10px] text-white/40 uppercase tracking-[0.08em]">
              vCard QR scans
            </p>
            <span className="font-mono text-[10px] text-white/35">
              {qrScans.change}
            </span>
          </div>
          <p className="mt-2 font-display text-[28px] leading-none font-medium tracking-[-0.03em] text-white tabular-nums">
            {formatNumber(qrScans.total)}
          </p>
          <p className="mt-2 text-[11px] text-white/35">
            /vcard QR requests · last 14 days trend
          </p>
          <div className="mt-auto pt-4">
            <SparkBars
              values={qrScans.series}
              label={`Daily vCard QR scans over the last 14 days, total ${formatNumber(qrScans.total)}.`}
            />
          </div>
        </Panel>
      </div>

      <p className="mt-3 font-mono text-[10px] text-white/30 uppercase tracking-[0.06em]">
        Server-side counters · anonymous aggregate · consent-gated client events
      </p>
    </div>
  );
}
