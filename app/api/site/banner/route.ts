import { NextResponse } from 'next/server';
import { enforceApiRateLimit } from '@/lib/api-rate-limit';
import { getSiteBanner } from '@/lib/site-settings-store';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, 'public-banner-read', 120);
  if (limited) {
    return limited;
  }
  try {
    return NextResponse.json({ banner: getSiteBanner() }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      '[site] Could not load banner:',
      error instanceof Error ? error.message : 'unknown error',
    );
    return NextResponse.json({ error: 'Could not load banner.' }, { status: 500 });
  }
}