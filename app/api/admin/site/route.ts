import { NextResponse } from 'next/server';
import { isAdminAuthenticated, isSameOriginRequest } from '@/lib/admin-auth';
import { enforceApiRateLimit } from '@/lib/api-rate-limit';
import {
  getFaqs,
  getSiteBanner,
  setFaqs,
  setSiteBanner,
  type FaqItem,
  type SiteBanner,
} from '@/lib/site-settings-store';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
}

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-site-read', 120);
  if (limited) {
    return limited;
  }
  if (!(await isAdminAuthenticated())) {
    return unauthorized();
  }
  try {
    const banner = getSiteBanner();
    const faqs = getFaqs();
    return NextResponse.json({ banner, faqs }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error('[admin] Could not load site settings:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not load site settings.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const limited = enforceApiRateLimit(request, 'admin-site-write', 60);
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
  if (record.banner !== undefined) {
    const banner = record.banner as Partial<SiteBanner>;
    const current = getSiteBanner();
    setSiteBanner({ ...current, ...banner });
  }
  if (record.faqs !== undefined) {
    const faqs = record.faqs as FaqItem[];
    setFaqs(faqs);
  }
  return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
}
