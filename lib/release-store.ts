import { getSiteDb } from './waitlist-store';

export type ReleaseChannel = 'stable' | 'beta';

export interface ReleaseDownloads {
  windows?: string;
  macos?: string;
  linux?: string;
}

export interface ReleaseEntry {
  id: string;
  version: string;
  channel: ReleaseChannel;
  published: boolean;
  releasedAt: string;
  downloads: ReleaseDownloads;
  changelog: string;
  createdAt: string;
}

interface ReleaseRow {
  id: string;
  version: string;
  channel: string;
  published: number;
  released_at: string;
  downloads: string;
  changelog: string;
  created_at: string;
}

function ensureSchema(db: ReturnType<typeof getSiteDb>): void {
  db.exec('CREATE TABLE IF NOT EXISTS releases (id TEXT PRIMARY KEY, version TEXT NOT NULL, channel TEXT NOT NULL DEFAULT \'beta\', published INTEGER NOT NULL DEFAULT 0, released_at TEXT NOT NULL DEFAULT \'\', downloads TEXT NOT NULL DEFAULT \'\', changelog TEXT NOT NULL DEFAULT \'\', created_at TEXT NOT NULL)');
}

export function listReleases(): ReleaseEntry[] {
  const db = getSiteDb();
  ensureSchema(db);
  const rows = db
    .prepare('SELECT id, version, channel, published, released_at, downloads, changelog, created_at FROM releases ORDER BY released_at DESC, created_at DESC')
    .all() as unknown as ReleaseRow[];
  return rows.map(toEntry);
}

export function getRelease(id: string): ReleaseEntry | null {
  const db = getSiteDb();
  ensureSchema(db);
  const row = db
    .prepare('SELECT id, version, channel, published, released_at, downloads, changelog, created_at FROM releases WHERE id = ?')
    .get(id) as unknown as ReleaseRow | undefined;
  if (!row) {
    return null;
  }
  return toEntry(row);
}

export function createRelease(input: Omit<ReleaseEntry, 'id' | 'createdAt'>): ReleaseEntry {
  const db = getSiteDb();
  ensureSchema(db);
  const id = 'rel-' + crypto.randomUUID();
  const now = new Date().toISOString();
  const downloads = JSON.stringify(input.downloads);
  db.prepare('INSERT INTO releases (id, version, channel, published, released_at, downloads, changelog, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, input.version, input.channel, input.published ? 1 : 0, input.releasedAt, downloads, input.changelog, now);
  return toEntry({ id, ...input, created_at: now } as unknown as ReleaseRow);
}

export function updateRelease(id: string, input: Partial<Omit<ReleaseEntry, 'id'>>): boolean {
  const db = getSiteDb();
  ensureSchema(db);
  const existing = getRelease(id);
  if (!existing) {
    return false;
  }
  const next = { ...existing, ...input };
  const downloads = JSON.stringify(next.downloads);
  const result = db
    .prepare('UPDATE releases SET version = ?, channel = ?, published = ?, released_at = ?, downloads = ?, changelog = ? WHERE id = ?')
    .run(next.version, next.channel, next.published ? 1 : 0, next.releasedAt, downloads, next.changelog, id);
  return Number(result.changes) > 0;
}

export function deleteRelease(id: string): boolean {
  const db = getSiteDb();
  ensureSchema(db);
  const result = db.prepare('DELETE FROM releases WHERE id = ?').run(id);
  return Number(result.changes) > 0;
}

function toEntry(row: ReleaseRow): ReleaseEntry {
  return {
    id: row.id,
    version: row.version,
    channel: row.channel as ReleaseChannel,
    published: row.published === 1,
    releasedAt: row.released_at,
    downloads: (() => {
      try {
        return JSON.parse(row.downloads || '{}') as ReleaseDownloads;
      } catch {
        return {};
      }
    })(),
    changelog: row.changelog,
    createdAt: row.created_at,
  };
}
