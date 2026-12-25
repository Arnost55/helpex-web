interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface RateLimitBucket {
  timestamps: number[];
  windowMs: number;
}

const buckets = new Map<string, RateLimitBucket>();
const MAX_BUCKETS = 1000;
const SWEEP_INTERVAL_MS = 60_000;
let lastSweepAt = 0;

function sweepExpiredBuckets(now: number): void {
  lastSweepAt = now;
  for (const [key, bucket] of buckets.entries()) {
    const cutoff = now - bucket.windowMs;
    const pruned = bucket.timestamps.filter((timestamp) => timestamp > cutoff);
    if (pruned.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = pruned;
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();

  if (now - lastSweepAt >= SWEEP_INTERVAL_MS) {
    sweepExpiredBuckets(now);
  }

  const cutoff = now - windowMs;
  const bucket = buckets.get(key);
  const recent = (bucket?.timestamps ?? []).filter((timestamp) => timestamp > cutoff);

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - now) / 1000),
    );
    buckets.set(key, { timestamps: recent, windowMs });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent, windowMs });

  while (buckets.size > MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    buckets.delete(oldestKey);
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
