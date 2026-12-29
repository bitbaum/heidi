import { bridgeLanguageTag, type GrammaticalPerson, type VarietyPack } from "../../../variety/pack.ts";
import {
  AUXILIARY_SIZE,
  MATCH_SIZE,
  MIN_FORMS_TO_ASK,
  type ArticleItem,
  type AuxiliaryItem,
  type FormItem,
  type MatchItem,
} from "../types.ts";
import type { ExerciseKind, Material } from "./kind.ts";
import { closenessOf, levelOf, yardstickOf } from "../../vocabulary/distance.ts";
import { pickDecoys, rankDecoys, type Candidate } from "../match-decoys.ts";
import { decoysOf, fieldOf } from "./field.ts";
import { glossesOverlap } from "./question.ts";
import { acceptedAlternatives } from "../../../variety/regional.ts";
import { articlesBefore, withItsArticle } from "../../../variety/elision.ts";

/**
 * The four kinds the word list can ask, in one module.
 *
 * TOGETHER RATHER THAN FOUR FILES, and the rule is worth stating because the
 * registry makes one-file-per-kind cheap enough to overdo: these four read
 * the SAME field of the SAME entries, and a change to what a vocabulary entry
 * is touches all three at once. Splitting them would mean three files that can
 * only ever be edited together, which is the copy-paste failure wearing the
 * costume of modularity. `pair` is separate because it reads the RULES, and
 * `cloze` because it reads the grammar examples.
 */

/**
 * Which article a noun takes.
 *
 * OBJECTIVE, and one of only two kinds that can be: the answer set is closed
 * at three and the answer itself is a field in the pack, so nothing is
 * inferred. It is also the error a German reader is least able to avoid —
 * gender is carried by a word they never had to learn, so *der Velo* survives
 * a hundred correct readings of the noun. WHICH articles there are, and which
 * one a bridge article reads as, is the pack's (`pack.articles`).
 *
 * Only for entries that actually declare one. A noun whose gender nobody has
 * checked produces no item rather than a guess.
 *
 * AND ONLY WHERE THE GERMAN DIFFERS. «Wele Artikel ghört dezue? ___ Ässe
 * (Essen)» was reported as a bad question, fairly: das Essen, so s Ässe, and
 * no Zurich German was needed. 32 of 37 nouns were like that. The mapping
 * der→de, die→d, das→s is the articles lesson; the drill is for s Tram, s
 * Billett, s Grosi, s Säckli and d Chilbi, where a German reader's instinct
 * is wrong.
 */
export function articleItems(pack: VarietyPack): ArticleItem[] {
  const items: ArticleItem[] = [];
  // A variety without articles asks no article question.
  const articles = pack.articles;
  if (!articles) return items;

  // A bridge with no articles to map from (English for a learner from zero)
  // gives no head start: every noun's article is the thing to learn.
  const mapped = Object.keys(articles.fromBridge).length > 0;

  for (const entry of pack.vocabulary ?? []) {
    const article = entry.article;
    if (!article || entry.alternateArticles?.some((alternate) => alternate !== article)) continue;
    if (mapped && (!entry.bridgeArticle || articles.fromBridge[entry.bridgeArticle] === article)) continue;

    // Only the articles this noun's first letter allows (`elision.ts`): «l'» before
    // «ura» is not a choice of gender, and a choice of one is no question.
    const options = articlesBefore(articles.target, entry.target, pack.speech.vowels);
    const answer = options.indexOf(article);
    if (answer < 0 || options.length < 2) continue;

    items.push({
      id: `article:${entry.target.toLowerCase()}`,
      kind: "article",
      marking: "objective",
      noun: entry.target,
      bridge: entry.bridge,
      ...(pack.explains?.article ? { explains: pack.explains.article } : {}),
      options,
      answer,
      source: { kind: "word", word: entry.target, group: entry.group },
    });
  }

  return items;
}

/**
 * Which form of the verb goes with this person.
 *
 * OBJECTIVE, and the distractors are what make it so: they are the SAME verb's
 * other forms, taken from the pack. A learner choosing between `bi`, `bisch`
 * and `isch` is doing the thing a paradigm is for — nothing is invented to
 * distract them, which is where a generated drill would otherwise start
 * writing the language.
 *
 * One item per form, so a verb with four forms is four questions rather than
 * one: the paradigm is the thing being learned, and asking only about its
 * first row teaches the first row.
 *
 * Each distinct form is offered once. `ich cha` and `er cha` are the same
 * string, and offering it twice would make one of two identical buttons wrong.
 * The `past` row is not asked here: «hät gmacht» beside four one-word present
 * forms is picked by its length, not by knowing the verb.
 */
/** The one form label never offered as an answer: see `FORM_CATEGORIES` in the pack contract. */
const UNASKED_FORM = "past";

/**
 * Whether a form is the one a reader of German gives anyway: the regular
 * «ich» form is the headword itself («mache»), the regular «er» form is
 * German's («macht»). Measured on 2026-12-16: 25 «ich» questions had the
 * headword printed above as the answer, and 157 of 165 ich/du/er questions
 * fell to the German ending. What is Zurich's own stays asked: «du machsch»,
 * the one plural «mir/ihr/si mached», and every irregular form («gisch»).
 */
function germanAlready(headword: string, form: string, person: GrammaticalPerson | undefined): boolean {
  const stem = headword.replace(/e$/, "");
  if (person === "first") return form === headword;
  if (person === "third") return form === `${stem}t` || form === `${stem}et`;
  return false;
}

export function formItems(pack: VarietyPack): FormItem[] {
  const items: FormItem[] = [];
  const topicOf = new Map((pack.grammar ?? []).flatMap((t) => (t.words ?? []).map((w) => [w, t.id] as const)));
  const paradigms = new Map((pack.paradigms ?? []).map((p) => [p.verb, p] as const));

  for (const entry of pack.vocabulary ?? []) {
    // A verb with a whole paradigm is asked person by person, all six (`paradigmItems`).
    if (paradigms.has(entry.target)) continue;
    const explains = topicOf.get(entry.target);
    const forms = (entry.forms ?? []).filter((f) => f.label !== UNASKED_FORM);
    const options = [...new Set(forms.map((f) => f.target))];
    // Two options is a coin toss and one is not a question.
    if (options.length < MIN_FORMS_TO_ASK) continue;

    for (const form of forms) {
      if (germanAlready(entry.target, form.target, pack.personOf?.[form.label])) continue;
      items.push({
        id: `form:${entry.target.toLowerCase()}:${form.label}`,
        kind: "form",
        marking: "objective",
        word: entry.target,
        bridge: entry.bridge,
        german: form.bridge,
        label: form.label,
        subject: pack.subjects?.[form.label],
        ...(explains ? { explains } : {}),
        options,
        answer: options.indexOf(form.target),
        source: { kind: "word", word: entry.target, group: entry.group },
      });
    }
  }

  return [...items, ...paradigmItems(pack)];
}

/**
 * The nine verbs a learner has to have by heart, one question per person.
 *
 * WHOLE PARADIGMS (`VarietyPack.paradigms`), the six persons of the pack:
 * ich, du, er, mir, ihr, si. Three of the six are one string in Zurich German
 * (`mir/ihr/si händ`), so the options are the verb's FOUR distinct forms,
 * each once — offering `händ` three times would make two of three buttons
 * identical — and `ihr` and `si` are questions with the same right answer as
 * `mir`: asking them is the point, since the learner has to know they are the
 * same.
 *
 * Ids keep the word list's shape (`form:gah:du`), so a history of answers
 * to the old rows still counts. A typed answer takes the form or a listed
 * variant, with or without the pronoun (`accepts` in the view).
 */
export function paradigmItems(pack: VarietyPack): FormItem[] {
  const items: FormItem[] = [];
  const topicOf = new Map((pack.grammar ?? []).flatMap((t) => (t.words ?? []).map((w) => [w, t.id] as const)));
  const persons = pack.persons ?? [];
  const entries = new Map((pack.vocabulary ?? []).map((e) => [e.target, e] as const));

  for (const paradigm of pack.paradigms ?? []) {
    const entry = entries.get(paradigm.verb);
    if (!entry) continue;
    const options = [...new Set(persons.map((p) => paradigm.forms[p]).filter((f): f is string => Boolean(f)))];
    if (options.length < MIN_FORMS_TO_ASK) continue;
    const pronouns = persons.map((p) => pack.subjects?.[p]).filter((s): s is string => Boolean(s));
    const explains = topicOf.get(entry.target);

    for (const person of persons) {
      const form = paradigm.forms[person];
      if (!form) continue;
      items.push({
        id: `form:${entry.target.toLowerCase()}:${person}`,
        kind: "form",
        marking: "objective",
        word: entry.target,
        bridge: entry.bridge,
        label: person,
        subject: pack.subjects?.[person],
        ...(explains ? { explains } : {}),
        options,
        answer: options.indexOf(form),
        drill: { accepted: [form, ...(paradigm.also?.[person] ?? []), ...acceptedAlternatives(pack.tag, form)], pronouns: [...new Set(pronouns)], ...(pack.subjectVariants?.[person] ? { subjectAlso: pack.subjectVariants[person] } : {}) },
        source: { kind: "word", word: entry.target, group: entry.group },
      });
    }
  }
  return items;
}

/**
 * Four words and four meanings, joined up.
 *
 * WHICH FOUR, and it is decided rather than sampled. The vocabulary is already
 * grouped by what kind of word each one is, and a grid drawn from ONE group is
 * a better question than a grid drawn from all of them: four function words
 * next to each other force an actual discrimination, while `nöd` beside
 * `Rüebli` is answered by the shape of the word. So each group is cut into
 * consecutive fours, in pack order, and a remainder of one to three is simply
 * not asked — a grid of two is a coin toss with extra steps.
 *
 * THE SHUFFLE IS A ROTATION, which is the trick that keeps this pure. A random
 * permutation would make the board irreproducible, and an unshuffled one puts
 * every answer on the diagonal. Rotating by a non-zero amount is guaranteed to
 * leave NO pair in its own row — a derangement, for free, with no rejection
 * loop — and the amount is derived from the content.
 *
 * Entries whose two halves are the same string are skipped before the cut: a
 * row reading `Frau → Frau` is not a question. So are multi-word targets,
 * which in this pack are example sentences promoted into the list.
 */
export function matchItems(pack: VarietyPack): MatchItem[] {
  const bridgeLocale = bridgeLanguageTag(pack);
  const items: MatchItem[] = [];
  const groups = new Map<string, Entry[]>();

  for (const entry of pack.vocabulary ?? []) {
    const target = entry.target.trim();
    const bridge = entry.bridge.trim();
    if (!target || !bridge || target.toLowerCase() === bridge.toLowerCase()) continue;
    if (/\s/.test(target)) continue;
    const bucket = groups.get(entry.group) ?? [];
    // A noun is shown with its article («s Velo»): the pack's own, and none where nobody has checked one.
    bucket.push({
      target,
      shown: entry.article ? withItsArticle(entry.article, target) : target,
      bridge,
      guessable: levelOf(closenessOf(entry, yardstickOf(pack))) === 1,
      field: fieldOf(pack, target),
      group: entry.group,
      // The same word in its other forms, in the bridge language: the wrong form of the right meaning.
      forms: (entry.forms ?? []).map((f) => f.bridge.trim()).filter((f) => f && !/\s/.test(f) && f.toLowerCase() !== bridge.toLowerCase()),
    });
    groups.set(entry.group, bucket);
  }

  const every = [...groups.values()].flat();
  for (const [group, all] of groups) {
    const entries = mixed(all);
    for (let start = 0; start + MATCH_SIZE <= entries.length; start += MATCH_SIZE) {
      const four = entries.slice(start, start + MATCH_SIZE);
      // Four words the German gives away are answered by their shape —
      // «bringe, finde, frage, rede» is "add an n" four times, not a question.
      if (four.filter((e) => !e.guessable).length < MATCH_HARD) continue;
      // «Hoi» and «Salü» both «Hallo»: two meanings that are one string make
      // half the grid a coin toss, whichever way it is marked.
      if (new Set(four.map((e) => e.bridge.toLocaleLowerCase(bridgeLocale))).size < MATCH_SIZE) continue;
      const targets = four.map((e) => e.shown);
      const meanings = four.map((e) => e.bridge);

      /**
       * WHAT A HARDER BOARD ADDS (`match-decoys.ts`): meanings that fit none
       * of the four, ranked hardest first. From the course's other words
       * (their field, how alike they sound), the fields' own decoys, and the
       * wrong form of a right meaning. Never one that could be right.
       */
      const own = new Set(four.map((e) => e.target));
      const fields = [...new Set(four.map((e) => e.field).filter((f): f is string => Boolean(f)))];
      const candidates: Candidate[] = [
        ...every.filter((e) => !own.has(e.target)).map((e) => ({ gloss: e.bridge, target: e.target, field: e.field, group: e.group })),
        ...fields.flatMap((field) => decoysOf(pack, field).map((gloss) => ({ gloss, field }))),
        ...four.flatMap((e) => e.forms.map((gloss) => ({ gloss, form: true }))),
      ].filter((c) => !/[,(]/.test(c.gloss));
      const same = (a: string, b: string) => a.toLocaleLowerCase(bridgeLocale) === b.toLocaleLowerCase(bridgeLocale) || glossesOverlap(a, b);
      const decoys = pickDecoys(rankDecoys(four, candidates), meanings, same);

      // 1, 2 or 3 — never 0, which would put every answer on the diagonal.
      const shift = 1 + (targets.join("").length % (MATCH_SIZE - 1));
      const bridges = meanings.map((_, j) => meanings[(j + shift) % MATCH_SIZE]);
      const answer = meanings.map((_, i) => (i - shift + MATCH_SIZE) % MATCH_SIZE);

      items.push({
        id: `match:${group}:${start / MATCH_SIZE}`,
        kind: "match",
        marking: "objective",
        targets,
        bridges,
        answer,
        ...(decoys.length > 0 ? { decoys } : {}),
        source: { kind: "word", word: four[0].target, group },
      });
    }
  }

  return items;
}

type Entry = { target: string; shown: string; bridge: string; guessable: boolean; field: string | undefined; group: string; forms: string[] };

/** Words in a grid that nothing in the German gives away. */
const MATCH_HARD = 2;

/**
 * A group's words in pack order, re-dealt so that the ones the German gives
 * away and the ones it does not alternate: then every four has some of each,
 * and the easy ones still count — they are the distractors that look right.
 * Pure: the same pack always deals the same grids.
 */
function mixed(entries: Entry[]): Entry[] {
  const hard = entries.filter((e) => !e.guessable);
  const easy = entries.filter((e) => e.guessable);
  const out: Entry[] = [];
  while (hard.length || easy.length) {
    const h = hard.shift();
    if (h) out.push(h);
    const e = easy.shift();
    if (e) out.push(e);
  }
  return out;
}

/**
 * Four verbs, each sorted into `isch` or `hät` — see `AuxiliaryItem`.
 *
 * The rows come from the `past` forms, which carry the auxiliary first
 * («isch gange»), so the answer key is a split of pack data.
 *
 * EVERY FOUR MIXES BOTH. Taken in pack order the fours would be mostly all
 * `hät`, because most verbs are, and a board with one right answer for every
 * row teaches nothing about the choice. So each four takes one or two verbs of
 * the rarer auxiliary (alternating) and fills up from the commoner one; the
 * rows are rotated by a content-derived amount so the rare one does not always
 * sit on top. Commoner verbs left over when the rarer list runs out are not
 * asked here — the form row in the vocabulary still shows them.
 */
export function auxiliaryItems(pack: VarietyPack): AuxiliaryItem[] {
  const byAux = new Map<string, { word: string; bridge: string; participle: string; group: string }[]>();
  for (const entry of pack.vocabulary ?? []) {
    const past = entry.forms?.find((f) => f.label === "past")?.target.trim();
    const space = past?.indexOf(" ") ?? -1;
    if (!past || space < 1) continue;
    const aux = past.slice(0, space);
    const list = byAux.get(aux) ?? [];
    list.push({ word: entry.target, bridge: entry.bridge, participle: past.slice(space + 1), group: entry.group });
    byAux.set(aux, list);
  }

  const options = [...byAux.keys()].sort((a, b) => a.localeCompare(b));
  if (options.length !== 2) return [];
  const [rare, common] = [...options].sort((a, b) => byAux.get(a)!.length - byAux.get(b)!.length);
  const rareVerbs = [...byAux.get(rare)!];
  const commonVerbs = [...byAux.get(common)!];

  const items: AuxiliaryItem[] = [];
  for (let n = 0; rareVerbs.length > 0; n++) {
    const take = Math.min(n % 2 === 0 ? 1 : 2, rareVerbs.length);
    if (commonVerbs.length < AUXILIARY_SIZE - take) break;
    const four = [
      ...rareVerbs.splice(0, take).map((v) => ({ ...v, aux: rare })),
      ...commonVerbs.splice(0, AUXILIARY_SIZE - take).map((v) => ({ ...v, aux: common })),
    ];
    const shift = four.map((v) => v.word).join("").length % AUXILIARY_SIZE;
    const rows = four.map((_, i) => four[(i + shift) % AUXILIARY_SIZE]);

    items.push({
      id: `auxiliary:${rows.map((v) => v.word.toLowerCase()).join("-")}`,
      kind: "auxiliary",
      marking: "objective",
      subject: pack.subjects?.er,
      verbs: rows.map(({ word, bridge, participle }) => ({ word, bridge, participle })),
      options,
      answer: rows.map((v) => options.indexOf(v.aux)),
      ...(pack.explains?.auxiliary ? { explains: pack.explains.auxiliary } : {}),
      source: { kind: "word", word: rows[0].word, group: rows[0].group },
    });
  }

  return items;
}

export const ARTICLE: ExerciseKind = {
  id: "article",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (material: Material) => articleItems(material.pack),
};

export const FORM: ExerciseKind = {
  id: "form",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (material: Material) => formItems(material.pack),
};

export const MATCH: ExerciseKind = {
  id: "match",
  answering: "tap",
  decisions: "several",
  marking: "objective",
  fromPack: true,
  generate: (material: Material) => matchItems(material.pack),
};

export const AUXILIARY: ExerciseKind = {
  id: "auxiliary",
  answering: "tap",
  decisions: "several",
  marking: "objective",
  fromPack: true,
  generate: (material: Material) => auxiliaryItems(material.pack),
};
