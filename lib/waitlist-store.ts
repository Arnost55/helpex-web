import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export const WAITLIST_STATUSES = ["pending", "invited", "accepted", "declined"] as const;
export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number];

export function isWaitlistStatus(value: unknown): value is WaitlistStatus {
  return typeof value === "string" && (WAITLIST_STATUSES as readonly string[]).includes(value);
}

export interface WaitlistEntry {
  id: number;
  email: string;
  name: string;
  createdAt: string;
  status: WaitlistStatus;
  notes: string;
  deletedAt: string | null;
}

export interface WaitlistStats {
  total: number;
  removed: number;
  today: number;
  last7Days: number;
  last14Days: number;
  last30Days: number;
  byStatus: Record<WaitlistStatus, number>;
  perDay: Array<{ day: string; count: number }>;
}

export interface AdminAuditEvent {
  id: number;
  at: string;
  action: string;
  targetId: number | null;
  detail: string;
}

export type AdminAuditAction =
  | "login_ok"
  | "login_fail"
  | "logout"
  | "export"
  | "status_update"
  | "note_update"
  | "delete"
  | "restore";

export interface ListWaitlistOptions {
  view?: "active" | "removed" | "all";
  status?: WaitlistStatus | "all";
  query?: string;
}

interface WaitlistRow {
  id: number | bigint;
  email: string;
  name: string;
  created_at: string;
  status: string;
  notes: string;
  deleted_at: string | null;
}

interface AuditRow {
  id: number | bigint;
  at: string;
  action: string;
  target_id: number | bigint | null;
  detail: string;
}

const globalForWaitlist = globalThis as typeof globalThis & {
  __hxWaitlistDb?: DatabaseSync;
};

function resolveDbPath(): string {
  const configured = process.env.WAITLIST_DB_PATH?.trim();
  if (configured) {
    return configured;
  }
  return path.join(process.cwd(), "data", "waitlist.sqlite3");
}

function hasColumn(db: DatabaseSync, table: string, column: string): boolean {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as unknown as Array<{ name: string }>;
  return rows.some((row) => row.name === column);
}

function ensureColumn(db: DatabaseSync, table: string, column: string, ddl: string): void {
  if (!hasColumn(db, table, column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  }
}

function openDatabase(): DatabaseSync {
  const dbPath = resolveDbPath();
  if (dbPath !== ":memory:") {
    mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("PRAGMA secure_delete = ON;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT NOT NULL DEFAULT '',
      deleted_at TEXT
    );
  `);
  ensureColumn(db, "waitlist", "status", "status TEXT NOT NULL DEFAULT 'pending'");
  ensureColumn(db, "waitlist", "notes", "notes TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "waitlist", "deleted_at", "deleted_at TEXT");
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at TEXT NOT NULL,
      action TEXT NOT NULL,
      target_id INTEGER,
      detail TEXT NOT NULL DEFAULT ''
    );
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at TEXT NOT NULL,
      type TEXT NOT NULL,
      path TEXT NOT NULL DEFAULT '',
      os TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_site_events_type_at ON site_events (type, at);
    CREATE INDEX IF NOT EXISTS idx_site_events_at ON site_events (at);
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS team_members (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      focus TEXT NOT NULL DEFAULT '',
      quote TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      vcard TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  return db;
}

function getDb(): DatabaseSync {
  if (!globalForWaitlist.__hxWaitlistDb) {
    globalForWaitlist.__hxWaitlistDb = openDatabase();
  }
  return globalForWaitlist.__hxWaitlistDb;
}

export function getSiteDb(): DatabaseSync {
  return getDb();
}

function toEntry(row: WaitlistRow): WaitlistEntry {
  return {
    id: Number(row.id),
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
    status: isWaitlistStatus(row.status) ? row.status : "pending",
    notes: row.notes ?? "",
    deletedAt: row.deleted_at ?? null,
  };
}

export function addWaitlistEntry(
  email: string,
  name: string,
): { added: boolean } {
  // Normalize at the storage boundary too, so dedupe is case-insensitive even
  // for direct callers that bypass the public route's normalization.
  const normalizedEmail = email.trim().toLowerCase();
  const statement = getDb().prepare(
    `INSERT INTO waitlist (email, name, created_at) VALUES (?, ?, ?)
     ON CONFLICT(email) DO UPDATE SET
       deleted_at = NULL,
       status = 'pending',
       notes = '',
       name = excluded.name,
       created_at = excluded.created_at
     WHERE deleted_at IS NOT NULL`,
  );
  const result = statement.run(normalizedEmail, name.trim(), new Date().toISOString());
  return { added: Number(result.changes) > 0 };
}

export function listWaitlistEntries(options: ListWaitlistOptions = {}): WaitlistEntry[] {
  const view = options.view ?? "active";
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (view === "active") {
    clauses.push("deleted_at IS NULL");
  } else if (view === "removed") {
    clauses.push("deleted_at IS NOT NULL");
  }

  if (options.status && options.status !== "all") {
    clauses.push("status = ?");
    params.push(options.status);
  }

  const query = options.query?.trim();
  if (query) {
    clauses.push("(email LIKE ? OR name LIKE ?)");
    params.push(`%${query}%`, `%${query}%`);
  }

  let sql =
    "SELECT id, email, name, created_at, status, notes, deleted_at FROM waitlist";
  if (clauses.length > 0) {
    sql += ` WHERE ${clauses.join(" AND ")}`;
  }
  sql += " ORDER BY created_at DESC, id DESC";

  const statement = getDb().prepare(sql);
  const rows = statement.all(...params) as unknown as WaitlistRow[];
  return rows.map(toEntry);
}

export function setWaitlistStatus(id: number, status: WaitlistStatus): boolean {
  const statement = getDb().prepare(
    "UPDATE waitlist SET status = ? WHERE id = ? AND deleted_at IS NULL",
  );
  const result = statement.run(status, id);
  return Number(result.changes) > 0;
}

export function setWaitlistNote(id: number, notes: string): boolean {
  const statement = getDb().prepare(
    "UPDATE waitlist SET notes = ? WHERE id = ? AND deleted_at IS NULL",
  );
  const result = statement.run(notes, id);
  return Number(result.changes) > 0;
}

export function softDeleteWaitlistEntry(id: number): boolean {
  const statement = getDb().prepare(
    "UPDATE waitlist SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL",
  );
  const result = statement.run(new Date().toISOString(), id);
  return Number(result.changes) > 0;
}

export function restoreWaitlistEntry(id: number): boolean {
  const statement = getDb().prepare(
    "UPDATE waitlist SET deleted_at = NULL WHERE id = ? AND deleted_at IS NOT NULL",
  );
  const result = statement.run(id);
  return Number(result.changes) > 0;
}

function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getWaitlistStats(): WaitlistStats {
  const db = getDb();
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days: string[] = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    days.push(utcDayKey(new Date(todayUtc - offset * 24 * 60 * 60 * 1000)));
  }
  const windowStart = new Date(`${days[0]}T00:00:00.000Z`).toISOString();

  const totalRow = db
    .prepare("SELECT COUNT(*) AS count FROM waitlist WHERE deleted_at IS NULL")
    .get() as unknown as { count: number | bigint };
  const removedRow = db
    .prepare("SELECT COUNT(*) AS count FROM waitlist WHERE deleted_at IS NOT NULL")
    .get() as unknown as { count: number | bigint };

  const byStatus: Record<WaitlistStatus, number> = {
    pending: 0,
    invited: 0,
    accepted: 0,
    declined: 0,
  };
  const statusRows = db
    .prepare(
      "SELECT status, COUNT(*) AS count FROM waitlist WHERE deleted_at IS NULL GROUP BY status",
    )
    .all() as unknown as Array<{ status: string; count: number | bigint }>;
  for (const row of statusRows) {
    if (isWaitlistStatus(row.status)) {
      byStatus[row.status] = Number(row.count);
    }
  }

  const perDayRows = db
    .prepare(
      "SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS count FROM waitlist WHERE deleted_at IS NULL AND created_at >= ? GROUP BY day",
    )
    .all(windowStart) as unknown as Array<{ day: string; count: number | bigint }>;
  const countsByDay = new Map(perDayRows.map((row) => [row.day, Number(row.count)]));
  const perDay = days.map((day) => ({ day, count: countsByDay.get(day) ?? 0 }));
  const last7Days = perDay
    .slice(-7)
    .reduce((sum, item) => sum + item.count, 0);
  const last14Days = perDay
    .slice(-14)
    .reduce((sum, item) => sum + item.count, 0);
  const last30Days = perDay.reduce((sum, item) => sum + item.count, 0);
  const today = perDay[perDay.length - 1]?.count ?? 0;

  return {
    total: Number(totalRow.count),
    removed: Number(removedRow.count),
    today,
    last7Days,
    last14Days,
    last30Days,
    byStatus,
    perDay,
  };
}

export function addAuditEvent(
  action: AdminAuditAction,
  targetId: number | null = null,
  detail = "",
): void {
  const statement = getDb().prepare(
    "INSERT INTO admin_audit (at, action, target_id, detail) VALUES (?, ?, ?, ?)",
  );
  statement.run(new Date().toISOString(), action, targetId, detail);
}

export function tryAddAuditEvent(
  action: AdminAuditAction,
  targetId: number | null = null,
  detail = "",
): void {
  try {
    addAuditEvent(action, targetId, detail);
  } catch (error) {
    console.error(
      "[admin] Could not record audit event:",
      error instanceof Error ? error.message : "unknown error",
    );
  }
}

export function listAuditEvents(limit = 10): AdminAuditEvent[] {
  // Number.isFinite rejects NaN/Infinity, which would otherwise survive the
  // Math.min/max clamp and bypass the 100-row cap.
  const numeric = Number.isFinite(limit) ? Math.trunc(limit) : 10;
  const capped = Math.max(1, Math.min(100, numeric));
  const rows = getDb()
    .prepare(
      "SELECT id, at, action, target_id, detail FROM admin_audit ORDER BY id DESC LIMIT ?",
    )
    .all(capped) as unknown as AuditRow[];
  return rows.map((row) => ({
    id: Number(row.id),
    at: row.at,
    action: row.action,
    targetId: row.target_id === null ? null : Number(row.target_id),
    detail: row.detail ?? "",
  }));
}
