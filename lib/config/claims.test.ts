import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DEFAULT_MEASURED, checkClaims, developmentFromMarkdown, linkDevelopment, roadmapIndex, type Claim, type ClaimsRegister } from "@bitbaum/bip-kit";
import { de } from "../i18n/dictionaries/de.ts";
import { en } from "../i18n/dictionaries/en.ts";
import { METRICS_READ_ON } from "./investors.ts";
import { PAPER } from "./paper.ts";
import { ROADMAP } from "./roadmap.ts";

/**
 * THE CLAIMS REGISTER (X02) is `lib/config/claims.json`, and the check that
 * reads it is shared: `bip-claims check` (@bitbaum/bip-kit), which verify
 * runs as `check:claims`. It fails when a listed sentence is on no page any
 * more, when a proof is gone, when something planned names no item of
 * ROADMAP.md or one that has shipped, when a page says again what was taken
 * back, when a measured figure stands on a page without where and when it
 * was read, and when the «Coming soon» button is handed to a page without
 * its link to the roadmap. Until 2026-12-28 this file did all of that itself,
 * from `claims.ts`.
 *
 * What is left here is what only this product has, or what the shared check
 * cannot say yet:
 *
 *   - the seven pages X02 names each have a claim;
 *   - a claim rests on more than one code path and one test (`also`, with
 *     `limitation`: where the product says plainly what it does not do yet);
 *   - the words live at a dictionary path, in German too, or in a section of
 *     the paper or an item of the roadmap in both languages;
 *   - EVERY «coming soon» in the English copy is listed as planned, so a new
 *     one cannot be written without its roadmap item;
 *   - the two figures read by hand carry the day the investor page prints
 *     (`investors.test.ts` keeps their 60 days);
 *   - a file the list reads is still there.
 *
 * The last three tests change one thing on the real pages and expect the
 * shared check to say so: the list's patterns are this product's own, and a
 * pattern that stops matching checks nothing without anybody noticing.
 */
type Evidence = { kind: "flow" | "test" | "limitation"; path: string };
type Listed = Claim & { page: string; key: string; claim?: string; also?: Evidence[] };
const register = JSON.parse(readFileSync("lib/config/claims.json", "utf8")) as Omit<ClaimsRegister, "claims" | "pages" | "numbers"> & { claims: Listed[]; pages: string[]; numbers: NonNullable<ClaimsRegister["numbers"]> };
const CLAIMS = register.claims;

const PAGES = ["home", "about", "method", "technology", "whitepaper", "roadmap", "organisations"];

const at = (dict: unknown, path: string): unknown => path.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), dict);
const strings = (node: unknown): string[] => (typeof node === "string" ? [node] : node && typeof node === "object" ? Object.values(node).flatMap(strings) : []);

test("verify runs the shared check, and every file the list reads is there", () => {
  const scripts = (JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> }).scripts;
  assert.match(scripts["check:claims"] ?? "", /^bip-claims check --claims lib\/config\/claims\.json$/);
  for (const script of ["verify", "verify:main"]) assert.match(scripts[script] ?? "", /pnpm run check:claims/, `${script} does not run check:claims`);
  // The shared check says nothing when one of several named files is gone: it reads the rest.
  for (const page of register.pages) assert.ok(existsSync(page), `the list reads ${page}, which is not there`);
  // `measured` replaces the package's own patterns, so they are named again.
  assert.deepEqual(register.measured?.slice(0, DEFAULT_MEASURED.length), DEFAULT_MEASURED);
});

test("every page X02 names has registered claims", () => {
  for (const page of PAGES) assert.ok(CLAIMS.some((c) => c.page === page), `${page} has no registered claim`);
});

test("whatever else a claim rests on exists, and a claim that is not only planned rests on something", () => {
  for (const claim of CLAIMS) {
    for (const e of claim.also ?? []) assert.ok(existsSync(e.path), `${claim.key}: ${e.kind} ${e.path} is missing`);
    if (claim.state !== "planned") assert.ok(claim.proof?.path || claim.proof?.test, `${claim.key} rests on nothing`);
  }
});

test("every claim's words are at its key, in English as listed and in German (the other locales are typed against German)", () => {
  for (const claim of CLAIMS) {
    assert.ok(claim.say, `${claim.key} does not say which sentence it is`);
    const [config, id] = claim.key.split("#");
    let english: unknown;
    if (id === undefined) {
      english = at(en, claim.key);
      assert.ok(strings(at(de, claim.key)).some((s) => s.trim()), `de: ${claim.key}`);
    } else if (config === "paper") {
      english = PAPER.en.sections.find((s) => s.id === id);
      assert.ok(PAPER.de.sections.some((s) => s.id === id), `paper#${id} (de)`);
    } else if (config === "roadmap") {
      english = ROADMAP.en.buckets.flatMap((b) => b.items).find((i) => i.id === id);
      assert.ok(ROADMAP.de.buckets.some((b) => b.items.some((i) => i.id === id)), `roadmap#${id} (de)`);
      // The shared check holds a planned claim to its roadmap item, not one in progress.
      assert.equal(claim.roadmap, id, `${claim.key} names another roadmap item`);
    } else assert.fail(`unknown config page ${config}`);
    assert.ok(strings(english).some((s) => s.includes(claim.say ?? "")), `en: ${claim.key} no longer says "${claim.say}"`);
  }
});

test("every «coming soon» in the copy is listed as planned, with its roadmap item", () => {
  const found: { path: string; text: string }[] = [];
  const walk = (node: unknown, path: string): void => {
    if (typeof node === "string") {
      if (/coming soon/i.test(node)) found.push({ path, text: node });
    } else if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${path}.${i}`));
    else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
  };
  walk(en, "");
  for (const { path, text } of found) {
    const listed = CLAIMS.find((c) => c.key === path);
    assert.ok(listed, `en ${path} says "coming soon" and is not in claims.json as planned, with a roadmap item`);
    assert.equal(listed.state, "planned", `${path} says "coming soon" and is listed as ${listed.state}`);
    assert.ok(listed.roadmap, `${path} names no roadmap item`);
    assert.equal(listed.say, text, `${path}: the list has other words`);
  }
});

// Listed with the semicolon that ends the line: without it "= 500" would still be found in "= 5000".
const HAND_READ = /^(?:MERGED_CHANGES_READ|TESTS_READ_AT_LEAST) = \d+;$/;

test("the two figures read by hand are listed with the day the investor page prints", () => {
  const day = new Date(`${METRICS_READ_ON} UTC`).toISOString().slice(0, 10);
  const listed = register.numbers.filter((n) => HAND_READ.test(n.say));
  assert.equal(listed.length, 2, "merged changes and the number of tests");
  for (const n of listed) assert.equal(n.date, day, `${n.say} was read on ${METRICS_READ_ON}; the list says ${n.date}`);
});

// The real pages with one thing changed, through the shared check.
const pages = Object.fromEntries(register.pages.map((file) => [file, readFileSync(file, "utf8")]));
const roadmap = roadmapIndex(linkDevelopment(developmentFromMarkdown({ slug: "product", name: "product" }, { roadmap: readFileSync("ROADMAP.md", "utf8"), changelog: "" })));
const shared = (change: (file: string, text: string) => string = (_, text) => text): string[] =>
  checkClaims({ register, roadmap, pages: Object.fromEntries(Object.entries(pages).map(([file, text]) => [file, change(file, text)])), exists: (path) => existsSync(path) }).map((f) => `${f.file ?? ""}: ${f.say}`);

test("the pages as they are agree with the list", () => {
  assert.deepEqual(shared(), []);
});

test("the «Coming soon» button without its roadmap link, or with one to no item, is found", () => {
  const LINK = "#step-paid-plans";
  // Three places hand the button its words: two on the plans page, one on the gift page.
  assert.deepEqual(
    shared((_, text) => text.replaceAll(LINK, "")),
    ["app/[locale]/plans/page.tsx", "app/[locale]/plans/page.tsx", "app/[locale]/gift/page.tsx"].map((file) => `${file}: a "soon" label has no link to a roadmap item`),
  );
  assert.deepEqual(
    shared((file, text) => (file === "app/[locale]/gift/page.tsx" ? text.replace(LINK, "#step-paid-plan") : text)),
    ['app/[locale]/gift/page.tsx: a label points at "paid-plan", which is not on the roadmap'],
  );
});

test("a figure read by hand that changes without its entry in the list is found", () => {
  const merged = register.numbers.find((n) => n.say.startsWith("MERGED_CHANGES_READ"));
  assert.ok(merged);
  assert.deepEqual(
    shared((file, text) => (file === "lib/config/investors.ts" ? text.replace(merged.say, merged.say.replace(";", "0;")) : text)),
    [`: the list has the number "${merged.say}", which no page says`, `lib/config/investors.ts: says "${merged.say.replace(";", "0")}", a measured figure the list of numbers does not have`],
  );
});

test("a sentence that was taken back is found when it returns", () => {
  const back = (file: string, sentence: string) => shared((name, text) => (name === file ? `${text}\nconst again = "${sentence}";\n` : text));
  assert.deepEqual(back("lib/i18n/dictionaries/en.ts", "Real Zurich recordings, read by people who grew up there."), ['lib/i18n/dictionaries/en.ts: says ""Real Zurich recordings"; the list says recordingsBySpeakers is false']);
  assert.deepEqual(back("lib/i18n/dictionaries/de.ts", "Die Teststimme ist immer eine, die du nicht gehört hast."), ['lib/i18n/dictionaries/de.ts: says "ist immer eine, die du nicht gehört hast"; the list says recordingsBySpeakers is false']);
  assert.deepEqual(back("lib/config/sectors.ts", "A documented clinical risk."), ['lib/config/sectors.ts: says "documented clinical risk"; the list says sourceForAClinicalFinding is none in the repository']);
  assert.deepEqual(back("lib/i18n/dictionaries/en.ts", "Bernese and Valais German are being built."), ['lib/i18n/dictionaries/en.ts: says "Bernese and Valais German are being built"; the list says berneseAndValaisCourses is planned']);
});
