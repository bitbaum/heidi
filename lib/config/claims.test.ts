import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { checkClaims, developmentFromMarkdown, linkDevelopment, roadmapIndex, type Claim, type ClaimState, type ClaimsRegister } from "@bitbaum/bip-kit";
import { de } from "../i18n/dictionaries/de.ts";
import { en } from "../i18n/dictionaries/en.ts";
import { METRICS_MAX_AGE_DAYS, METRICS_READ_ON } from "./investors.ts";
import { PAPER } from "./paper.ts";
import { ROADMAP } from "./roadmap.ts";

/**
 * THE CLAIMS REGISTER (X02) is `lib/config/claims.json`, and the check that
 * reads it is shared: `bip-claims check` (@bitbaum/bip-kit), which verify
 * runs as `check:claims`. It fails when a listed sentence is on no page any
 * more, when a proof is gone, when a claim names a roadmap item that is not
 * in ROADMAP.md, or a planned one an item that has shipped, when a page says
 * again what was taken back, when a measured figure stands on a page without
 * where and when it was read or is older than the list lets it stand, when a
 * page says «coming soon» outside the sentence of a planned claim, when the
 * «Coming soon» button is handed to a page without its link to the roadmap,
 * and when a file the list reads is gone. Until 2026-12-28 this file did
 * most of that itself, from `claims.ts`.
 *
 * What is left here is what only this product has, or what the shared check
 * cannot say:
 *
 *   - the seven pages X02 names each have a claim;
 *   - a `limitation` (where the product says plainly what it does not do
 *     yet) and the work behind something planned exist, and a preview rests
 *     on work: the shared check asks for a proof only of what works;
 *   - the words live at a dictionary path, in the other language too, or in
 *     a section of the paper or an item of the roadmap in both languages: the
 *     shared check finds a sentence on any page, and does not know its place;
 *   - EVERY «coming soon» in the English and the German copy is listed as
 *     planned AT ITS KEY: the shared check is content once the words stand in
 *     some planned claim, so the «Coming soon» that is listed would cover a
 *     second one written somewhere else;
 *   - a claim on a roadmap item wears the state its section of ROADMAP.md
 *     implies (the owner, 2026-12-28): the shared check reads from a
 *     ROADMAP.md only whether an item has shipped;
 *   - the two figures read by hand carry the day the investor page prints
 *     and the age `investors.ts` gives its reason for.
 *
 * The last tests change one thing on the real pages and expect the shared
 * check to say so: the list's patterns are this product's own, and a pattern
 * that stops matching checks nothing without anybody noticing.
 */
type Evidence = { kind: "flow" | "test" | "limitation"; path: string };
type Listed = Claim & { page: string; key: string; language?: "de"; claim?: string; also?: Evidence[] };
const register = JSON.parse(readFileSync("lib/config/claims.json", "utf8")) as Omit<ClaimsRegister, "claims" | "pages" | "numbers" | "promiseWords"> & {
  claims: Listed[];
  pages: string[];
  numbers: NonNullable<ClaimsRegister["numbers"]>;
  promiseWords: Record<"en" | "de", string[]>;
};
const CLAIMS = register.claims;
const DICTIONARIES = { en, de };

const PAGES = ["home", "about", "method", "technology", "whitepaper", "roadmap", "organisations"];

const at = (dict: unknown, path: string): unknown => path.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), dict);
const strings = (node: unknown): string[] => (typeof node === "string" ? [node] : node && typeof node === "object" ? Object.values(node).flatMap(strings) : []);

const linked = linkDevelopment(developmentFromMarkdown({ slug: "product", name: "product" }, { roadmap: readFileSync("ROADMAP.md", "utf8"), changelog: "" }));

test("verify runs the shared check", () => {
  const scripts = (JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> }).scripts;
  assert.match(scripts["check:claims"] ?? "", /^bip-claims check --claims lib\/config\/claims\.json$/);
  for (const script of ["verify", "verify:main"]) assert.match(scripts[script] ?? "", /pnpm run check:claims/, `${script} does not run check:claims`);
});

test("every page X02 names has registered claims", () => {
  for (const page of PAGES) assert.ok(CLAIMS.some((c) => c.page === page), `${page} has no registered claim`);
});

test("whatever else a claim rests on exists, and a preview rests on work that exists", () => {
  for (const claim of CLAIMS) {
    for (const e of claim.also ?? []) assert.ok(existsSync(e.path), `${claim.key}: ${e.kind} ${e.path} is missing`);
    if (claim.state === "preview") assert.ok([claim.proof?.path, claim.proof?.test].flat().some(Boolean), `${claim.key} is in progress and rests on nothing`);
  }
});

test("every claim's words are at its key, in its language as listed and in the other one (the other locales are typed against German)", () => {
  for (const claim of CLAIMS) {
    assert.ok(claim.say, `${claim.key} does not say which sentence it is`);
    const language = claim.language ?? "en";
    const other = language === "en" ? "de" : "en";
    const [config, id] = claim.key.split("#");
    let words: unknown;
    if (id === undefined) {
      words = at(DICTIONARIES[language], claim.key);
      assert.ok(strings(at(DICTIONARIES[other], claim.key)).some((s) => s.trim()), `${other}: ${claim.key}`);
    } else if (config === "paper") {
      words = PAPER[language].sections.find((s) => s.id === id);
      assert.ok(PAPER[other].sections.some((s) => s.id === id), `paper#${id} (${other})`);
    } else if (config === "roadmap") {
      words = ROADMAP[language].buckets.flatMap((b) => b.items).find((i) => i.id === id);
      assert.ok(ROADMAP[other].buckets.some((b) => b.items.some((i) => i.id === id)), `roadmap#${id} (${other})`);
      assert.equal(claim.roadmap, id, `${claim.key} names another roadmap item`);
    } else assert.fail(`unknown config page ${config}`);
    assert.ok(strings(words).some((s) => s.includes(claim.say ?? "")), `${language}: ${claim.key} no longer says "${claim.say}"`);
  }
});

test("every «coming soon» in the copy is listed as planned at its key, with its roadmap item", () => {
  for (const language of ["en", "de"] as const) {
    const promise = new RegExp(register.promiseWords[language].join("|"), "i");
    const found: { path: string; text: string }[] = [];
    const walk = (node: unknown, path: string): void => {
      if (typeof node === "string") {
        if (promise.test(node)) found.push({ path, text: node });
      } else if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${path}.${i}`));
      else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
    };
    walk(DICTIONARIES[language], "");
    assert.ok(found.length > 0, `${language}: the promise words find nothing any more`);
    for (const { path, text } of found) {
      const listed = CLAIMS.find((c) => c.key === path && (c.language ?? "en") === language);
      assert.ok(listed, `${language} ${path} says "${text}" and is not in claims.json as planned, with a roadmap item`);
      assert.equal(listed.state, "planned", `${language} ${path} says "${text}" and is listed as ${listed.state}`);
      assert.ok(listed.roadmap, `${language} ${path} names no roadmap item`);
      assert.equal(listed.say, text, `${language} ${path}: the list has other words`);
    }
  }
});

test("a claim on a roadmap item wears the state its section of ROADMAP.md implies", () => {
  // «Review Zürich German with speakers» stood as a preview while its item
  // was under «Later». The roadmap's own section decides: in progress is a
  // preview, next and later are planned, shipped works.
  const implied: Record<string, ClaimState> = { now: "preview", next: "planned", later: "planned", shipped: "works" };
  for (const claim of CLAIMS) {
    const goal = claim.roadmap ? linked.goals.find((g) => g.id === claim.roadmap) : undefined;
    if (!goal) continue; // An id that is on no roadmap is the shared check's finding.
    assert.equal(claim.state, implied[goal.phase], `${claim.id} is ${claim.state}; its roadmap item "${goal.title}" is under «${goal.status}»`);
  }
});

const HAND_READ = /^(?:MERGED_CHANGES_READ|TESTS_READ_AT_LEAST) = \d+$/;
const READ_ON = new Date(`${METRICS_READ_ON} UTC`).toISOString().slice(0, 10);

test("the two figures read by hand are listed with the day the investor page prints, and may stand as long as investors.ts says", () => {
  const listed = register.numbers.filter((n) => HAND_READ.test(n.say));
  assert.equal(listed.length, 2, "merged changes and the number of tests");
  for (const n of listed) {
    assert.equal(n.date, READ_ON, `${n.say} was read on ${METRICS_READ_ON}; the list says ${n.date}`);
    // The shared check turns red when the reading is older than this.
    assert.equal(n.maxAgeDays, METRICS_MAX_AGE_DAYS, `${n.say} may stand ${METRICS_MAX_AGE_DAYS} days; the list says ${n.maxAgeDays}`);
  }
});

// The real pages with one thing changed, through the shared check. On the
// day the figures were read: how old they are today is `check:claims`' business.
const pages = Object.fromEntries(register.pages.filter((file) => existsSync(file)).map((file) => [file, readFileSync(file, "utf8")]));
const roadmap = roadmapIndex(linked);
const shared = (change: (file: string, text: string) => string = (_, text) => text, today = READ_ON): string[] =>
  checkClaims({ register, roadmap, pages: Object.fromEntries(Object.entries(pages).map(([file, text]) => [file, change(file, text)])), exists: (path) => existsSync(path), today }).map((f) => `${f.file ?? ""}: ${f.say}`);
const added = (file: string, sentence: string) => shared((name, text) => (name === file ? `${text}\nconst again = "${sentence}";\n` : text));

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

test("a figure read by hand that changes without its entry in the list, or grows old, is found", () => {
  const merged = register.numbers.find((n) => n.say.startsWith("MERGED_CHANGES_READ"));
  assert.ok(merged);
  // One digit more: the old figure is no longer found inside the new one.
  assert.deepEqual(
    shared((file, text) => (file === "lib/config/investors.ts" ? text.replace(`${merged.say};`, `${merged.say}0;`) : text)),
    [`: the list has the number "${merged.say}", which no page says`, `lib/config/investors.ts: says "${merged.say}0", a measured figure the list of numbers does not have`],
  );
  const later = (days: number) => new Date(Date.parse(`${READ_ON}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
  assert.deepEqual(shared(undefined, later(METRICS_MAX_AGE_DAYS)), []);
  assert.deepEqual(
    shared(undefined, later(METRICS_MAX_AGE_DAYS + 1)),
    register.numbers.filter((n) => HAND_READ.test(n.say)).map((n) => `: the number "${n.say}" was measured on ${READ_ON}, ${METRICS_MAX_AGE_DAYS + 1} days ago; the list lets it stand ${METRICS_MAX_AGE_DAYS} days`),
  );
});

test("a new «coming soon» that no planned claim says is found, in English and in German", () => {
  const unlisted = (language: string, words: string) => `says "${words}" (${language}), a promise that is in no planned claim's sentence and on no label that links to a roadmap item`;
  assert.deepEqual(added("lib/i18n/dictionaries/en.ts", "Voice rooms are coming soon."), [`lib/i18n/dictionaries/en.ts: ${unlisted("en", "coming soon")}`]);
  assert.deepEqual(added("lib/i18n/dictionaries/de.ts", "Sprachräume sind bald verfügbar."), [`lib/i18n/dictionaries/de.ts: ${unlisted("de", "bald verfügbar")}`]);
});

test("a sentence that was taken back is found when it returns", () => {
  assert.deepEqual(added("lib/i18n/dictionaries/en.ts", "Real Zurich recordings, read by people who grew up there."), ['lib/i18n/dictionaries/en.ts: says ""Real Zurich recordings"; the list says recordingsBySpeakers is false']);
  assert.deepEqual(added("lib/i18n/dictionaries/de.ts", "Die Teststimme ist immer eine, die du nicht gehört hast."), ['lib/i18n/dictionaries/de.ts: says "ist immer eine, die du nicht gehört hast"; the list says recordingsBySpeakers is false']);
  assert.deepEqual(added("lib/config/sectors.ts", "A documented clinical risk."), ['lib/config/sectors.ts: says "documented clinical risk"; the list says sourceForAClinicalFinding is none in the repository']);
  assert.deepEqual(added("lib/i18n/dictionaries/en.ts", "Bernese and Valais German are being built."), ['lib/i18n/dictionaries/en.ts: says "Bernese and Valais German are being built"; the list says berneseAndValaisCourses is planned']);
});
