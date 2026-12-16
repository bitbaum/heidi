import { test } from "node:test";
import assert from "node:assert/strict";
import { sourceOf, violationsOf } from "./csp-report.ts";

test("the old report-uri shape keeps the rule and the host, never the path", () => {
  const body = JSON.stringify({
    "csp-report": {
      "document-uri": "https://fragheidi.ch/de/chat?q=my+secret",
      "violated-directive": "script-src-elem",
      "blocked-uri": "https://evil.example/x.js?token=abc",
    },
  });
  assert.deepEqual(violationsOf(body), [{ directive: "script-src-elem", source: "evil.example" }]);
});

test("the Reporting API shape, and inline/eval/data keywords", () => {
  const body = JSON.stringify([
    { type: "csp-violation", body: { effectiveDirective: "script-src", blockedURL: "inline" } },
    { type: "csp-violation", body: { effectiveDirective: "img-src", blockedURL: "data" } },
    { type: "deprecation", body: { id: "x" } },
  ]);
  assert.deepEqual(violationsOf(body), [
    { directive: "script-src", source: "inline" },
    { directive: "img-src", source: "data" },
  ]);
});

test("browser extensions are the reader's, not Heidi's, and garbage is nothing", () => {
  assert.equal(sourceOf("chrome-extension://abcdef/inject.js"), null);
  assert.equal(sourceOf("moz-extension://x"), null);
  assert.deepEqual(violationsOf("not json"), []);
  assert.deepEqual(violationsOf(JSON.stringify({ "csp-report": { "violated-directive": "<script>", "blocked-uri": "x" } })), []);
});

test("a flood in one body is cut to five", () => {
  const one = { type: "csp-violation", body: { effectiveDirective: "img-src", blockedURL: "https://a.example/" } };
  assert.equal(violationsOf(JSON.stringify(Array(50).fill(one))).length, 5);
});
