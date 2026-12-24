interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const buckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((timestamp) => timestamp > cutoff);

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - now) / 1000),
    );
    buckets.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, recent);

  if (buckets.size > 1000) {
    for (const [bucketKey, timestamps] of buckets.entries()) {
      const pruned = timestamps.filter((timestamp) => timestamp > cutoff);
      if (pruned.length === 0) {
        buckets.delete(bucketKey);
      } else {
        buckets.set(bucketKey, pruned);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
