import { NextResponse } from 'next/server';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/admin-auth';
import { enforceApiRateLimit } from '@/lib/api-rate-limit';
import {
  createRelease,
  deleteRelease,
  listReleases,
  updateRelease,
  type ReleaseChannel,
} from '@/lib/release-store';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
}

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-releases-read', 120);
  if (limited) {
    return limited;
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }
  try {
    return NextResponse.json({ releases: listReleases() }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not load releases:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not load releases.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-releases-write', 60);
  if (limited) {
    return limited;
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
  const record = body as Record<string, unknown>;
  const version = typeof record.version === 'string' ? record.version.trim() : '';
  if (!version) {
    return NextResponse.json({ error: 'Version is required.' }, { status: 400 });
  }
  const channel = record.channel === 'stable' ? 'stable' : 'beta';
  const published = typeof record.published === 'boolean' ? record.published : false;
  const releasedAt = typeof record.releasedAt === 'string' ? record.releasedAt.trim() : new Date().toISOString().slice(0, 10);
  const downloads: Record<string, string> = {};
  if (typeof record.downloads === 'object' && record.downloads !== null && !Array.isArray(record.downloads)) {
    for (const key of ['windows', 'macos', 'linux'] as const) {
      const value = (record.downloads as Record<string, unknown>)[key];
      if (typeof value === 'string' && value.trim()) {
        downloads[key] = value.trim();
      }
    }
  }
  const changelog = typeof record.changelog === 'string' ? record.changelog.trim() : '';
  try {
    const release = createRelease({ version, channel, published, releasedAt, downloads, changelog });
    return NextResponse.json({ release }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not create release:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not create the release.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-releases-write', 60);
  if (limited) {
    return limited;
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
  const record = body as Record<string, unknown>;
  const id = typeof record.id === 'string' ? record.id.trim() : '';
  if (!id) {
    return NextResponse.json({ error: 'Invalid release id.' }, { status: 400 });
  }
  const input: Partial<{ version: string; channel: ReleaseChannel; published: boolean; releasedAt: string; downloads: Record<string, string>; changelog: string }> = {};
  if (typeof record.version === 'string') {
    input.version = record.version.trim();
  }
  if (record.channel === 'stable' || record.channel === 'beta') {
    input.channel = record.channel;
  }
  if (typeof record.published === 'boolean') {
    input.published = record.published;
  }
  if (typeof record.releasedAt === 'string') {
    input.releasedAt = record.releasedAt.trim();
  }
  if (typeof record.downloads === 'object' && record.downloads !== null && !Array.isArray(record.downloads)) {
    input.downloads = record.downloads as Record<string, string>;
  }
  if (typeof record.changelog === 'string') {
    input.changelog = record.changelog.trim();
  }
  try {
    const updated = updateRelease(id, input);
    if (!updated) {
      return NextResponse.json({ error: 'Release not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not update release:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not update the release.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-releases-write', 60);
  if (limited) {
    return limited;
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }
  const id = new URL(request.url).searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ error: 'Invalid release id.' }, { status: 400 });
  }
  try {
    const deleted = deleteRelease(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Release not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not delete release:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not delete the release.' }, { status: 500 });
  }
}
