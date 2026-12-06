import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LOCALES } from "./locales.ts";
import { GROUP_LANDING, MENU_GROUPS, NAV_ROUTES, href } from "./routes.ts";

/**
 * NO MENU HEADING IS A DEAD LINK, in any locale, on any screen.
 *
 * Walk on 9f8de40 (2026-12-05): `/en/practise` and `/en/learn`, the menu
 * headings' own words, answered 404. A heading is either a page that exists
 * or it is not drawn as a link; and its word typed as a URL lands somewhere.
 */

const APP = join("app", "[locale]");

/** A page for `segment`, looking through route groups such as `(list)`. */
function pageExists(segment: string): boolean {
  const dir = segment ? join(APP, ...segment.split("/")) : APP;
  if (!existsSync(dir)) return false;
  if (existsSync(join(dir, "page.tsx"))) return true;
  return readdirSync(dir, { withFileTypes: true }).some((e) => e.isDirectory() && /^\(.+\)$/.test(e.name) && existsSync(join(dir, e.name, "page.tsx")));
}

const config = readFileSync("next.config.mjs", "utf8");
const redirectTo = (group: string): { locales: string[]; destination: string } | null => {
  const m = config.match(new RegExp(`source:\\s*"/:locale\\(([^)]+)\\)/${group}",\\s*destination:\\s*"/:locale/([^"]+)"`));
  return m ? { locales: m[1]!.split("|"), destination: m[2]! } : null;
};

test("every page in the menu exists", () => {
  for (const route of NAV_ROUTES) assert.ok(pageExists(route.segment), `${route.key}: no page at /[locale]/${route.segment}`);
});

test("every menu heading is a page, or its URL redirects to a page of its group in every locale", () => {
  for (const group of MENU_GROUPS) {
    if (pageExists(group)) continue;
    const redirect = redirectTo(group);
    assert.ok(redirect, `/[locale]/${group} is neither a page nor redirected`);
    assert.deepEqual([...redirect.locales].sort(), [...LOCALES].sort(), `${group}: the redirect's locales drifted from LOCALES`);
    assert.equal(redirect.destination, GROUP_LANDING[group], `${group}: next.config.mjs and GROUP_LANDING disagree`);
    const landing = NAV_ROUTES.find((r) => r.segment === GROUP_LANDING[group]);
    assert.equal(landing?.group, group, `${group} lands on a page of another group`);
    assert.ok(pageExists(GROUP_LANDING[group]), `${group} lands on a missing page`);
  }
});

test("no shell component draws a heading that is not a page as a link", () => {
  const shell = join(APP, "_components", "shell");
  for (const file of ["header-nav.tsx", "menu-sheet.tsx", "site-footer.tsx", "site-header.tsx"]) {
    const source = readFileSync(join(shell, file), "utf8");
    assert.doesNotMatch(source, /href\(\s*locale\s*,\s*group\s*\)/, `${file} links a group heading`);
    for (const group of MENU_GROUPS) {
      if (pageExists(group)) continue;
      assert.doesNotMatch(source, new RegExp(`href\\(\\s*\\w+\\s*,\\s*"${group}"\\s*\\)`), `${file} links /${group}`);
      for (const locale of LOCALES) assert.ok(!source.includes(`"${href(locale, group)}"`), `${file} links ${href(locale, group)}`);
    }
  }
});
