import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  detectPlatformFromUserAgent,
  isPreferredDownloadPlatform,
} from "../src/lib/platform.ts";

describe("detectPlatformFromUserAgent", () => {
  it("detects Android and Windows user agents", () => {
    assert.equal(
      detectPlatformFromUserAgent(
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36"
      ),
      "android"
    );
    assert.equal(
      detectPlatformFromUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      ),
      "windows"
    );
    assert.equal(
      detectPlatformFromUserAgent(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15"
      ),
      "other"
    );
  });
});

describe("isPreferredDownloadPlatform", () => {
  it("matches download platforms safely", () => {
    assert.equal(isPreferredDownloadPlatform("Android", "android"), true);
    assert.equal(isPreferredDownloadPlatform("Windows", "android"), false);
    assert.equal(isPreferredDownloadPlatform("Windows", "windows"), true);
    assert.equal(isPreferredDownloadPlatform("Android", "other"), false);
  });
});
