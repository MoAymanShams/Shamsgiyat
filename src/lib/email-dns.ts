import { resolve4, resolve6, resolveMx } from "node:dns/promises";
import { getEmailDomain } from "@/lib/email-validation";

const POSITIVE_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes for valid mail domains
const NEGATIVE_CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes so newly configured domains recover quickly
const DNS_TIMEOUT_MS = 2500;
const MAX_CACHE_ENTRIES = 500;

const DEFINITIVE_NEGATIVE_CODES = new Set([
  "ENOTFOUND",
  "ENODATA",
  "ESERVFAIL",
]);

interface CacheEntry {
  valid: boolean;
  expiresAt: number;
}

const mxCache = new Map<string, CacheEntry>();

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(Object.assign(new Error("DNS timeout"), { code: "ETIMEOUT" }));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function cacheResult(domain: string, valid: boolean) {
  const now = Date.now();
  // Remove and re-insert so Map iteration order reflects recency
  mxCache.delete(domain);

  if (mxCache.size >= MAX_CACHE_ENTRIES) {
    for (const [k, v] of mxCache.entries()) {
      if (v.expiresAt <= now) mxCache.delete(k);
    }
    // Evict oldest live entries if still at capacity (protects against random-domain spray)
    while (mxCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = mxCache.keys().next().value;
      if (!oldestKey) break;
      mxCache.delete(oldestKey);
    }
  }

  const ttl = valid ? POSITIVE_CACHE_TTL_MS : NEGATIVE_CACHE_TTL_MS;
  mxCache.set(domain, { valid, expiresAt: now + ttl });
}

function getDnsErrorCode(err: unknown): string | undefined {
  return (err as NodeJS.ErrnoException | undefined)?.code;
}

/**
 * RFC 5321 §5.1 fallback: when a domain has no MX records (ENODATA),
 * check A and AAAA address records before rejecting.
 * Returns null if DNS failed transiently so callers do not poison the cache.
 */
async function hasImplicitAddressRecord(domain: string): Promise<boolean | null> {
  const [v4, v6] = await Promise.allSettled([
    withTimeout(resolve4(domain), DNS_TIMEOUT_MS),
    withTimeout(resolve6(domain), DNS_TIMEOUT_MS),
  ]);

  const hasV4 =
    v4.status === "fulfilled" && Array.isArray(v4.value) && v4.value.length > 0;
  const hasV6 =
    v6.status === "fulfilled" && Array.isArray(v6.value) && v6.value.length > 0;
  if (hasV4 || hasV6) return true;

  const v4ErrCode =
    v4.status === "rejected" ? getDnsErrorCode(v4.reason) : undefined;
  const v6ErrCode =
    v6.status === "rejected" ? getDnsErrorCode(v6.reason) : undefined;

  const v4Definitive =
    v4.status === "fulfilled" ||
    (v4ErrCode !== undefined && DEFINITIVE_NEGATIVE_CODES.has(v4ErrCode));
  const v6Definitive =
    v6.status === "fulfilled" ||
    (v6ErrCode !== undefined && DEFINITIVE_NEGATIVE_CODES.has(v6ErrCode));

  // Only definitively reject when both lookups returned non-transient results
  return v4Definitive && v6Definitive ? false : null;
}

/**
 * Verifies that an email domain can actually receive mail:
 * 1. Checks bounded in-memory TTL cache (30 min positive / 2 min negative)
 * 2. Resolves MX with a 2.5s timeout
 * 3. Rejects RFC 7505 Null MX (exchange === "" or ".")
 * 4. Falls back to A/AAAA lookup only on ENODATA (RFC 5321 §5.1 implicit MX)
 * 5. Fails closed on authoritative negative DNS codes; fails open (uncached) on transient blips
 */
export async function hasValidEmailDomainMx(email: string): Promise<boolean> {
  const domain = getEmailDomain(email);
  if (!domain) return false;

  const cached = mxCache.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.valid;
  }

  try {
    const records = await withTimeout(resolveMx(domain), DNS_TIMEOUT_MS);
    if (!Array.isArray(records) || records.length === 0) {
      cacheResult(domain, false);
      return false;
    }

    // RFC 7505 Null MX explicitly signals the domain accepts no email
    const hasUsableMx = records.some((r) => {
      const ex = (r.exchange || "").trim();
      return ex.length > 0 && ex !== ".";
    });

    cacheResult(domain, hasUsableMx);
    return hasUsableMx;
  } catch (err) {
    const code = getDnsErrorCode(err);

    if (code === "ENODATA") {
      const hasAddress = await hasImplicitAddressRecord(domain);
      if (hasAddress === null) {
        // Transient timeout during fallback — fail open without caching false
        return true;
      }
      cacheResult(domain, hasAddress);
      return hasAddress;
    }

    if (code === "ENOTFOUND" || code === "ESERVFAIL") {
      cacheResult(domain, false);
      return false;
    }

    // Transient DNS timeout or network blip — do not falsely block real users
    return true;
  }
}
