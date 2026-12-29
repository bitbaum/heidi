import { test } from "node:test";
import assert from "node:assert/strict";
import { ZURICH_GERMAN as PACK } from "../../variety/packs/gsw-zh.ts";
import { paradigmItems, formItems, articleItems, matchItems } from "./kinds/vocabulary.ts";
import { meaningItems } from "./kinds/question.ts";
import { acceptsArticle, acceptsForm, normalised, tapTiles } from "./conjugate.ts";
import { answerOf } from "./answer.ts";
import { RELEARN_GAP, requeue } from "./session.ts";

/** The nine verbs the owner asked for (DHE-21); `müesse`, `chönne` are the pack's headwords for müese, chöne. */
const VERBS = ["gah", "si", "ha", "cho", "müesse", "chönne", "wele", "tue", "gseh"];
const LOCALE = PACK.orthography.locale;
const items = paradigmItems(PACK);

test("the nine core verbs have a whole paradigm: six persons each", () => {
  assert.deepEqual((PACK.paradigms ?? []).map((p) => p.verb).sort(), [...VERBS].sort());
  assert.equal(items.length, VERBS.length * 6);
  for (const verb of VERBS) {
    const own = items.filter((i) => i.word === verb);
    assert.deepEqual(own.map((i) => i.label), ["ich", "du", "er", "mir", "ihr", "si"], verb);
  }
});

test("a paradigm agrees with the word list's own row for every person both have", () => {
  for (const paradigm of PACK.paradigms ?? []) {
    const entry = PACK.vocabulary!.find((e) => e.target === paradigm.verb);
    assert.ok(entry, `${paradigm.verb} is not in the vocabulary`);
    for (const row of entry.forms ?? []) {
      if (row.label === "past") continue;
      if (paradigm.forms[row.label]) assert.equal(paradigm.forms[row.label], row.target, `${paradigm.verb} ${row.label}`);
    }
    // `mir/ihr/si` is one form in Zurich German (`unified-plural`).
    assert.equal(paradigm.forms.ihr, paradigm.forms.mir, paradigm.verb);
    assert.equal(paradigm.forms.si, paradigm.forms.mir, paradigm.verb);
  }
});

test("every paradigm names what it was checked against, and says which of those were opened", () => {
  for (const paradigm of PACK.paradigms ?? []) {
    assert.ok(paradigm.sources.length > 0, paradigm.verb);
    for (const cite of paradigm.sources) assert.ok(cite.source.trim() && cite.locator.trim(), paradigm.verb);
  }
  // The owner's cited forms: «i gang, du gahsch, er gaht, mir gönd, ihr gönd, si gönd».
  const gah = PACK.paradigms!.find((p) => p.verb === "gah")!;
  assert.deepEqual([gah.forms.ich, gah.forms.er, gah.forms.mir, gah.forms.ihr, gah.forms.si], ["gang", "gaht", "gönd", "gönd", "gönd"]);
  assert.deepEqual(gah.also?.du, ["gahsch"], "the spelling the owner wrote is accepted when typed, the pack's gaasch is what is shown");
});

test("the options are the verb's distinct forms, once each, and the right one is among them", () => {
  for (const item of items) {
    assert.equal(new Set(item.options).size, item.options.length, item.id);
    // Four distinct forms, or three for the modals (`cha`, `chasch`, `cha`, `chönd`): only the verb's own forms are ever offered.
    assert.ok(item.options.length >= 3 && item.options.length <= 4, item.id);
    assert.equal(item.options[item.answer], PACK.paradigms!.find((p) => p.verb === item.word)!.forms[item.label], item.id);
  }
  assert.equal(new Set(items.map((i) => i.id)).size, items.length, "ids are unique");
});

test("the word list's rows are not asked twice for a verb with a paradigm", () => {
  const all = formItems(PACK);
  for (const verb of VERBS) assert.equal(all.filter((i) => i.word === verb).length, 6, verb);
});

test("the right form is shown WITH its pronoun, as it is said", () => {
  const du = items.find((i) => i.id === "form:gah:du")!;
  assert.equal(answerOf(du), "du gaasch");
  assert.equal(answerOf(items.find((i) => i.id === "form:gah:ihr")!), "ihr gönd");
  assert.equal(answerOf(items.find((i) => i.id === "form:si:er")!), "er isch");
});

test("typing: the form, with or without the pronoun, or a listed variant; nothing else", () => {
  const du = items.find((i) => i.id === "form:gah:du")!;
  for (const ok of ["gaasch", "Gaasch", "  du gaasch ", "DU GAASCH", "du gahsch", "gahsch"]) assert.ok(acceptsForm(du, ok, LOCALE), ok);
  for (const no of ["", "gaht", "ich gaasch", "gehst", "du gang", "geisch"]) assert.ok(!acceptsForm(du, no, LOCALE), no);
  const ich = items.find((i) => i.id === "form:gah:ich")!;
  assert.ok(acceptsForm(ich, "i gang", LOCALE), "the unstressed i is ich");
  assert.ok(acceptsForm(ich, "ich gang", LOCALE));
  assert.ok(!acceptsForm(ich, "i gaasch", LOCALE));
  const er = items.find((i) => i.id === "form:gah:er")!;
  assert.ok(acceptsForm(er, "er gaat", LOCALE));
  const ihr = items.find((i) => i.id === "form:cho:ihr")!;
  assert.ok(acceptsForm(ihr, "ihr chömed", LOCALE) && acceptsForm(ihr, "chömed", LOCALE));
});

test("tapping: the pronoun and the form among the verb's other forms and two other pronouns", () => {
  const du = items.find((i) => i.id === "form:gah:du")!;
  const { words, extra } = tapTiles(du);
  assert.deepEqual(words, ["du", "gaasch"]);
  assert.ok(extra.includes("gang") && extra.includes("gönd") && !extra.includes("gaasch") && !extra.includes("du"));
  assert.equal(extra.filter((t) => du.drill!.pronouns.includes(t)).length, 2);
});

test("a missed conjugation comes back within the same sitting, a few questions later, once", () => {
  const [missed, ...remaining] = items.slice(0, 10);
  const back = requeue({ remaining, item: missed! });
  const at = back.findIndex((i) => i.id === missed!.id);
  assert.equal(at, RELEARN_GAP, "put back after the usual gap (2-3 items)");
  assert.ok(RELEARN_GAP >= 2 && RELEARN_GAP <= 3);
  // Missed twice in one sitting is not put back a second time.
  assert.equal(requeue({ remaining, item: missed!, asked: [missed!.id] }).length, remaining.length);
});

test("articles: typed «s Velo» needs the article; case and spacing do not count", () => {
  const item = { noun: "Velo", options: ["de", "d", "s"], answer: 2 };
  for (const ok of ["s", "S", "s Velo", "S velo", "  s   Velo "]) assert.ok(acceptsArticle(item, ok, LOCALE), ok);
  for (const no of ["Velo", "de Velo", "sVelo", ""]) assert.ok(!acceptsArticle(item, no, LOCALE), no);
  assert.equal(normalised(" S  Velo. ", LOCALE), "s velo");
});

test("articles: an elided article is typed against its noun, and a space after its apostrophe is spacing", () => {
  const item = { noun: "ura", options: ["il", "la", "l'"], answer: 2 };
  for (const ok of ["l’", "l'ura", "L'Ura", "l' ura", "l’ura"]) assert.ok(acceptsArticle(item, ok, "rm"), ok);
  for (const no of ["ura", "la ura", "lura"]) assert.ok(!acceptsArticle(item, no, "rm"), no);
});

test("the article drill answers with the article and its noun, from the pack's own articles", () => {
  const items = articleItems(PACK);
  assert.ok(items.length > 0);
  for (const item of items) {
    const entry = PACK.vocabulary!.find((e) => e.target === item.noun)!;
    assert.equal(answerOf(item), `${entry.article} ${item.noun}`);
  }
});

test("a noun that stands alone is shown with its pack article, and one without a checked article with none", () => {
  const withArticle = PACK.vocabulary!.filter((e) => e.article);
  assert.ok(withArticle.length > 20, "the pack has articles to show");
  const grids = matchItems(PACK);
  const shown = grids.flatMap((g) => g.targets);
  const velo = PACK.vocabulary!.find((e) => e.target === "Velo" && e.article);
  if (velo && shown.some((t) => t.endsWith("Velo"))) assert.ok(shown.includes(`${velo.article} Velo`));
  for (const item of meaningItems(PACK)) {
    if (item.focusArticle) {
      const entry = PACK.vocabulary!.find((e) => e.target === item.focus)!;
      assert.equal(item.focusArticle, entry.article, item.id);
      assert.equal(item.said, item.focus, "only a word met alone gets its article in front");
    }
  }
  const nouns = PACK.vocabulary!.filter((e) => e.group !== "verbs" && /^[A-ZÄÖÜ]/.test(e.target) && !/\s/.test(e.target));
  const missing = nouns.filter((e) => !e.article).length;
  console.log(`DHE-21: ${nouns.length} single-word nouns, ${missing} without a checked article`);
});

test("a French article is accepted regardless of case, with or without its noun", () => {
  const item = { noun: "médecin", options: ["la", "le"], answer: 1 };
  for (const answer of ["le", "Le", "LE", "Le MédeCin."]) assert.ok(acceptsArticle(item, answer, "fr-CH"), answer);
  for (const answer of ["la", "médecin", "le medicin", ""]) assert.ok(!acceptsArticle(item, answer, "fr-CH"), answer);
});
