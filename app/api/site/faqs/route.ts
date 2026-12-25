import { NextResponse } from 'next/server';
import { enforceApiRateLimit } from '@/lib/api-rate-limit';
import { getFaqs } from '@/lib/site-settings-store';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, 'public-faqs-read', 120);
  if (limited) {
    return limited;
  }
  try {
    return NextResponse.json({ faqs: getFaqs() }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      '[site] Could not load FAQs:',
      error instanceof Error ? error.message : 'unknown error',
    );
    return NextResponse.json({ error: 'Could not load FAQs.' }, { status: 500 });
  }
}