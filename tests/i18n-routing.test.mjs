import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_LOCALE,
  isLocale,
  localizeHref,
  stripLocale,
} from "../src/lib/i18n-routing.ts";

describe("i18n routing helpers", () => {
  it("uses en as default locale", () => {
    assert.equal(DEFAULT_LOCALE, "en");
    assert.equal(isLocale("en"), true);
    assert.equal(isLocale("ar"), true);
    assert.equal(isLocale("fr"), false);
  });

  it("strips existing locale prefixes accurately", () => {
    assert.equal(stripLocale("/en"), "/");
    assert.equal(stripLocale("/ar"), "/");
    assert.equal(stripLocale("/ar/apps/watazawwadu"), "/apps/watazawwadu");
    assert.equal(stripLocale("/support"), "/support");
  });

  it("localizes internal paths while leaving external, hash, mailto, and API URLs intact", () => {
    assert.equal(localizeHref("/", "ar"), "/ar");
    assert.equal(localizeHref("/apps/khayal", "ar"), "/ar/apps/khayal");
    assert.equal(localizeHref("/en/about#team", "ar"), "/ar/about#team");
    assert.equal(localizeHref("/support?app=khayal", "en"), "/en/support?app=khayal");
    assert.equal(localizeHref("#apps", "ar"), "#apps");
    assert.equal(localizeHref("mailto:hello@shamsstudio.dev", "ar"), "mailto:hello@shamsstudio.dev");
    assert.equal(localizeHref("https://example.com", "ar"), "https://example.com");
    assert.equal(localizeHref("/api/support", "ar"), "/api/support");
    assert.equal(localizeHref("/feed.xml", "ar"), "/feed.xml");
  });
});
