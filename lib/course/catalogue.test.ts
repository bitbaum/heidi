import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_SITUATION_PACKS } from "../situations/active.ts";
import { CATALOGUE, statusOf } from "./catalogue.ts";
import { blueprints, readiness } from "./readiness.ts";
import { COURSES, offered } from "./registry.ts";

test("every course that can be served is in the catalogue, and the catalogue's ids follow the registry's rules", () => {
  for (const c of COURSES) assert.ok(CATALOGUE.some((k) => k.id === c.id && k.pack === c.pack && k.entry === c.entry), c.id);
  const ids = CATALOGUE.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]*$/, "lowercase, hyphenated, never a `/`");
  assert.equal(new Set(CATALOGUE.map((c) => c.pack)).size, CATALOGUE.length);
});

test("live is what the registry says, never what the catalogue claims", () => {
  // Registered and not `building` (de-ch is registered while it is built, and is not live).
  for (const c of CATALOGUE) assert.equal(statusOf(c) === "live", COURSES.some((k) => k.id === c.id && offered(k)), c.id);
  const unregistered = CATALOGUE.find((c) => !COURSES.some((k) => k.id === c.id)) ?? { ...CATALOGUE[0]!, id: "xx-yy", pack: "xx" };
  assert.equal(statusOf({ ...unregistered, status: "live" }), "planned");
});

test("all four national languages are planned", () => {
  for (const tag of ["de-CH", "fr-CH", "it-CH", "rm"]) assert.ok(CATALOGUE.some((c) => c.pack === tag), tag);
});

test("readiness counts what ships: the live course covers every blueprint, a planned one starts from none", () => {
  const all = readiness();
  const live = all.find((r) => r.course.id === "gsw-zh")!;
  assert.equal(live.pack, true);
  // Every blueprint of the live course's own domains; another course's domains
  // (Swiss Standard German's «settling-in») are that course's, and the live
  // course simply has none of them yet.
  const liveDomains = new Set(ALL_SITUATION_PACKS.filter((p) => p.variety === live.course.pack).map((p) => p.id));
  for (const d of live.situations.filter((d) => liveDomains.has(d.domain))) assert.deepEqual(d.missing, [], d.domain);
  const deCh = all.find((r) => r.course.id === "de-ch")!;
  assert.ok(deCh.situations.reduce((n, d) => n + d.have, 0) >= 14, "Swiss Standard German has its own scenes");
  const care = blueprints().get("care")!;
  assert.ok(care.has("handover") && care.has("night-check"));
  // Every catalogue course is registered by now; a planned one, if any, starts from none.
  for (const planned of all.filter((r) => !COURSES.some((k) => k.id === r.course.id))) {
    assert.equal(planned.pack, false);
    assert.equal(planned.situations.reduce((n, d) => n + d.have, 0), 0);
  }
  // Romansh is built: its pack ships, and its own first-steps scenes count, all had.
  const rm = all.find((r) => r.course.id === "rm")!;
  assert.equal(rm.pack, true);
  const own = rm.situations.find((d) => d.domain === "first-steps")!;
  assert.ok(own.have >= 4 && own.missing.length === 0);
  assert.ok(all.find((r) => r.course.id === "de-ch")!.ladders > 0, "the German ladders count for Swiss Standard German");
});

test("a course's own scenes are its own: never a gap in the default course, counted as its additions", () => {
  const reference = blueprints();
  for (const [, ids] of reference) for (const id of ids) assert.ok(typeof id === "string");
  const live = readiness().find((r) => r.course.id === "gsw-zh")!;
  for (const d of live.situations) assert.deepEqual(d.own, [], "the reference has no additions to itself");
  for (const r of readiness()) {
    for (const d of r.situations) {
      for (const id of d.own) assert.ok(!reference.get(d.domain)?.has(id), `${r.course.id}: ${id} counted twice`);
    }
  }
});
