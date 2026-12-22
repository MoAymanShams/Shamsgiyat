interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

const memoryBuckets = new Map<string, number[]>();

function memoryRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (memoryBuckets.get(key) ?? []).filter((t) => t > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(0, oldest + windowMs - now),
    };
  }

  timestamps.push(now);
  memoryBuckets.set(key, timestamps);

  // Light cleanup to prevent unbounded growth in long-lived processes
  if (memoryBuckets.size > 500) {
    for (const [bucketKey, times] of memoryBuckets.entries()) {
      const fresh = times.filter((t) => t > cutoff);
      if (fresh.length === 0) memoryBuckets.delete(bucketKey);
      else memoryBuckets.set(bucketKey, fresh);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - timestamps.length),
    resetMs: windowMs,
  };
}

export async function checkRateLimit(
  key: string,
  limit = 5,
  windowSec = 60
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const redisKey = `rl:${key}`;
      const res = await fetch(`${redisUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", redisKey],
          ["EXPIRE", redisKey, windowSec, "NX"],
        ]),
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      });

      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        return {
          allowed: count <= limit,
          remaining: Math.max(0, limit - count),
          resetMs: windowSec * 1000,
        };
      }
    } catch {
      // Fall back to in-memory limiter if Redis is temporarily unreachable
    }
  }

  return memoryRateLimit(key, limit, windowSec * 1000);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
