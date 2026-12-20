import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { escapeJsonLd, sanitizeRichHtml } from "./sanitizeHtml.js";

describe("sanitizeRichHtml", () => {
  it("removes script tags and onerror handlers", () => {
    const dirty = `<p>Hello</p><script>alert(1)</script><img src="x" onerror="alert(1)">`;
    const clean = sanitizeRichHtml(dirty);
    assert.equal(clean.includes("<script"), false);
    assert.equal(clean.includes("onerror"), false);
    assert.equal(clean.includes("Hello"), true);
  });
});

describe("escapeJsonLd", () => {
  it("escapes angle brackets in JSON-LD", () => {
    const encoded = escapeJsonLd({ name: "</script><script>alert(1)</script>" });
    assert.equal(encoded.includes("<"), false);
    assert.equal(encoded.includes("\\u003c"), true);
  });
});
