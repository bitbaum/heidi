import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pageMetadata, ogImage } from "./seo.ts";
import { SITE_URL } from "./site.ts";
import { LOCALES, LOCALE_TAGS } from "../i18n/locales.ts";

/**
 * What was live: `/en/practice` declared `/en` as its canonical and og:url,
 * every hreflang pointed at a locale home, and no page had a share image.
 */
describe("pageMetadata", () => {
  const meta = pageMetadata("en", "practice", { title: "Practice" });

  test("canonical and og:url are the page, not the locale home", () => {
    assert.equal(meta.alternates?.canonical, `${SITE_URL}/en/practice`);
    assert.equal((meta.openGraph as { url?: string }).url, `${SITE_URL}/en/practice`);
  });

  test("hreflang names the same page in every language, and an x-default", () => {
    const languages = meta.alternates?.languages as Record<string, string>;
    for (const l of LOCALES) assert.equal(languages[LOCALE_TAGS[l]], `${SITE_URL}/${l}/practice`);
    assert.equal(languages["x-default"], `${SITE_URL}/de/practice`);
  });

  test("the share image is absolute and in the page's language, on both cards", () => {
    for (const l of LOCALES) {
      const page = pageMetadata(l, "practice", { title: "Practice" });
      assert.equal(ogImage(l).url, `${SITE_URL}/${l}/share-card`);
      assert.deepEqual((page.openGraph as { images: unknown[] }).images, [ogImage(l)]);
      assert.deepEqual((page.twitter as { images: unknown[] }).images, [ogImage(l).url]);
    }
  });

  test("a personal page is self-canonical, unlisted and without hreflang", () => {
    const personal = pageMetadata("fr", "settings", { noindex: true });
    assert.equal(personal.alternates?.canonical, `${SITE_URL}/fr/settings`);
    assert.equal(personal.alternates?.languages, undefined);
    assert.deepEqual(personal.robots, { index: false, follow: false });
  });

  test("a private address is written nowhere, and does not inherit the home's", () => {
    const secret = pageMetadata("de", null);
    assert.deepEqual(secret.alternates, {});
    assert.equal((secret.openGraph as { url?: string }).url, undefined);
    assert.deepEqual(secret.robots, { index: false, follow: false });
  });

  test("hreflang lists only the languages a page exists in", () => {
    const essay = pageMetadata("ru", "essays/x", { locales: ["de", "en"], canonicalLocale: "de" });
    assert.deepEqual(Object.keys(essay.alternates?.languages ?? {}).sort(), [LOCALE_TAGS.de, LOCALE_TAGS.en, "x-default"].sort());
    assert.equal(essay.alternates?.canonical, `${SITE_URL}/de/essays/x`);
  });
});

/**
 * A page without a title of its own shows the home page's in the tab, in the
 * history and in a shared link: «Heidi — Schweizerdeutsch verstehen» over a
 * failed sign-in and over the unsubscribe page was live.
 */
describe("every page names itself", () => {
  const pages: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name === "page.tsx") pages.push(path);
    }
  };
  walk(join(process.cwd(), "app", "[locale]"));

  /** Pages that draw nothing of their own: a redirect to the page's new address, and the catch-all that answers 404. */
  const NO_SCREEN = ["portal/page.tsx", "[...rest]/page.tsx", "pass/page.tsx", "[locale]/lessons/page.tsx"];
  /** The home page: signed out its title IS the site's; signed in it names the personal page itself. */
  const HOME = join("app", "[locale]", "page.tsx");

  test("there are pages to check", () => assert.ok(pages.length > 30));

  for (const file of pages) {
    const name = file.slice(process.cwd().length + 1);
    if (NO_SCREEN.some((n) => name.endsWith(n))) continue;
    test(name, () => {
      const code = readFileSync(file, "utf8");
      if (name === HOME) return assert.match(code, /generateMetadata[\s\S]*portalTitle/);
      assert.match(code, /(pageMetadata|manageMetadata)\(/, "no metadata of its own: it inherits the home page's");
      assert.doesNotMatch(code, /pageMetadata\([^,()]+,[^,()]+\)/, "metadata without a title: the tab shows the home page's");
    });
  }
});
