import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getLocalizedApp, SHAMS_APPS } from "../src/data/apps.ts";

describe("SHAMS_APPS localization completeness", () => {
  it("contains unique app ids", () => {
    const ids = SHAMS_APPS.map((a) => a.id);
    assert.equal(new Set(ids).size, ids.length, "Duplicate app id found");
  });

  for (const app of SHAMS_APPS) {
    it(`provides complete Arabic and English fields for ${app.id}`, () => {
      for (const lang of ["ar", "en"]) {
        const loc = getLocalizedApp(app, lang);
        assert.ok(loc.name.trim().length > 0, `${app.id} (${lang}) missing name`);
        assert.ok(
          loc.tagline.trim().length > 0,
          `${app.id} (${lang}) missing tagline`
        );
        assert.ok(
          loc.description.trim().length > 0,
          `${app.id} (${lang}) missing description`
        );
        assert.ok(
          loc.categoryLabel.trim().length > 0,
          `${app.id} (${lang}) missing categoryLabel`
        );
        assert.ok(
          Array.isArray(loc.highlights) && loc.highlights.length > 0,
          `${app.id} (${lang}) missing highlights`
        );
        assert.ok(
          loc.requirements.trim().length > 0,
          `${app.id} (${lang}) missing requirements`
        );
        assert.ok(
          Array.isArray(loc.changelog) && loc.changelog.length > 0,
          `${app.id} (${lang}) missing changelog`
        );
      }
    });
  }
});
