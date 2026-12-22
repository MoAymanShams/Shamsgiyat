import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  fetchWithTimeout,
  getUtf8ByteLength,
  isAbortError,
} from "../src/lib/api-utils.ts";

describe("getUtf8ByteLength", () => {
  it("counts multi-byte Arabic characters by UTF-8 bytes rather than UTF-16 code units", () => {
    const ascii = "hello";
    const arabic = "مرحبا";
    assert.equal(getUtf8ByteLength(ascii), 5);
    assert.equal(arabic.length, 5);
    assert.equal(getUtf8ByteLength(arabic), 10);
  });
});

describe("isAbortError", () => {
  it("identifies AbortError and TimeoutError instances", () => {
    const abortErr = new Error("aborted");
    abortErr.name = "AbortError";
    const timeoutErr = new Error("timed out");
    timeoutErr.name = "TimeoutError";
    assert.equal(isAbortError(abortErr), true);
    assert.equal(isAbortError(timeoutErr), true);
    assert.equal(isAbortError(new Error("network")), false);
    assert.equal(isAbortError("aborted"), false);
  });
});

describe("fetchWithTimeout", () => {
  it("aborts a stalled request after the configured timeout", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const err = new Error("aborted");
          err.name = "AbortError";
          reject(err);
        });
      });

    try {
      await assert.rejects(
        () => fetchWithTimeout("https://example.invalid/slow", {}, 40),
        (err) => isAbortError(err)
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
