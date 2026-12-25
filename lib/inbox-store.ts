import { getSiteDb } from './waitlist-store';

export type InboxKind = 'contact' | 'bug';

export interface InboxItem {
  id: string;
  kind: InboxKind;
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
  createdAt: string;
  resolved: boolean;
}

interface InboxRow {
  id: string;
  kind: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
  resolved: number;
  created_at: string;
}

function ensureSchema(db: ReturnType<typeof getSiteDb>): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS inbox_items (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL DEFAULT 'contact',
      name TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      resolved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);
}

export function listInboxItems(): InboxItem[] {
  const db = getSiteDb();
  ensureSchema(db);
  const rows = db
    .prepare(
      'SELECT id, kind, name, email, subject, message, source, resolved, created_at FROM inbox_items ORDER BY created_at DESC',
    )
    .all() as unknown as InboxRow[];
  return rows.map(toEntry);
}

export function getInboxItem(id: string): InboxItem | null {
  const db = getSiteDb();
  ensureSchema(db);
  const row = db
    .prepare(
      'SELECT id, kind, name, email, subject, message, source, resolved, created_at FROM inbox_items WHERE id = ?',
    )
    .get(id) as unknown as InboxRow | undefined;
  if (!row) {
    return null;
  }
  return toEntry(row);
}

export function createInboxItem(input: Omit<InboxItem, 'id' | 'createdAt' | 'resolved'>): InboxItem {
  const db = getSiteDb();
  ensureSchema(db);
  const id = 'in-' + crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO inbox_items (id, kind, name, email, subject, message, source, resolved, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.kind,
    input.name,
    input.email,
    input.subject,
    input.message,
    input.source,
    0,
    now,
  );
  return toEntry({ id, ...input, created_at: now, resolved: 0 } as InboxRow);
}

export function updateInboxItem(id: string, input: Partial<Omit<InboxItem, 'id'>>): boolean {
  const db = getSiteDb();
  ensureSchema(db);
  const existing = getInboxItem(id);
  if (!existing) {
    return false;
  }
  const next = { ...existing, ...input };
  const result = db
    .prepare(
      'UPDATE inbox_items SET kind = ?, name = ?, email = ?, subject = ?, message = ?, source = ?, resolved = ? WHERE id = ?',
    )
    .run(
      next.kind,
      next.name,
      next.email,
      next.subject,
      next.message,
      next.source,
      next.resolved ? 1 : 0,
      id,
    );
  return Number(result.changes) > 0;
}

export function deleteInboxItem(id: string): boolean {
  const db = getSiteDb();
  ensureSchema(db);
  const result = db.prepare('DELETE FROM inbox_items WHERE id = ?').run(id);
  return Number(result.changes) > 0;
}

function toEntry(row: InboxRow): InboxItem {
  return {
    id: row.id,
    kind: row.kind as InboxKind,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    source: row.source,
    createdAt: row.created_at,
    resolved: row.resolved === 1,
  };
}
