/** In-memory upload rate limit stub: 50 PO uploads per user per hour. */

const windowMs = 60 * 60 * 1000;
const maxPerWindow = 50;

const buckets = new Map<string, number[]>();

export function checkUploadRateLimit(userId: string): {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
} {
  const now = Date.now();
  const existing = buckets.get(userId) ?? [];
  const recent = existing.filter((t) => now - t < windowMs);
  const allowed = recent.length < maxPerWindow;
  if (allowed) {
    recent.push(now);
    buckets.set(userId, recent);
  } else {
    buckets.set(userId, recent);
  }
  const oldest = recent[0] ?? now;
  return {
    allowed,
    remaining: Math.max(0, maxPerWindow - recent.length),
    resetAt: new Date(oldest + windowMs),
  };
}