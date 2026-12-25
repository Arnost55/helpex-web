import { NextResponse } from 'next/server';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/admin-auth';
import { enforceApiRateLimit } from '@/lib/api-rate-limit';
import {
  createInboxItem,
  deleteInboxItem,
  listInboxItems,
  updateInboxItem,
  type InboxKind,
} from '@/lib/inbox-store';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
}

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-inbox-read', 120);
  if (limited) {
    return limited;
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }
  try {
    return NextResponse.json({ items: listInboxItems() }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not load inbox:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not load inbox.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-inbox-write', 60);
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
    return NextResponse.json({ error: 'Invalid inbox item id.' }, { status: 400 });
  }
  const input: Partial<{ kind: InboxKind; name: string; email: string; subject: string; message: string; source: string; resolved: boolean }> = {};
  if (record.kind === 'contact' || record.kind === 'bug') {
    input.kind = record.kind;
  }
  if (typeof record.name === 'string') {
    input.name = record.name.trim();
  }
  if (typeof record.email === 'string') {
    input.email = record.email.trim();
  }
  if (typeof record.subject === 'string') {
    input.subject = record.subject.trim();
  }
  if (typeof record.message === 'string') {
    input.message = record.message.trim();
  }
  if (typeof record.source === 'string') {
    input.source = record.source.trim();
  }
  if (typeof record.resolved === 'boolean') {
    input.resolved = record.resolved;
  }
  try {
    const updated = updateInboxItem(id, input);
    if (!updated) {
      return NextResponse.json({ error: 'Inbox item not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not update inbox item:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not update the inbox item.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-inbox-write', 60);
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
    return NextResponse.json({ error: 'Invalid inbox item id.' }, { status: 400 });
  }
  try {
    const deleted = deleteInboxItem(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Inbox item not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not delete inbox item:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not delete the inbox item.' }, { status: 500 });
  }
}
