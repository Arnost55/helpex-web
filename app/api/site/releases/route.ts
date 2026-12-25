import { NextResponse } from 'next/server';
import { enforceApiRateLimit } from '@/lib/api-rate-limit';
import { listReleases, type ReleaseEntry } from '@/lib/release-store';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, 'public-releases-read', 120);
  if (limited) {
    return limited;
  }
  try {
    // Only entries the admin chose to publish are exposed publicly.
    const releases: ReleaseEntry[] = listReleases().filter((release) => release.published);
    return NextResponse.json({ releases }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error(
      '[site] Could not load releases:',
      error instanceof Error ? error.message : 'unknown error',
    );
    return NextResponse.json({ error: 'Could not load releases.' }, { status: 500 });
  }
}