import { VARIETY } from "../variety/active.ts";
import { areasOf, isTaught } from "../variety/family.ts";
import type { DialectRegister, RegisterCite, RegisterItem, RegisterVariant } from "../variety/pack.ts";
import { SOURCES, type SourceId } from "../research/sources.ts";

/**
 * The dialect register, resolved: every item across every compared area.
 *
 * The DATA is the pack's (`family.register`, for Zurich German
 * `lib/variety/packs/gsw-zh-register.ts`): a form is written there once,
 * with the source it was read in. This file only reads it — so swapping the
 * pack swaps the comparison, and nothing here knows a form.
 *
 * The taught area's column is never typed in the register. It is looked up
 * in the pack (its vocabulary, its verb forms, the correction of one of its
 * rules), so the comparison cannot show a form the course does not teach. A
 * pack without a register resolves to nothing, and the page shows no
 * comparison rather than an empty one.
 */
const REGISTER: DialectRegister = VARIETY.family?.register ?? { accessed: "", areas: [], items: [], recognise: {}, profileSources: {} };

/** Area ids, as the pack spells them. */
export type DialectId = string;
/** Item ids; each keys a name in `dialects.items` of the dictionaries. */
export type ItemId = string;
/** Note ids; each keys a sentence in `dialects.notes`. */
export type NoteId = string;

/** The day every source cited was opened and read. */
export const ACCESSED = REGISTER.accessed;
export const DIALECTS: readonly DialectId[] = REGISTER.areas;
export const ITEMS: readonly ItemId[] = REGISTER.items.map((i) => i.id);

/** The column that is always there: the variety the course teaches. */
export const REFERENCE: DialectId = areasOf(VARIETY).find((a) => isTaught(VARIETY, a) && DIALECTS.includes(a.id))?.id ?? DIALECTS[0] ?? "";

/** Where the course teaches the taught form of an item, when it does. */
export type Lesson = NonNullable<RegisterItem["lesson"]>;

const itemOf = (id: ItemId): RegisterItem => {
  const item = REGISTER.items.find((i) => i.id === id);
  if (!item) throw new Error(`dialect register: no item «${id}»`);
  return item;
};

function packVerb([bridge, label]: readonly [string, string]): string {
  const found = (VARIETY.vocabulary ?? []).find((w) => w.bridge === bridge)?.forms?.find((f) => f.label === label);
  if (!found) throw new Error(`dialect register: the pack has no «${label}» form of «${bridge}»`);
  return found.target;
}

function packRule(match: string): { match: string; suggest: string } {
  const found = VARIETY.rules.find((r) => r.match === match);
  if (!found || typeof found.match !== "string" || !found.suggest) {
    throw new Error(`dialect register: the gate has no rule «${match}» with a form of its own`);
  }
  return { match: found.match, suggest: found.suggest };
}

/** The taught form of an item, read from the pack. Throws when the pack moved. */
function referenceForm(item: RegisterItem): string {
  const ref = item.reference;
  if ("vocab" in ref) {
    const entry = (VARIETY.vocabulary ?? []).find((w) => w.bridge === ref.vocab);
    if (!entry) throw new Error(`dialect register: the pack has no word for «${ref.vocab}»`);
    return entry.target;
  }
  if ("verb" in ref) return packVerb(ref.verb);
  if ("suggestOf" in ref) return packRule(ref.suggestOf).suggest;
  return ref.pattern;
}

export type CellSource = { id: SourceId; locator: string; url: string; accessed: string };
export type Variant = { form: string; place?: string };
export type Cell = {
  dialect: DialectId;
  item: ItemId;
  /** Null is «nicht belegt»: no source that was opened gives it. */
  form: string | null;
  /** The source shows the taught type here; `form` is then the taught one. */
  sameAsReference: boolean;
  also: readonly Variant[];
  note?: NoteId;
  sources: readonly CellSource[];
};

const cited = (cite: readonly RegisterCite[]): CellSource[] =>
  cite.map((c) => ({ id: c.source as SourceId, locator: c.locator, url: SOURCES[c.source as SourceId]?.url ?? "", accessed: ACCESSED }));

const variants = (also: readonly RegisterVariant[] = []): Variant[] =>
  also.map((a) => ({ form: "rule" in a ? packRule(a.rule).match : a.form, ...(a.place ? { place: a.place } : {}) }));

function resolve(item: RegisterItem, dialect: DialectId): Cell {
  const reference = referenceForm(item);
  if (dialect === REFERENCE) {
    return { dialect, item: item.id, form: reference, sameAsReference: true, also: variants(item.referenceAlso), sources: cited(item.referenceCite) };
  }
  const raw = item.cells[dialect];
  if (!raw) throw new Error(`dialect register: «${item.id}» has no cell for ${dialect}`);
  if (raw.kind === "none") return { dialect, item: item.id, form: null, sameAsReference: false, also: [], note: raw.note, sources: [] };
  const value = raw.kind === "same" ? reference : raw.kind === "rule" ? packRule(raw.rule).match : raw.form;
  return {
    dialect,
    item: item.id,
    form: value,
    sameAsReference: raw.kind === "same",
    also: variants(raw.also),
    ...(raw.note ? { note: raw.note } : {}),
    sources: cited(raw.cite),
  };
}

/** Every cell, resolved: every item across every dialect. */
export const CELLS: readonly Cell[] = REGISTER.items.flatMap((item) => DIALECTS.map((dialect) => resolve(item, dialect)));

export function cell(item: ItemId, dialect: DialectId): Cell {
  const found = CELLS.find((c) => c.item === item && c.dialect === dialect);
  if (!found) throw new Error(`dialect register: no cell ${item}/${dialect}`);
  return found;
}

export const lessonOf = (item: ItemId): Lesson | undefined => itemOf(item).lesson;
export const isClue = (item: ItemId): boolean => itemOf(item).clue;

/** Per area, the items an ear recognises it by — register rows, so a profile cannot show a form the comparison does not. */
export const RECOGNISE: Readonly<Record<DialectId, readonly ItemId[]>> = REGISTER.recognise;

/** Per area, what its description in the dictionaries rests on. */
export const PROFILE_SOURCES: Readonly<Record<DialectId, readonly SourceId[]>> = REGISTER.profileSources as Record<DialectId, readonly SourceId[]>;

/** The forms typed in the register (not read from the pack), for the test that nothing is typed twice. */
export function typedForms(): string[] {
  const out: string[] = [];
  for (const item of REGISTER.items) {
    for (const v of item.referenceAlso ?? []) if ("form" in v) out.push(v.form);
    for (const raw of Object.values(item.cells)) {
      if (raw.kind === "form") out.push(raw.form);
      if (raw.kind !== "none") for (const v of raw.also ?? []) if ("form" in v) out.push(v.form);
    }
  }
  return out;
}

/** What a pattern reference says the pack must still agree with, for the same test. */
export function patternChecks(): { item: ItemId; packForm: string; ending: string }[] {
  return REGISTER.items.flatMap((item) => {
    const ref = item.reference;
    return "pattern" in ref ? [{ item: item.id, packForm: packVerb(ref.holds), ending: ref.ending }] : [];
  });
}

/** The note ids the register uses, for the test that each has words. */
export const NOTE_IDS: readonly NoteId[] = [...new Set(CELLS.flatMap((c) => (c.note ? [c.note] : [])))];

/** Every source the register cites, each once, most cited first. */
export function registerSources(): SourceId[] {
  const count = new Map<SourceId, number>();
  for (const c of CELLS) for (const s of c.sources) count.set(s.id, (count.get(s.id) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
