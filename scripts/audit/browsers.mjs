#!/usr/bin/env node
/**
 * The main pages in the engines that are not Chromium.
 *
 * Every other browser check here runs Chromium (responsive, overlays,
 * speaking), and so does the fleet's post-deploy phone check. A learner on an
 * iPhone is on WebKit whatever browser icon they tap, and Firefox is the third
 * engine. A defect only one of them has (a missing API, a stricter parser, a
 * layout difference) reaches production through every check we run.
 *
 * Per engine, per page, at a phone's width, this fails on:
 *   - an uncaught script error (`pageerror`);
 *   - a request to this site that fails or answers 5xx;
 *   - sideways scroll (the document wider than the screen);
 *   - a page with no heading drawn (it rendered nothing useful).
 * Console noise is NOT counted: each engine words and grades its own
 * messages, and the checks above are what a reader would notice.
 *
 *   BASE=http://127.0.0.1:3000 node scripts/audit/browsers.mjs
 *   BROWSERS=webkit LOCALES=de,ru node scripts/audit/browsers.mjs
 */
import { chromium, firefox, webkit } from "playwright";
import { refuseProduction } from "../lib/production-guard.mjs";
import { answeredCourse } from "./visitor.mjs";

const BASE = (process.env.BASE ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const ENGINES = { chromium, firefox, webkit };
const BROWSERS = (process.env.BROWSERS ?? "webkit,firefox").split(",").map((s) => s.trim()).filter(Boolean);
const LOCALES = (process.env.LOCALES ?? "de").split(",").map((s) => s.trim()).filter(Boolean);

/** The journeys a first visit takes, and the pages with the most moving parts. */
const PATHS = [
  "", "/chat", "/listen", "/vocabulary", "/situations", "/situations/handover",
  "/grammar/no-preterite", "/practice", "/speaking", "/progress", "/settings",
  "/plans", "/privacy",
];

const refusal = refuseProduction(BASE, process.env);
if (refusal) {
  console.error(refusal);
  process.exit(2);
}

/** Whether a failed request is one a reader would notice (not a navigation's own cancelled prefetch). */
function noticeable(failure) {
  return !/abort|cancel|NS_BINDING_ABORTED|ERR_ABORTED|interrupted/i.test(failure ?? "");
}

const problems = [];
let measured = 0;
for (const name of BROWSERS) {
  const engine = ENGINES[name];
  if (!engine) {
    console.error(`unknown browser ${name}: one of ${Object.keys(ENGINES).join(", ")}`);
    process.exit(2);
  }
  // CHROMIUM: a Chromium binary for a local dry run, as the other audits take it.
  const browser = await engine.launch(name === "chromium" && process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, ...(name === "firefox" ? {} : { isMobile: true }) });
  await answeredCourse(context);
  for (const locale of LOCALES) {
    for (const path of PATHS) {
      const url = `${BASE}/${locale}${path}`;
      const page = await context.newPage();
      const found = [];
      page.on("pageerror", (e) => found.push(`script error: ${e.message.split("\n")[0].slice(0, 200)}`));
      page.on("requestfailed", (r) => {
        if (r.url().startsWith(BASE) && noticeable(r.failure()?.errorText)) found.push(`request failed: ${r.url().slice(BASE.length)} (${r.failure()?.errorText})`);
      });
      page.on("response", (r) => {
        if (r.url().startsWith(BASE) && r.status() >= 500) found.push(`HTTP ${r.status()}: ${r.url().slice(BASE.length)}`);
      });
      try {
        const response = await page.goto(url, { waitUntil: "load", timeout: 45_000 });
        if (!response || response.status() >= 400) found.push(`page answered ${response?.status() ?? "nothing"}`);
        await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
        await page.waitForTimeout(800);
        const seen = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          headings: document.querySelectorAll("h1, h2").length,
        }));
        if (seen.overflow > 1) found.push(`sideways scroll: ${seen.overflow}px wider than the screen`);
        if (seen.headings === 0) found.push("no heading drawn");
      } catch (err) {
        found.push(`did not load: ${err instanceof Error ? err.message.split("\n")[0] : err}`);
      }
      await page.close();
      measured++;
      for (const f of found) problems.push(`${name} /${locale}${path}: ${f}`);
      console.log(`${found.length ? "✗" : "✓"} ${name} /${locale}${path}${found.length ? `\n    ${found.join("\n    ")}` : ""}`);
    }
  }
  await browser.close();
}

console.log(`\nbrowsers: ${measured} pages measured in ${BROWSERS.join(", ")}, ${problems.length} problem(s)`);
process.exit(problems.length ? 1 : 0);
