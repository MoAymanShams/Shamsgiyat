import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkRateLimit, getClientIp } from "../src/lib/rate-limit.ts";

describe("checkRateLimit (in-memory fallback)", () => {
  it("allows requests up to the limit and blocks the next one", async () => {
    const key = `test-rl-${Date.now()}-${Math.random()}`;
    const r1 = await checkRateLimit(key, 2, 60);
    const r2 = await checkRateLimit(key, 2, 60);
    const r3 = await checkRateLimit(key, 2, 60);

    assert.equal(r1.allowed, true);
    assert.equal(r1.remaining, 1);
    assert.equal(r2.allowed, true);
    assert.equal(r2.remaining, 0);
    assert.equal(r3.allowed, false);
    assert.equal(r3.remaining, 0);
  });
});

describe("getClientIp", () => {
  it("prefers the first x-forwarded-for entry and falls back to x-real-ip", () => {
    const req1 = new Request("https://example.com", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    assert.equal(getClientIp(req1), "203.0.113.10");

    const req2 = new Request("https://example.com", {
      headers: { "x-real-ip": "198.51.100.4" },
    });
    assert.equal(getClientIp(req2), "198.51.100.4");

    const req3 = new Request("https://example.com");
    assert.equal(getClientIp(req3), "unknown");
  });
});
