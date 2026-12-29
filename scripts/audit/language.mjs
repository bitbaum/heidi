/**
 * Check the text a visitor can actually read, including the site's chrome.
 * Use ROUTES=organisations to check just the organisation landing page.
 * BASE defaults to the local site. LOCALE narrows the audit to one locale.
 */
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { INDEXED_ROUTES } from "../../lib/i18n/routes.ts";
import { LOCALES } from "../../lib/i18n/locales.ts";

// Browser CI can pin the shared source while a registry release is pending.
const shared = process.env.LANGKIT_RENDERED_SOURCE;
const { collectRenderedText, findRenderedLanguageLeaks } = await import(
  shared ? pathToFileURL(shared).href : "@bitbaum/langkit/rendered"
);

const base = process.env.BASE ?? "http://localhost:3000";
const target = process.env.LOCALE;
const locales = target ? LOCALES.filter((locale) => locale === target) : LOCALES;
const segments = process.env.ROUTES
  ? process.env.ROUTES.split(",").map((segment) => segment.replace(/^\/+|\/+$/g, ""))
  : INDEXED_ROUTES.map((route) => route.segment);
const exceptions = Object.fromEntries(LOCALES.map((lang) => [
  `language-name-${lang}`,
  { lang, reason: "The language picker names each language in that language." },
]));

if (!locales.length || !segments.length) throw new Error("No routes or locales selected for the language audit.");

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const snapshotLocales = [...new Set([...locales, "de", "en"])];
  let failures = 0;
  for (const segment of segments) {
    const snapshots = [];
    for (const locale of snapshotLocales) {
      const path = `/${locale}${segment ? `/${segment}` : ""}`;
      const response = await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded" });
      if (!response?.ok()) {
        console.log(`${path}: HTTP ${response?.status() ?? "unavailable"}`);
        failures++;
        continue;
      }
      await page.locator("main h1").first().waitFor({ timeout: 10000 });
      snapshots.push({ locale, path, fragments: await page.evaluate(collectRenderedText) });
    }
    for (const { locale, path, fragments } of snapshots) {
      if (!locales.includes(locale)) continue;
      const findings = findRenderedLanguageLeaks(fragments, {
        locale,
        equivalents: locale === "gsw" ? ["de"] : [],
        exceptions,
        sources: snapshots.filter(({ locale: source }) => source === "de" || source === "en"),
      });
      const unique = [...new Map(findings.map((finding) => [finding.text, finding])).values()];
      if (unique.length) failures++;
      console.log(`${path}: ${unique.length} finding(s)`);
      for (const { kind, text, lang } of unique.slice(0, 6)) {
        console.log(`  ${kind} [${lang}]: ${text.slice(0, 180)}`);
      }
    }
  }
  process.exitCode = failures ? 1 : 0;
} finally {
  await browser.close();
}
