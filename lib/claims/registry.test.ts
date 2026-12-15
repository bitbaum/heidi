import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { de } from "../i18n/dictionaries/de.ts";
import { en } from "../i18n/dictionaries/en.ts";
import { PAPER } from "../config/paper.ts";
import { ROADMAP } from "../config/roadmap.ts";
import { CLAIMS, type ClaimPage } from "./registry.ts";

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
