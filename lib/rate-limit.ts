interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface RateLimitBucket {
  timestamps: number[];
  windowMs: number;
  maxRequests: number;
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

function setBucket(
  key: string,
  timestamps: number[],
  windowMs: number,
  maxRequests: number,
): void {
  buckets.delete(key);
  buckets.set(key, { timestamps, windowMs, maxRequests });
}

function getActiveCount(bucket: RateLimitBucket, now: number): number {
  const cutoff = now - bucket.windowMs;
  let count = 0;
  for (const timestamp of bucket.timestamps) {
    if (timestamp > cutoff) {
      count += 1;
    }
  }
  return count;
}

function evictExcessBuckets(now: number, currentKey: string): void {
  if (buckets.size <= MAX_BUCKETS) {
    return;
  }

  for (const [candidateKey, candidate] of buckets.entries()) {
    if (buckets.size <= MAX_BUCKETS) {
      break;
    }
    if (candidateKey !== currentKey && getActiveCount(candidate, now) === 0) {
      buckets.delete(candidateKey);
    }
  }

  while (buckets.size > MAX_BUCKETS) {
    let oldestKey: string | undefined;
    let oldestActivity = Infinity;
    let fallbackKey: string | undefined;
    let fallbackActivity = Infinity;

    for (const [candidateKey, candidate] of buckets.entries()) {
      if (candidateKey === currentKey) {
        continue;
      }
      const lastActivity =
        candidate.timestamps[candidate.timestamps.length - 1] ?? -Infinity;
      const throttled =
        getActiveCount(candidate, now) >= candidate.maxRequests;

      if (!throttled && lastActivity < oldestActivity) {
        oldestActivity = lastActivity;
        oldestKey = candidateKey;
      }
      if (lastActivity < fallbackActivity) {
        fallbackActivity = lastActivity;
        fallbackKey = candidateKey;
      }
    }

    const keyToDelete = oldestKey ?? fallbackKey;
    if (keyToDelete === undefined) {
      break;
    }
    buckets.delete(keyToDelete);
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
    setBucket(key, recent, windowMs, maxRequests);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  setBucket(key, recent, windowMs, maxRequests);
  evictExcessBuckets(now, key);

  return { allowed: true, retryAfterSeconds: 0 };
}
