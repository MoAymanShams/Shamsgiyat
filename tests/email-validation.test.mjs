import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getEmailErrorMessage,
  isDisposableEmail,
  isValidEmailFormat,
  normalizeEmail,
  suggestEmailTypo,
  validateEmailBasic,
} from "../src/lib/email-validation.ts";

describe("normalizeEmail", () => {
  it("trims whitespace, removes invisible chars, lowercases domain, strips trailing dots", () => {
    assert.equal(normalizeEmail("  \u200Balex@GMAIL.COM... "), "alex@gmail.com");
    assert.equal(normalizeEmail("\uFEFFuser@Outlook.Com"), "user@outlook.com");
    assert.equal(normalizeEmail("User@Sub.Example.Org."), "User@sub.example.org");
  });
});

describe("isValidEmailFormat", () => {
  it("accepts valid email addresses", () => {
    assert.equal(isValidEmailFormat("alex@gmail.com"), true);
    assert.equal(isValidEmailFormat("first.last+tag@sub.domain.co"), true);
  });

  it("rejects malformed or overlong email addresses", () => {
    assert.equal(isValidEmailFormat(""), false);
    assert.equal(isValidEmailFormat("not-an-email"), false);
    assert.equal(isValidEmailFormat("a@b@gmail.com"), false);
    assert.equal(isValidEmailFormat(".alex@gmail.com"), false);
    assert.equal(isValidEmailFormat("alex.@gmail.com"), false);
    assert.equal(isValidEmailFormat("al..ex@gmail.com"), false);
    assert.equal(isValidEmailFormat("alex@localhost"), false);
    assert.equal(isValidEmailFormat("alex@domain.a"), false);
    assert.equal(isValidEmailFormat("alex@-bad.com"), false);
    assert.equal(isValidEmailFormat("a".repeat(65) + "@gmail.com"), false);
    assert.equal(isValidEmailFormat("a".repeat(250) + "@gmail.com"), false);
  });
});

describe("isDisposableEmail", () => {
  it("rejects disposable domains and their subdomains", () => {
    assert.equal(isDisposableEmail("a@mailinator.com"), true);
    assert.equal(isDisposableEmail("a@sub.mailinator.com"), true);
    assert.equal(isDisposableEmail("a@yopmail.com"), true);
  });

  it("rejects RFC 2606 / 6761 reserved domains, subdomains, and TLDs", () => {
    assert.equal(isDisposableEmail("a@example.com"), true);
    assert.equal(isDisposableEmail("a@foo.example.com"), true);
    assert.equal(isDisposableEmail("a@app.test"), true);
    assert.equal(isDisposableEmail("a@host.invalid"), true);
    assert.equal(isDisposableEmail("a@my.localhost"), true);
    assert.equal(isDisposableEmail("a@box.local"), true);
  });

  it("allows legitimate providers", () => {
    assert.equal(isDisposableEmail("a@gmail.com"), false);
    assert.equal(isDisposableEmail("a@outlook.com"), false);
    assert.equal(isDisposableEmail("a@mail.com"), false);
  });
});

describe("suggestEmailTypo", () => {
  it("does not flag legitimate providers or short corporate domains", () => {
    assert.equal(suggestEmailTypo("alex@gmail.com"), null);
    assert.equal(suggestEmailTypo("alex@mail.com"), null);
    assert.equal(suggestEmailTypo("alex@me.com"), null);
    assert.equal(suggestEmailTypo("alex@mtn.com"), null);
  });

  it("suggests corrections for common typos and transpositions", () => {
    assert.equal(suggestEmailTypo("alex@gmial.com"), "alex@gmail.com");
    assert.equal(suggestEmailTypo("alex@gmail.cm"), "alex@gmail.com");
    assert.equal(suggestEmailTypo("alex@hotmial.com"), "alex@hotmail.com");
    assert.equal(suggestEmailTypo("alex@outlok.com"), "alex@outlook.com");
    assert.equal(suggestEmailTypo("alex@yhaoo.com"), "alex@yahoo.com");
    assert.equal(suggestEmailTypo("alex@icloud.con"), "alex@icloud.com");
  });
});

describe("validateEmailBasic & getEmailErrorMessage", () => {
  it("returns structured codes and localized Arabic/English messages", () => {
    assert.equal(validateEmailBasic("a@gmail.com"), null);
    assert.equal(validateEmailBasic("bad"), "invalid_format");
    assert.equal(validateEmailBasic("a@yopmail.com"), "disposable");

    assert.ok(getEmailErrorMessage("invalid_format", true)?.includes("صيغة"));
    assert.ok(getEmailErrorMessage("disposable", true)?.includes("المؤقتة"));
    assert.ok(getEmailErrorMessage("no_mx", false)?.includes("domain"));
    assert.equal(getEmailErrorMessage(undefined, true), null);
  });
});
