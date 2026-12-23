import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatDate, formatNumber } from "../src/lib/format.ts";

describe("format helpers (0-9 digits)", () => {
  it("formats numbers using Western/original Arabic digits in both ar and en", () => {
    assert.equal(formatNumber(1234, "en"), "1,234");
    const ar = formatNumber(1234, "ar");
    assert.ok(ar.includes("1") && ar.includes("234"), `Expected 0-9 digits, got: ${ar}`);
    assert.equal(/[٠-٩]/.test(ar), false);
  });

  it("formats dates using 0-9 digits in Arabic", () => {
    const arDate = formatDate("2026-12-23T12:00:00Z", "ar", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
    assert.ok(arDate.includes("2026"), `Expected 2026 in date, got: ${arDate}`);
    assert.equal(/[٠-٩]/.test(arDate), false);
  });
});
