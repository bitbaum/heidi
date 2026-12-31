/**
 * Check the text a visitor can actually read, including the site's chrome.
 * Use ROUTES=organisations to check just the organisation landing page.
 * BASE defaults to the local site. LOCALE narrows the audit to one locale, or a few, comma separated.
 * COURSES=all walks the same routes once per open course (or name some, comma
 * separated): a learning page is another page in every course, and only the
 * default one was ever looked at.
 */
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { INDEXED_ROUTES } from "../../lib/i18n/routes.ts";
import { LOCALES } from "../../lib/i18n/locales.ts";
import { COURSE_COOKIE, selectableCourses } from "../../lib/course/choice.ts";
import { courseById } from "../../lib/course/registry.ts";
import { packOf } from "../../lib/variety/active.ts";

// Browser CI can pin the shared source while a registry release is pending.
const shared = process.env.LANGKIT_RENDERED_SOURCE;
const { collectRenderedText, findRenderedLanguageLeaks } = await import(
  shared ? pathToFileURL(shared).href : "@bitbaum/langkit/rendered"
);

const base = process.env.BASE ?? "http://localhost:3000";
const target = process.env.LOCALE?.split(",");
const locales = target ? LOCALES.filter((locale) => target.includes(locale)) : LOCALES;
const segments = process.env.ROUTES
  ? process.env.ROUTES.split(",").map((segment) => segment.replace(/^\/+|\/+$/g, ""))
  : INDEXED_ROUTES.map((route) => route.segment);
const exceptions = Object.fromEntries(LOCALES.map((lang) => [
  `language-name-${lang}`,
  { lang, reason: "The language picker names each language in that language." },
]));

exceptions.citation = { lang: "en", reason: "A published article keeps its own title and journal." };

const open = selectableCourses(true).map((course) => course.id);
const courses = process.env.COURSES === "all" ? open : process.env.COURSES ? process.env.COURSES.split(",") : [null];
for (const course of courses) if (course && !open.includes(course)) throw new Error(`No open course ${course}.`);

if (!locales.length || !segments.length) throw new Error("No routes or locales selected for the language audit.");

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
try {
  /** What a course teaches is its subject, not a leak: a fragment that DECLARES the course's language passes. */
  const readable = (fragments) => fragments.filter((f) => !/\bCC (BY|0)\b/.test(f.text)); // «Foto: …, CC BY-SA» is the same line in German and Italian.
  const taughtIn = (fragments, tag) => fragments.map((f) => (!f.exception && f.lang.toLowerCase() === tag.toLowerCase() ? { ...f, exception: "taught" } : f));
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const snapshotLocales = [...new Set([...locales, "de", "en"])];
  let failures = 0;
  for (const course of courses) for (const segment of segments) {
    if (course) await page.context().addCookies([{ name: COURSE_COOKIE, value: course, url: base }]);
    const snapshots = [];
    const tag = course ? packOf(courseById(course)).tag : null;
    for (const locale of snapshotLocales) {
      const path = `/${locale}${segment ? `/${segment}` : ""}`;
      const response = await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded" });
      if (!response?.ok()) {
        console.log(`${path}: HTTP ${response?.status() ?? "unavailable"}`);
        failures++;
        continue;
      }
      await page.locator("main h1").first().waitFor({ timeout: 10000 });
      snapshots.push({ locale, path, fragments: tag ? taughtIn(readable(await page.evaluate(collectRenderedText)), tag) : readable(await page.evaluate(collectRenderedText)) });
    }
    for (const { locale, path, fragments } of snapshots) {
      if (!locales.includes(locale)) continue;
      const findings = findRenderedLanguageLeaks(fragments, {
        locale,
        equivalents: locale === "gsw" ? ["de"] : [],
        exceptions: tag ? { ...exceptions, taught: { lang: tag, reason: "The words and lines the course teaches." } } : exceptions,
        sources: snapshots.filter(({ locale: source }) => source === "de" || source === "en"),
      });
      const unique = [...new Map(findings.map((finding) => [finding.text, finding])).values()];
      if (unique.length) failures++;
      console.log(`${course ? `${course} ` : ""}${path}: ${unique.length} finding(s)`);
      for (const { kind, text, lang } of unique.slice(0, 6)) {
        console.log(`  ${kind} [${lang}]: ${text.slice(0, 180)}`);
      }
    }
  }
  process.exitCode = failures ? 1 : 0;
} finally {
  await browser.close();
}
