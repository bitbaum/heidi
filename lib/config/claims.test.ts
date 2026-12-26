import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { de } from "../i18n/dictionaries/de.ts";
import { en } from "../i18n/dictionaries/en.ts";
import { PAPER } from "./paper.ts";
import { ROADMAP } from "./roadmap.ts";
import { CLAIMS, COMING, type ClaimPage } from "./claims.ts";
import { SECTORS } from "./sectors.ts";
import { NATIVE_RECORDINGS_EXIST } from "../pay/plan-cards.ts";

/**
 * X02: every registered claim names copy that exists, and evidence that
 * exists. Delete a test or a flow a claim rests on, and this fails until the
 * claim is re-tied or the copy is softened.
 */
const PAGES: readonly ClaimPage[] = ["home", "about", "method", "technology", "whitepaper", "roadmap", "organisations"];

const at = (dict: unknown, path: string): unknown => path.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), dict);
const nonEmpty = (value: unknown): boolean =>
  typeof value === "string" ? value.trim().length > 0 : Array.isArray(value) ? value.length > 0 : !!value && typeof value === "object" && Object.keys(value).length > 0;

test("every page X02 names has registered claims", () => {
  for (const page of PAGES) assert.ok(CLAIMS.some((c) => c.page === page), `${page} has no registered claim`);
});

test("every registered evidence file exists", () => {
  for (const claim of CLAIMS) {
    assert.ok(claim.evidence.length > 0, `${claim.key} rests on nothing`);
    for (const e of claim.evidence) assert.ok(existsSync(join(process.cwd(), e.path)), `${claim.key}: ${e.kind} ${e.path} is missing`);
  }
});

test("every claim names copy that exists, in German and English (the other locales are typed against German)", () => {
  for (const claim of CLAIMS) {
    const [config, id] = claim.key.split("#");
    if (id !== undefined) {
      if (config === "paper") for (const l of ["de", "en"] as const) assert.ok(PAPER[l].sections.some((s) => s.id === id), `paper#${id} (${l})`);
      else if (config === "roadmap") for (const l of ["de", "en"] as const) assert.ok(ROADMAP[l].buckets.some((b) => b.items.some((i) => i.id === id)), `roadmap#${id} (${l})`);
      else assert.fail(`unknown config page ${config}`);
      continue;
    }
    assert.ok(nonEmpty(at(en, claim.key)), `en: ${claim.key}`);
    assert.ok(nonEmpty(at(de, claim.key)), `de: ${claim.key}`);
  }
});

test("the claims softened on 2026-12-15 stay soft: no Bernese or Valais course is said to be in the making", () => {
  for (const dict of [en, de]) {
    for (const key of ["home.dialectBody", "about.lead", "meta.description"]) {
      const text = String(at(dict, key));
      assert.doesNotMatch(text, /Bernese and Valais German are being built|Berndeutsch und Walliserdeutsch sind im Aufbau/, key);
    }
  }
});

const onRoadmap = (id: string): boolean => (["de", "en"] as const).every((l) => ROADMAP[l].buckets.some((b) => b.items.some((i) => i.id === id)));

test("a claim about what is planned names a roadmap item that exists", () => {
  for (const claim of CLAIMS) if (claim.roadmap) assert.ok(onRoadmap(claim.roadmap), `${claim.key}: roadmap item ${claim.roadmap} is not on the roadmap`);
});

test("every «coming soon» in the copy is registered with its roadmap item", () => {
  const found: string[] = [];
  const walk = (node: unknown, path: string): void => {
    if (typeof node === "string") {
      if (/coming soon/i.test(node)) found.push(path);
    } else if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${path}.${i}`));
    else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
  };
  walk(en, "");
  const registered = new Map(COMING.map((c) => [c.key, c.roadmap]));
  for (const path of found) assert.ok(registered.has(path), `en ${path} says "coming soon" and is not in COMING with a roadmap item`);
  for (const [key, id] of registered) {
    assert.ok(found.includes(key), `COMING lists ${key}, which no longer says "coming soon": remove it`);
    assert.ok(onRoadmap(id), `${key}: roadmap item ${id} is not on the roadmap`);
  }
});

test("while no recordings by speakers exist, the method page does not say they do", () => {
  if (NATIVE_RECORDINGS_EXIST) return;
  for (const dict of [en, de]) {
    const lines = at(dict, "research.decisions") as string[];
    assert.ok(!lines.some((l) => /^(Real Zurich recordings|Echte Zürcher Aufnahmen)/.test(l)), "recordings are said to exist");
    assert.ok(!lines.some((l) => /is always one you have not heard|ist immer eine, die du nicht gehört hast/.test(l)), "the unfamiliar test voice is said to be how every test runs");
  }
});

test("the hospital page claims no clinical finding it has no source for", () => {
  // 2026-12-26: «a documented clinical risk» and «covered by nothing» stood
  // here with no source in the repository. A sector entry may carry such a
  // sentence only as `fact`, which has a `source`.
  const hospitals = JSON.stringify(SECTORS.find((s) => s.id === "hospitals"));
  assert.doesNotMatch(hospitals, /documented clinical risk|dokumentiertes klinisches Risiko|covered by nothing|gar nicht abgedeckt/);
});
