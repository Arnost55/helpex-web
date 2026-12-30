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

  let bannerUpdate: SiteBanner | null = null;
  if (record.banner !== undefined) {
    const parsedBanner = parseBannerUpdate(record.banner, getSiteBanner());
    if (!parsedBanner.ok) {
      return NextResponse.json({ error: parsedBanner.error }, { status: 400 });
    }
    bannerUpdate = parsedBanner.banner;
  }

  let faqsUpdate: FaqItem[] | null = null;
  if (record.faqs !== undefined) {
    const parsedFaqs = parseFaqs(record.faqs);
    if (!parsedFaqs.ok) {
      return NextResponse.json({ error: parsedFaqs.error }, { status: 400 });
    }
    faqsUpdate = parsedFaqs.faqs;
  }

  try {
    if (bannerUpdate) {
      setSiteBanner(bannerUpdate);
    }
    if (faqsUpdate) {
      setFaqs(faqsUpdate);
    }
  } catch (error) {
    console.error('[admin] Could not save site settings:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ error: 'Could not save site settings.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
}

const MAX_BANNER_MESSAGE_LENGTH = 500;
const MAX_BANNER_CTA_LABEL_LENGTH = 120;
const MAX_BANNER_CTA_HREF_LENGTH = 500;
const MAX_FAQS = 100;
const MAX_FAQ_ID_LENGTH = 100;
const MAX_FAQ_QUESTION_LENGTH = 500;
const MAX_FAQ_ANSWER_LENGTH = 4000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseBannerUpdate(
  value: unknown,
  current: SiteBanner,
): { ok: true; banner: SiteBanner } | { ok: false; error: string } {
  if (!isPlainObject(value)) {
    return { ok: false, error: 'Invalid banner payload.' };
  }
  const next: SiteBanner = { ...current };
  if (value.active !== undefined) {
    if (typeof value.active !== 'boolean') {
      return { ok: false, error: 'Banner active must be a boolean.' };
    }
    next.active = value.active;
  }
  const stringFields: Array<{
    key: 'message' | 'ctaLabel' | 'ctaHref';
    max: number;
    label: string;
  }> = [
    { key: 'message', max: MAX_BANNER_MESSAGE_LENGTH, label: 'Banner message' },
    { key: 'ctaLabel', max: MAX_BANNER_CTA_LABEL_LENGTH, label: 'CTA label' },
    { key: 'ctaHref', max: MAX_BANNER_CTA_HREF_LENGTH, label: 'CTA link' },
  ];
  for (const field of stringFields) {
    const raw = value[field.key];
    if (raw === undefined) {
      continue;
    }
    if (typeof raw !== 'string') {
      return { ok: false, error: `${field.label} must be plain text.` };
    }
    const trimmed = raw.trim();
    if (trimmed.length > field.max) {
      return { ok: false, error: `${field.label} must be ${field.max} characters or fewer.` };
    }
    next[field.key] = trimmed;
  }
  return { ok: true, banner: next };
}

function parseFaqs(
  value: unknown,
): { ok: true; faqs: FaqItem[] } | { ok: false; error: string } {
  if (!Array.isArray(value)) {
    return { ok: false, error: 'FAQs must be an array.' };
  }
  if (value.length > MAX_FAQS) {
    return { ok: false, error: `No more than ${MAX_FAQS} FAQs are allowed.` };
  }
  const faqs: FaqItem[] = [];
  const seenIds = new Set<string>();
  for (const item of value) {
    if (!isPlainObject(item)) {
      return { ok: false, error: 'Each FAQ entry must be an object.' };
    }
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const question = typeof item.question === 'string' ? item.question.trim() : '';
    const answer = typeof item.answer === 'string' ? item.answer.trim() : '';
    if (!id || id.length > MAX_FAQ_ID_LENGTH) {
      return { ok: false, error: 'Each FAQ entry needs a valid id.' };
    }
    if (seenIds.has(id)) {
      return { ok: false, error: 'FAQ ids must be unique.' };
    }
    if (!question || question.length > MAX_FAQ_QUESTION_LENGTH) {
      return { ok: false, error: `FAQ questions must be 1-${MAX_FAQ_QUESTION_LENGTH} characters.` };
    }
    if (!answer || answer.length > MAX_FAQ_ANSWER_LENGTH) {
      return { ok: false, error: `FAQ answers must be 1-${MAX_FAQ_ANSWER_LENGTH} characters.` };
    }
    seenIds.add(id);
    faqs.push({ id, question, answer });
  }
  return { ok: true, faqs };
}
