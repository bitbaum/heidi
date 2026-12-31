import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { SHIPPED_PACKS } from "./active.ts";
import { bridgeLanguageTag, siblingOf } from "./pack.ts";
import { SITUATIONS } from "../situations/active.ts";

/**
 * THE HOUSE RULE, WITH A NUMBER BEHIND IT.
 *
 * HEIDI.md §4: nothing outside `lib/variety/packs/` may name a Zurich form, a
 * German word or a Swiss fact — if swapping the pack would not swap the
 * product, something has leaked. The rule was prose. This is the gate: every
 * string literal in `lib/` (comments stripped, tests excluded) is checked for
 * the names a second product would have to find and remove, and the count
 * per file is pinned to a BASELINE that may fall and may never rise.
 *
 * A ratchet rather than a zero, because the day it was written the count
 * was not zero (see below) and a gate that fails on day one is a gate that
 * gets muted. The baseline is the to-do list for standing up the French
 * product (§4): each row is a file that would have to be touched, and the
 * right fix for most of them is to move the literal into the pack.
 *
 * Exempt, by design: the packs themselves; the situation packs (content, by
 * construction); the register of where to hear it (Swiss media, the subject);
 * the dictionaries (UI copy, translated per product); research, essays,
 * config and geography (facts about THIS deployment, replaced wholesale).
 */
const ROOT = join(import.meta.dirname, "..");

const NAMES =
  /Züri|Zürich|Zurich|Schweiz|Swiss|Hochdeutsch|Schwiizer|Bärn|\bBern\b|\bBasel\b|\bStandard German\b|\bGerman\b|\bDeutsch\b|\bgsw\b|\bde-CH\b/i;

const EXEMPT = [
  "variety/packs/",
  "situations/packs/",
  // The same content since 2026-12-31: moments and industries (once, in every interface language), scripts (per course).
  "situations/scripts/",
  "situations/moments/",
  "situations/industries/",
  // What a country and its certificates ask: facts with their sources, in every interface language.
  "exams/",
  // The register ladders: content packs too, one per variety (`lexicon/ladder.ts`).
  "lexicon/packs/",
  "listening/sources.ts",
  "i18n/dictionaries/",
  // The locale list and its endonyms are the UI languages of THIS product.
  "i18n/index.ts",
  "i18n/locales.ts",
  "research/",
  "essays/",
  "config/",
  "geo/",
  // The seams: the one line each that says which pack this build teaches.
  "variety/active.ts",
  "situations/active.ts",
  "lexicon/active.ts",
  // The same seam for a course's content beyond its pack (guided paths,
  // hand-written questions, reading, interest fields): which pack's is whose.
  // `guided`, `authored`, `reading` and `fields` were each exempt for their
  // own one-entry map until 2026-12-14; they now only ask this registry.
  "variety/content.ts",
  // The list of courses: an id and a pack tag each.
  "course/registry.ts",
  // The roadmap around it: the same, plus the courses not yet served.
  "course/catalogue.ts",
  // How far each of those courses and dialects is: the roadmap's subjects by name.
  "course/scorecard.ts",
  // A funder's published final-report form, quoted in its own words with
  // its source (the foundation report, `kits/foundation`). Cited text of a
  // funder's leaflet, not the language taught.
  "kits/foundation/goehner.ts",
];

/**
 * WHAT THE EXEMPTIONS ARE, so the list is not mistaken for a to-do list: the
 * packs (the language; the hand-written questions moved in beside them on
 * 2026-11-25, `variety/authored.ts`, and the texts to read on 2026-11-26,
 * `variety/reading.ts`), the dictionaries (interface copy,
 * which now includes the account and reminder mail), and the deployment's
 * own facts (`config/`, `research/`, `essays/`, `geo/`, the listening
 * register). None of them is engine code. The two seams and the registry are
 * the single lines that say which pack this build teaches.
 */

/** Files and how many offending literals each may hold. Lower it when you fix one. */
export const BASELINE: Record<string, number> = {};

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...sources(full));
    else if (/\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry)) out.push(full);
  }
  return out;
}

function literals(code: string): string[] {
  const stripped = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  return stripped.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) ?? [];
}

export function leaks(root: string = ROOT, exempt: readonly string[] = EXEMPT): Record<string, string[]> {
  const found: Record<string, string[]> = {};
  for (const file of sources(root)) {
    const rel = relative(root, file);
    if (exempt.some((e) => rel.startsWith(e))) continue;
    const hits = literals(readFileSync(file, "utf8")).filter((l) => NAMES.test(l));
    if (hits.length > 0) found[rel] = hits;
  }
  return found;
}

/**
 * THE SAME FIRST PASS OVER `app/`.
 *
 * The ratchet stopped at `lib/`, and the screens were where the next leak
 * was: the warm-up offered «the site in Swiss German» by writing `"gsw"`
 * three times, and the home page's speech bubble was tagged `lang="gsw"` by
 * hand. Both would have been Zurich's in a French course. A component takes
 * the variety from the pack (`DISPLAY.tag`, `localeForTag`), and a string
 * literal in `app/` that names it fails here.
 *
 * Only the names pass: the pages hold prose in JSX text, which is not a
 * string literal, and the words of the interface are in the dictionaries.
 * What is left is not the taught variety, and each row says what it is.
 */
const APP_ROOT = join(import.meta.dirname, "..", "..", "app");

export const APP_BASELINE: Record<string, number> = {
  // The slug of an essay this page links to.
  "[locale]/dialect/page.tsx": 1,
  // Ids of photographs in the register (`zurichDay`, `zurichNight`).
  "[locale]/home-view.tsx": 2,
  "[locale]/organisations/[sector]/page.tsx": 1,
  // Which interface language a text without a Swiss German version is read in, and the course a page without one opens.
  "[locale]/exams/[exam]/page.tsx": 1,
  "[locale]/exams/citizenship/page.tsx": 2,
};

/**
 * THE SAME RULE, FOR THE LANGUAGE ITSELF.
 *
 * The names above catch engine code that says WHICH variety it serves. They
 * do not catch engine code that speaks it: `["de", "d", "s"]` in the question
 * generator, `ä → e` in the answer comparison and «Velo not Fahrrad» in the
 * prompt builder all passed, and each was one variety's language written into
 * code every variety runs. So the second pass asks the packs what their
 * language looks like and looks for it:
 *
 *   - a literal CONTAINING a word of a shipped pack that has a letter outside
 *     a–z («nöd», «für», «Übung», «ß»). An identifier or an English message
 *     never contains one by accident.
 *   - a literal that IS exactly a form the pack declares or teaches, three
 *     letters or longer («isch», «mir», «der», «Velo»). Exact, because short
 *     plain-letter words also occur inside ordinary English.
 *
 * Its exemptions are the first pass's.
 */
const FORMS_EXEMPT = EXEMPT;

/**
 * Files and how many literals in the pack's language each may hold. It may
 * only fall. What is left is not the taught language at all, and each row
 * says what it is:
 */
export const FORMS_BASELINE: Record<string, number> = {
  // A sentence speech recognisers invent over silence. It is a fact about
  // the recognisers, listed with the same sentence in five other languages,
  // and matching it is how a hallucinated transcript is refused.
  "domain/chat/transcription.ts": 2,
  // The navigation group `use`: an English identifier that happens to be
  // spelled like a word the pack teaches.
  "i18n/routes.ts": 4,
  // Word lists over the seven INTERFACE languages, Italian among them: how a
  // message names the recipient («per»), a weekday («lunedì») and the common
  // words that tell a language apart («perché»). They are the reader's
  // Italian, there since before Swiss Italian was a course (`it-ch`), and
  // match its vocabulary only because both are Italian. email.ts and
  // prepare.ts also hold interface French (counts for both languages).
  "domain/chat/email.ts": 1,
  "domain/chat/live.ts": 2,
  "domain/prepare/prepare.ts": 6,
  // Since the Swiss French course ships (2026-12-16), French is a taught
  // language AND one of the site's seven interface languages. These rows are
  // the second, or not French at all: interface French the engine already
  // carried for French-speaking readers (a mail field's words in six
  // languages, a reply prompt, the stop words of a French message); German
  // «hier» (here); and English identifiers spelled like a French word
  // («payer» a database column, «service» a reserved handle and a metrics
  // stream).
  "domain/chat/everyday.ts": 1,
  "domain/check/listening.ts": 1,
  "db/schema.ts": 1,
  "domain/exchange/handle.ts": 1,
  // The back office (main #541), none of it the taught language: «service» a
  // loan form's field (debt service) and a word in company names a bank
  // statement's payee is matched without; «Document» the root element of an
  // ISO 20022 bank file; «telefon» and «natel» column headers a CRM import
  // recognises as a phone number.
  "domain/owner/forms.ts": 1,
  "kits/bank/camt.ts": 1,
  "kits/bank/costs.ts": 1,
  "kits/crm/columns.ts": 2,
};

const WORDS = /\p{L}[\p{L}\p{M}]*/gu;

/**
 * Plain-letter forms of a shipped pack that are ALSO an English word, an
 * identifier or another language's word the code legitimately writes, so a
 * literal that is exactly one of them says nothing about which language it
 * is. All Romansh (`packs/rm.ts`): «mail» (apple), «auto» (in «auto da
 * posta»), «via» (street), «per» (for), «data» (date), «pass» (passport),
 * «num» (name), «mardi» (Tuesday, also French). The marked-letter pass still
 * recognises Romansh written into code (è, à).
 */
const SHARED_WITH_CODE: ReadonlySet<string> = new Set(["mail", "auto", "via", "per", "data", "pass", "num", "mardi"]);

export function packLanguage(): { marked: Set<string>; exact: Set<string> } {
  const marked = new Set<string>();
  const exact = new Set<string>();
  /** Any text of the language: its marked words are recognised wherever they appear. */
  const read = (text: string | undefined) => {
    for (const word of text?.match(WORDS) ?? []) {
      const w = word.toLowerCase();
      if (/[^a-z]/.test(w)) marked.add(w);
    }
  };
  /** A form the pack declares or teaches: also recognised when a literal is exactly it. */
  const form = (text: string | undefined) => {
    read(text);
    for (const word of text?.match(WORDS) ?? []) if (word.length >= 3 && !SHARED_WITH_CODE.has(word.toLowerCase())) exact.add(word.toLowerCase());
  };
  // A course whose language is ANOTHER shipped course's bridge (Swiss Standard
  // German, the bridge of the Zurich course) is not a language the engine
  // must not write: the engine writes the bridge on purpose, and «Pass»,
  // «Pause» or «Tag» from its word list would match identifiers. Its forms
  // are checked by its own gate instead (`course/de-ch.test.ts`).
  const bridges = new Set(SHIPPED_PACKS.map((p) => bridgeLanguageTag(p)).filter(Boolean));
  for (const pack of SHIPPED_PACKS) {
    if (bridges.has(pack.tag.split("-")[0]!.toLowerCase()) && !pack.bridges.some((b) => b.relation === "sibling")) continue;
    for (const entry of pack.vocabulary ?? []) {
      form(entry.target);
      read(entry.bridge);
      for (const f of entry.forms ?? []) form(f.target);
    }
    for (const c of pack.correspondences) read(c.target);
    for (const a of pack.articles?.target ?? []) form(a);
    for (const a of Object.keys(pack.articles?.fromBridge ?? {})) form(a);
    for (const p of pack.persons ?? []) form(p);
    for (const pair of pack.orthography.respellings ?? []) pair.forEach(read);
    read(siblingOf(pack)?.writing);
    for (const marker of pack.speech.markers?.target ?? []) form(marker);
    for (const marker of pack.speech.markers?.bridge ?? []) read(marker);
  }
  for (const line of SITUATIONS.flatMap((p) => p.situations).flatMap((s) => s.phrases)) [line.target, line.bridge].forEach(read);
  return { marked, exact };
}

export function formLeaks(): Record<string, string[]> {
  const { marked, exact } = packLanguage();
  const found: Record<string, string[]> = {};
  for (const file of sources(ROOT)) {
    const rel = relative(ROOT, file);
    if (FORMS_EXEMPT.some((e) => rel.startsWith(e))) continue;
    const hits = literals(readFileSync(file, "utf8")).filter((literal) => {
      const body = literal.slice(1, -1);
      if (exact.has(body.toLowerCase())) return true;
      return (body.match(WORDS) ?? []).some((w) => marked.has(w.toLowerCase()));
    });
    if (hits.length > 0) found[rel] = hits;
  }
  return found;
}

describe("the variety stays in the packs", () => {
  test("no file outside the packs names it more than it did, and no new file names it at all", () => {
    const found = leaks();
    const risen = Object.entries(found)
      .filter(([file, hits]) => hits.length > (BASELINE[file] ?? 0))
      .map(([file, hits]) => `${file}: ${hits.length} (allowed ${BASELINE[file] ?? 0}) — ${hits.slice(0, 3).join(", ")}`);
    assert.deepEqual(risen, [], `names of the variety leaked outside the packs:\n  ${risen.join("\n  ")}`);
  });

  test("no screen names the variety: a component takes it from the pack", () => {
    const found = leaks(APP_ROOT, []);
    const risen = Object.entries(found)
      .filter(([file, hits]) => hits.length > (APP_BASELINE[file] ?? 0))
      .map(([file, hits]) => `${file}: ${hits.length} (allowed ${APP_BASELINE[file] ?? 0}) — ${hits.slice(0, 3).join(", ")}`);
    assert.deepEqual(risen, [], `names of the variety written into app/:\n  ${risen.join("\n  ")}`);
    const stale = Object.keys(APP_BASELINE).filter((file) => (found[file]?.length ?? 0) < APP_BASELINE[file]!);
    assert.deepEqual(stale, [], `lower the app baseline for: ${stale.join(", ")}`);
  });

  test("the baseline does not hold on to files that are already clean", () => {
    const found = leaks();
    const stale = Object.keys(BASELINE).filter((file) => (found[file]?.length ?? 0) < BASELINE[file]);
    assert.deepEqual(stale, [], `lower the baseline for: ${stale.join(", ")}`);
  });

  test("no file outside the packs writes the taught language more than it did", () => {
    const found = formLeaks();
    const risen = Object.entries(found)
      .filter(([file, hits]) => hits.length > (FORMS_BASELINE[file] ?? 0))
      .map(([file, hits]) => `${file}: ${hits.length} (allowed ${FORMS_BASELINE[file] ?? 0}) — ${hits.slice(0, 4).join(", ")}`);
    assert.deepEqual(risen, [], `words of the taught language outside the packs:\n  ${risen.join("\n  ")}`);
    const stale = Object.keys(FORMS_BASELINE).filter((file) => (found[file]?.length ?? 0) < FORMS_BASELINE[file]!);
    assert.deepEqual(stale, [], `lower the forms baseline for: ${stale.join(", ")}`);
  });

  test("the forms pass sees the leaks it was written for", () => {
    // Each of these sat in engine code until the pack declared it.
    const { marked, exact } = packLanguage();
    for (const word of ["velo", "isch", "der", "mir", "nöd"]) assert.ok(exact.has(word), `${word} is not recognised`);
    for (const word of ["nöd", "öppis", "ä", "bürgersteig", "für", "ß"]) assert.ok(marked.has(word), `${word} is not recognised`);
  });
});
