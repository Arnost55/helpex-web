import { getSiteDb } from './waitlist-store';

export interface SiteBanner {
  active: boolean;
  message: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface SiteSettingsRow {
  key: string;
  value: string;
}

const BANNER_KEY = 'site_banner';
const FAQS_KEY = 'site_faqs';

function ensureSchema(db: ReturnType<typeof getSiteDb>): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

export function getSiteBanner(): SiteBanner {
  const db = getSiteDb();
  ensureSchema(db);
  const row = db
    .prepare('SELECT value FROM site_settings WHERE key = ?')
    .get(BANNER_KEY) as unknown as SiteSettingsRow | undefined;
  if (!row) {
    return { active: false, message: '', ctaLabel: '', ctaHref: '' };
  }
  try {
    return JSON.parse(row.value) as SiteBanner;
  } catch {
    return { active: false, message: '', ctaLabel: '', ctaHref: '' };
  }
}

export function setSiteBanner(banner: SiteBanner): void {
  const db = getSiteDb();
  ensureSchema(db);
  db.prepare(
    'INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)',
  ).run(BANNER_KEY, JSON.stringify(banner));
}

export function getFaqs(): FaqItem[] {
  const db = getSiteDb();
  ensureSchema(db);
  const row = db
    .prepare('SELECT value FROM site_settings WHERE key = ?')
    .get(FAQS_KEY) as unknown as SiteSettingsRow | undefined;
  if (!row) {
    return [];
  }
  try {
    return JSON.parse(row.value) as FaqItem[];
  } catch {
    return [];
  }
}

export function setFaqs(faqs: FaqItem[]): void {
  const db = getSiteDb();
  ensureSchema(db);
  db.prepare(
    'INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)',
  ).run(FAQS_KEY, JSON.stringify(faqs));
}
