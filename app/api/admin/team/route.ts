import { NextResponse } from "next/server";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/admin-auth";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";
import {
  createTeamMember,
  deleteTeamMember,
  listTeamMembers,
  updateTeamMember,
  type TeamMemberInput,
} from "@/lib/team-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_PATTERN = /^https?:\/\/\S+$/i;
const IMAGE_PATTERN = /^(data:image\/[a-z0-9.+-]+;base64,|https?:\/\/|\/)/i;
const MAX_IMAGE_LENGTH = 4_000_000;

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
}

function parseInput(
  body: unknown,
): { ok: true; input: TeamMemberInput } | { ok: false; error: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Invalid request payload." };
  }
  const record = body as Record<string, unknown>;

  const name = typeof record.name === "string" ? record.name.trim() : "";
  if (name.length < 1 || name.length > 100) {
    return { ok: false, error: "Name is required (1–100 characters)." };
  }

  const role = typeof record.role === "string" ? record.role.trim() : "";
  if (role.length < 1 || role.length > 100) {
    return { ok: false, error: "Role is required (1–100 characters)." };
  }

  const focus = typeof record.focus === "string" ? record.focus.trim() : "";
  if (focus.length > 500) {
    return { ok: false, error: "Focus must be 500 characters or fewer." };
  }

  const quote = typeof record.quote === "string" ? record.quote.trim() : "";
  if (quote.length > 240) {
    return { ok: false, error: "Quote must be 240 characters or fewer." };
  }

  const location = typeof record.location === "string" ? record.location.trim() : "";
  if (location.length > 100) {
    return { ok: false, error: "Location must be 100 characters or fewer." };
  }

  const email = typeof record.email === "string" ? record.email.trim() : "";
  if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
    return { ok: false, error: "Enter a valid email address." };
  }

  const vcard = typeof record.vcard === "string" ? record.vcard.trim() : "";
  if (vcard && (vcard.length > 500 || !URL_PATTERN.test(vcard))) {
    return { ok: false, error: "vCard URL must start with http:// or https://." };
  }

  const image = typeof record.image === "string" ? record.image : "";
  if (image && (image.length > MAX_IMAGE_LENGTH || !IMAGE_PATTERN.test(image))) {
    return { ok: false, error: "Profile image is invalid or too large." };
  }

  return {
    ok: true,
    input: { name, role, focus, quote, location, email, vcard, image },
  };
}

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-team-read", 120);
  if (limited) {
    return limited;
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }
  try {
    return NextResponse.json(
      { members: listTeamMembers() },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error(
      "[admin] Could not load team members:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not load team profiles." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-team-write", 60);
  if (limited) {
    return limited;
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = parseInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const member = createTeamMember(parsed.input);
    return NextResponse.json({ member }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      "[admin] Could not create team member:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not create the team profile." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-team-write", 60);
  if (limited) {
    return limited;
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
  const id = (body as Record<string, unknown>).id;
  if (typeof id !== "string" || id.trim().length === 0) {
    return NextResponse.json({ error: "Invalid team member id." }, { status: 400 });
  }

  const parsed = parseInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const updated = updateTeamMember(id, parsed.input);
    if (!updated) {
      return NextResponse.json({ error: "Team member not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      "[admin] Could not update team member:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not update the team profile." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const limited = enforceApiRateLimit(request, "admin-team-write", 60);
  if (limited) {
    return limited;
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }

  const id = new URL(request.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Invalid team member id." }, { status: 400 });
  }

  try {
    const deleted = deleteTeamMember(id);
    if (!deleted) {
      return NextResponse.json({ error: "Team member not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      "[admin] Could not delete team member:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Could not delete the team profile." }, { status: 500 });
  }
}
