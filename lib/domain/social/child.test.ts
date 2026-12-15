import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { navGroups } from "../../i18n/routes.ts";
import { decodeProfile } from "../profile/profile.ts";
import { adultGate } from "../exchange/age.ts";
import { adultNow } from "../stammtisch/store.ts";
import { ADULT_NAV_GROUP, ADULT_SOCIAL_SEGMENTS, isChildProfile, mayOpen, menuFor } from "./child.ts";

/**
 * X01: A CHILD PROFILE CANNOT REACH ADULT SOCIAL SURFACES. Neither the menu
 * nor the home page offers them, every page under them is closed, and the
 * server's adult gate refuses a child whatever the browser says.
 */
const NOW = Date.parse("2026-12-15T10:00:00Z");
const APP = join(process.cwd(), "app", "[locale]");

test("the child flag is kept only as true", () => {
  const at = "2026-12-15T10:00:00.000Z";
  assert.equal(isChildProfile(decodeProfile(JSON.stringify({ at, child: true }))), true);
  assert.equal(isChildProfile(decodeProfile(JSON.stringify({ at, child: "yes" }))), false);
  assert.equal(isChildProfile(decodeProfile(JSON.stringify({ at }))), false);
  assert.equal(isChildProfile(null), false);
});

test("a child's menu has no adult social heading and no adult social route; an adult's is unchanged", () => {
  const all = navGroups();
  assert.ok(all.some((g) => g.group === ADULT_NAV_GROUP), "the menu has a «together» heading to hide");
  const child = menuFor(all, true);
  assert.equal(child.some((g) => g.group === ADULT_NAV_GROUP), false);
  for (const g of child) for (const r of g.routes) assert.equal(mayOpen(r.segment, true), true, `${r.segment} is offered to a child`);
  assert.deepEqual(menuFor(all, false), all);
  // Every route under «together» is an adult social surface, so hiding the heading hides nothing else.
  for (const r of all.find((g) => g.group === ADULT_NAV_GROUP)!.routes) assert.equal(mayOpen(r.segment, true), false, r.segment);
});

test("no adult social path opens on a child's profile; learning paths do", () => {
  for (const path of ["stammtisch", "stammtisch/exchange", "stammtisch/tutors", "stammtisch/abc", "groups/1", "join/token", "play", "play/c/abc", "play/host"]) {
    assert.equal(mayOpen(path, true), false, path);
    assert.equal(mayOpen(path, false), true, path);
  }
  for (const path of ["", "practice", "chat", "listen", "profile", "playlist"]) assert.equal(mayOpen(path, true), true, path);
});

test("every adult social segment is a real page whose layout closes it on a child's profile", () => {
  for (const segment of ADULT_SOCIAL_SEGMENTS) {
    const layout = join(APP, segment, "layout.tsx");
    assert.ok(existsSync(layout), `${segment} has no layout`);
    assert.match(readFileSync(layout, "utf8"), /<AdultOnly\b/, `${segment}'s layout does not close it`);
  }
  // The home page's section about them, and the list where groups are found.
  assert.match(readFileSync(join(APP, "home-view.tsx"), "utf8"), /<HideForChild>\s*<TogetherSection/);
  assert.match(readFileSync(join(APP, "_components", "groups", "group-list.tsx"), "utf8"), /if \(child\) return null;/);
});

test("the server half: a child cannot pass the adult gate the Stammtisch, groups and the exchange ask", () => {
  assert.deepEqual(adultGate({ born: "2014-05-01", adult: true }, NOW), { ok: false, error: "minor" });
  assert.equal(adultGate({ born: "1990-05-01", adult: true }, NOW).ok, true);
  // A statement without a date of birth (a row from before X01) is not enough any more.
  assert.equal(adultNow({ adultAt: NOW - 1000, born: null }, NOW), false);
  assert.equal(adultNow({ adultAt: NOW - 1000, born: "2014-05-01" }, NOW), false);
  assert.equal(adultNow({ adultAt: NOW - 1000, born: "1990-05-01" }, NOW), true);
  assert.equal(adultNow({ adultAt: null, born: "1990-05-01" }, NOW), false);
});
