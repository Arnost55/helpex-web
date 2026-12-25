import { randomUUID } from "node:crypto";
import { getSiteDb } from "@/lib/waitlist-store";
import { TEAM_MEMBERS, type TeamMember } from "@/lib/team-data";

export type TeamMemberInput = Omit<TeamMember, "id">;

interface TeamRow {
  id: string;
  name: string;
  role: string;
  focus: string;
  quote: string;
  location: string;
  email: string;
  vcard: string;
  image: string;
}

const SEED_KEY = "team_seeded";

function ensureSeeded(db: ReturnType<typeof getSiteDb>): void {
  const seeded = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get(SEED_KEY) as unknown as { value: string } | undefined;
  if (seeded) {
    return;
  }

  const insert = db.prepare(
    "INSERT OR IGNORE INTO team_members (id, name, role, focus, quote, location, email, vcard, image, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  TEAM_MEMBERS.forEach((member, index) => {
    insert.run(
      member.id,
      member.name,
      member.role,
      member.focus,
      member.quote,
      member.location,
      member.email,
      member.vcard,
      member.image,
      index,
      new Date().toISOString(),
    );
  });
  db.prepare("INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)").run(
    SEED_KEY,
    "1",
  );
}

function toMember(row: TeamRow): TeamMember {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    focus: row.focus ?? "",
    quote: row.quote ?? "",
    location: row.location ?? "",
    email: row.email ?? "",
    vcard: row.vcard ?? "",
    image: row.image ?? "",
  };
}

export function listTeamMembers(): TeamMember[] {
  const db = getSiteDb();
  ensureSeeded(db);
  const rows = db
    .prepare(
      "SELECT id, name, role, focus, quote, location, email, vcard, image FROM team_members ORDER BY sort_order ASC, created_at ASC",
    )
    .all() as unknown as TeamRow[];
  return rows.map(toMember);
}

export function createTeamMember(input: TeamMemberInput): TeamMember {
  const db = getSiteDb();
  ensureSeeded(db);
  const orderRow = db
    .prepare("SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM team_members")
    .get() as unknown as { max_order: number | bigint };
  const id = `tm-${randomUUID()}`;
  db.prepare(
    "INSERT INTO team_members (id, name, role, focus, quote, location, email, vcard, image, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(
    id,
    input.name,
    input.role,
    input.focus,
    input.quote,
    input.location,
    input.email,
    input.vcard,
    input.image,
    Number(orderRow.max_order) + 1,
    new Date().toISOString(),
  );
  return { id, ...input };
}

export function updateTeamMember(id: string, input: TeamMemberInput): boolean {
  const db = getSiteDb();
  ensureSeeded(db);
  const result = db
    .prepare(
      "UPDATE team_members SET name = ?, role = ?, focus = ?, quote = ?, location = ?, email = ?, vcard = ?, image = ? WHERE id = ?",
    )
    .run(
      input.name,
      input.role,
      input.focus,
      input.quote,
      input.location,
      input.email,
      input.vcard,
      input.image,
      id,
    );
  return Number(result.changes) > 0;
}

export function deleteTeamMember(id: string): boolean {
  const db = getSiteDb();
  ensureSeeded(db);
  const result = db
    .prepare("DELETE FROM team_members WHERE id = ?")
    .run(id);
  return Number(result.changes) > 0;
}
