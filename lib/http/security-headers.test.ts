import { test } from "node:test";
import assert from "node:assert/strict";
import { CSP_REPORT_GROUP, CSP_REPORT_PATH, contentSecurityPolicy, securityHeaders } from "./security-headers.mjs";
import nextConfig from "../../next.config.mjs";

const byName = (list: { key: string; value: string }[]) => Object.fromEntries(list.map((h) => [h.key.toLowerCase(), h.value]));

test("every response carries the enforced headers, and the CSP only reports", () => {
  const h = byName(securityHeaders());
  assert.match(h["strict-transport-security"]!, /max-age=63072000; includeSubDomains/);
  assert.equal(h["x-content-type-options"], "nosniff");
  assert.equal(h["referrer-policy"], "strict-origin-when-cross-origin");
  assert.equal(h["x-frame-options"], "DENY");
  assert.match(h["permissions-policy"]!, /microphone=\(self\)/, "speaking and dictation need the microphone");
  assert.ok(h["content-security-policy-report-only"], "report-only until a week of reports is clean");
  assert.equal(h["content-security-policy"], undefined, "an enforced CSP is a separate, later decision");
});

test("the policy closes plugins, <base>, foreign forms and framing, and says where to report", () => {
  const csp = contentSecurityPolicy();
  for (const rule of ["object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "default-src 'self'"]) {
    assert.ok(csp.includes(rule), rule);
  }
  assert.ok(csp.endsWith(`report-uri ${CSP_REPORT_PATH}; report-to ${CSP_REPORT_GROUP}`));
  assert.ok(!/\bhttp:/.test(csp), "never plain http");
});

test("next.config sends them on every path and no longer names the framework", async () => {
  assert.equal(nextConfig.poweredByHeader, false);
  const rules = await (nextConfig as { headers: () => Promise<{ source: string; headers: { key: string }[] }[]> }).headers();
  const all = rules.find((r) => r.source === "/:path*");
  assert.ok(all, "one rule for every path, pages and API alike");
  assert.ok(all.headers.some((h) => h.key === "Strict-Transport-Security"));
});

test("reports go out of band: a failed report is never a console error on the page", () => {
  const h = byName(securityHeaders());
  // With report-to and its endpoint, Chrome ignores report-uri and sends
  // reports itself. A failed report-uri POST is a page console error, and the
  // fleet's phone check rolled #529 back for exactly one of those.
  assert.equal(h["reporting-endpoints"], `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"`);
  assert.match(h["content-security-policy-report-only"]!, new RegExp(`report-to ${CSP_REPORT_GROUP}`));
});

test("the scripts the layout loads are allowed, so a normal page reports nothing", async () => {
  const { readFile } = await import("node:fs/promises");
  const layout = await readFile(new URL("../../app/[locale]/layout.tsx", import.meta.url), "utf8");
  const scriptSrc = contentSecurityPolicy().split("; ").find((d) => d.startsWith("script-src "))!;
  for (const [, src] of layout.matchAll(/<Script[^>]*?\bsrc="(https:\/\/[^"/]+)/g)) {
    assert.ok(scriptSrc.includes(src!), `${src} is loaded by the layout but not in script-src`);
  }
});
