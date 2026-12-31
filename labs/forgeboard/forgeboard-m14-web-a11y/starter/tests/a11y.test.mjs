import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { contrastRatio, meetsAaNormal } from "../src/audit.mjs";

const html = fs.readFileSync(new URL("../src/checkout.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../src/checkout.css", import.meta.url), "utf8");

test("checkout has skip-link, main landmark, alert summary, and labelled controls", () => {
  assert.match(html, /href="#main-content"/);
  assert.match(html, /<main\s+id="main-content"/);
  assert.match(html, /id="error-summary"[^>]*role="alert"|role="alert"[^>]*id="error-summary"/);
  assert.match(html, /<label\s+for="card-name"/);
  assert.match(html, /aria-describedby="card-err"/);
  assert.match(html, /<dialog[^>]*aria-labelledby="help-title"/);
  assert.match(html, /class="icon-close"[^>]*aria-label="|aria-label="[^"]+"[^>]*class="icon-close"/);
});

test("CSS preserves visible focus and respects prefers-reduced-motion", () => {
  assert.doesNotMatch(css, /outline\s*:\s*(none|0)/i);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion\s*:\s*reduce/);
});

test("WCAG 2.2 contrast calculation passes AA normal text pairs and rejects low contrast", () => {
  const bw = contrastRatio("#000000", "#ffffff");
  assert.ok(bw >= 20.9 && bw <= 21.1, "black on white should be 21:1, got " + bw);
  assert.equal(meetsAaNormal("#111827", "#ffffff"), true);
  assert.equal(meetsAaNormal("#9ca3af", "#ffffff"), false);
});
