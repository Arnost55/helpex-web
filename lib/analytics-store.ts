import { getSiteDb } from "@/lib/waitlist-store";

export type SiteEventType = "page_view" | "download_click" | "qr_scan";

export interface OsDownloadMetric {
  os: string;
  count: number;
}

export interface AnalyticsData {
  pageViews: {
    total: number;
    change: string;
    series: number[];
  };
  downloads: {
    total: number;
    byOs: OsDownloadMetric[];
    series: number[];
  };
  waitlistConversion: {
    rate: number;
    signups: number;
    visits: number;
    series: number[];
  };
  qrScans: {
    total: number;
    change: string;
    series: number[];
  };
}

const SERIES_DAYS = 14;
const MAX_SITE_EVENT_AGE_DAYS = 90;
const MAX_SITE_EVENT_ROWS = 100_000;

function buildDays(): string[] {
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days: string[] = [];
  for (let offset = SERIES_DAYS - 1; offset >= 0; offset -= 1) {
    days.push(new Date(todayUtc - offset * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
  }
  return days;
}

function formatChange(current: number, prior: number): string {
  if (prior === 0) {
    return current === 0 ? "0.0% vs prior 14 days" : "new vs prior 14 days";
  }
  const pct = ((current - prior) / prior) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}% vs prior 14 days`;
}

export const EMPTY_ANALYTICS: AnalyticsData = {
  pageViews: { total: 0, change: "0.0% vs prior 14 days", series: Array(SERIES_DAYS).fill(0) },
  downloads: {
    total: 0,
    byOs: [
      { os: "Windows", count: 0 },
      { os: "macOS", count: 0 },
      { os: "Linux", count: 0 },
    ],
    series: Array(SERIES_DAYS).fill(0),
  },
  waitlistConversion: {
    rate: 0,
    signups: 0,
    visits: 0,
    series: Array(SERIES_DAYS).fill(0),
  },
  qrScans: { total: 0, change: "0.0% vs prior 14 days", series: Array(SERIES_DAYS).fill(0) },
};

export function recordSiteEvent(
  type: SiteEventType,
  path = "",
  os = "",
): void {
  const db = getSiteDb();
  const now = new Date();
  const statement = db.prepare(
    "INSERT INTO site_events (at, type, path, os) VALUES (?, ?, ?, ?)",
  );
  statement.run(
    now.toISOString(),
    type,
    path.slice(0, 200),
    os.slice(0, 40),
  );

  // Keep the analytics table bounded: drop events past the retention window,
  // then cap total rows to the newest MAX_SITE_EVENT_ROWS.
  const cutoff = new Date(
    now.getTime() - MAX_SITE_EVENT_AGE_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  db.prepare("DELETE FROM site_events WHERE at < ?").run(cutoff);
  db.prepare(
    `DELETE FROM site_events
     WHERE id NOT IN (
       SELECT id FROM site_events ORDER BY id DESC LIMIT ?
     )`,
  ).run(MAX_SITE_EVENT_ROWS);
}

function getEventSeries(
  type: SiteEventType,
  days: string[],
  windowStart: string,
  previousStart: string,
): { total: number; last14: number; prior14: number; series: number[] } {
  const db = getSiteDb();

  const totalRow = db
    .prepare("SELECT COUNT(*) AS count FROM site_events WHERE type = ?")
    .get(type) as unknown as { count: number | bigint };
  const lastRow = db
    .prepare("SELECT COUNT(*) AS count FROM site_events WHERE type = ? AND at >= ?")
    .get(type, windowStart) as unknown as { count: number | bigint };
  const priorRow = db
    .prepare(
      "SELECT COUNT(*) AS count FROM site_events WHERE type = ? AND at >= ? AND at < ?",
    )
    .get(type, previousStart, windowStart) as unknown as { count: number | bigint };

  const perDayRows = db
    .prepare(
      "SELECT substr(at, 1, 10) AS day, COUNT(*) AS count FROM site_events WHERE type = ? AND at >= ? GROUP BY day",
    )
    .all(type, windowStart) as unknown as Array<{ day: string; count: number | bigint }>;
  const counts = new Map(perDayRows.map((row) => [row.day, Number(row.count)]));
  const series = days.map((day) => counts.get(day) ?? 0);

  return {
    total: Number(totalRow.count),
    last14: Number(lastRow.count),
    prior14: Number(priorRow.count),
    series,
  };
}

export function getSiteAnalytics(): AnalyticsData {
  const db = getSiteDb();
  const days = buildDays();
  const windowStart = new Date(`${days[0]}T00:00:00.000Z`).toISOString();
  const previousStart = new Date(
    new Date(`${days[0]}T00:00:00.000Z`).getTime() - SERIES_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  const pageViews = getEventSeries("page_view", days, windowStart, previousStart);
  const downloads = getEventSeries("download_click", days, windowStart, previousStart);
  const qrScans = getEventSeries("qr_scan", days, windowStart, previousStart);

  const osRows = db
    .prepare(
      "SELECT os, COUNT(*) AS count FROM site_events WHERE type = 'download_click' GROUP BY os",
    )
    .all() as unknown as Array<{ os: string; count: number | bigint }>;
  const osCounts: Record<string, number> = {
    windows: 0,
    macos: 0,
    linux: 0,
    other: 0,
  };
  for (const row of osRows) {
    const key =
      row.os && Object.prototype.hasOwnProperty.call(osCounts, row.os)
        ? row.os
        : "other";
    osCounts[key] += Number(row.count);
  }
  const byOs: OsDownloadMetric[] = [
    { os: "Windows", count: osCounts.windows },
    { os: "macOS", count: osCounts.macos },
    { os: "Linux", count: osCounts.linux },
  ];
  if (osCounts.other > 0) {
    byOs.push({ os: "Other", count: osCounts.other });
  }

  const signupDayRows = db
    .prepare(
      "SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS count FROM waitlist WHERE deleted_at IS NULL AND created_at >= ? GROUP BY day",
    )
    .all(windowStart) as unknown as Array<{ day: string; count: number | bigint }>;
  const signupsByDay = new Map(
    signupDayRows.map((row) => [row.day, Number(row.count)]),
  );

  const signups = days.reduce(
    (sum, day) => sum + (signupsByDay.get(day) ?? 0),
    0,
  );
  const visits = pageViews.last14;
  const rate = visits > 0 ? signups / visits : 0;
  const conversionSeries = days.map((day, index) => {
    const dayViews = pageViews.series[index] ?? 0;
    if (dayViews <= 0) {
      return 0;
    }
    const daySignups = signupsByDay.get(day) ?? 0;
    return Math.round((daySignups / dayViews) * 1000) / 10;
  });

  return {
    pageViews: {
      total: pageViews.total,
      change: formatChange(pageViews.last14, pageViews.prior14),
      series: pageViews.series,
    },
    downloads: {
      total: downloads.total,
      byOs,
      series: downloads.series,
    },
    waitlistConversion: {
      rate,
      signups,
      visits,
      series: conversionSeries,
    },
    qrScans: {
      total: qrScans.total,
      change: formatChange(qrScans.last14, qrScans.prior14),
      series: qrScans.series,
    },
  };
}
