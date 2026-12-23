import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { MANAGE_TABS, placeOf, TABS } from "./frame.ts";

const APP = join("app", "[locale]");

/** Every page below a locale, as path segments; `[id]` stays as written. */
function pages(dir: string, at: string[] = []): string[][] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) {
      if (e.name === "_components" || e.name.startsWith("[...")) return [];
      return pages(join(dir, e.name), /^\(.+\)$/.test(e.name) ? at : [...at, e.name]);
    }
    return e.name === "page.tsx" ? [at] : [];
  });
}

const all = pages(APP).map((p) => p.join("/"));

test("every button at the foot opens a page, and none of them has a way back", () => {
  for (const tab of TABS) {
    assert.ok(all.includes(tab.segment), `${tab.id}: no page at /${tab.segment}`);
    const place = placeOf(tab.segment);
    assert.ok(place.frame === "app" && place.tab === tab.id && place.back === null, `${tab.id} is not its own root`);
  }
  for (const tab of MANAGE_TABS) assert.ok(existsSync(join(APP, "manage", tab, "page.tsx")), `manage/${tab} is missing`);
});

test("the way back always leads to a page that exists", () => {
  for (const page of all) {
    const place = placeOf(page);
    if (place.frame !== "app" || place.back === null) continue;
    assert.ok(all.includes(place.back), `/${page} goes back to /${place.back}, which is no page`);
    assert.notEqual(place.back, page, `/${page} goes back to itself`);
  }
});

test("what an outsider opens from a link keeps the website's header", () => {
  for (const page of ["investors/abc", "org/join/x", "situations/review", "invite/x"]) assert.equal(placeOf(page).frame, "site", page);
  for (const page of ["situations", "org/7", "plans"]) assert.equal(placeOf(page).frame, "app", page);
});

test("deep screens go up one level", () => {
  const back = (p: string) => { const x = placeOf(p); return x.frame === "app" ? x.back : "site"; };
  assert.equal(back("situations/handover/lines"), "situations/handover");
  assert.equal(back("situations/handover"), "situations");
  assert.equal(back("situations"), "practice");
  assert.equal(back("groups/7"), "together");
  assert.equal(back("settings"), "me");
  assert.equal(back("chat/7"), null);
  assert.equal(back("manage"), "me");
  assert.equal(back("manage/quality"), "manage/more");
  assert.equal(back("manage/money/deadlines"), "manage/money");
  assert.equal(back("manage/inbox"), null);
});
