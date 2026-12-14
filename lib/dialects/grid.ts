import type { AtlasAreaCount, AtlasData, AtlasWordMap, Differ } from "./atlas-types.ts";

/**
 * THE LEXICON GRID: one meaning × one dialect area → what is said there, how
 * sure we are, and who says so.
 *
 * Language-neutral on purpose. Everything here reads an `AtlasData` (any
 * family's atlas, counted per area by a script) and the pack's own links; no
 * dialect or word is named in this file, so Bernese, Valais German, Romansh
 * idioms or Arabic varieties fill the same grid.
 *
 * THE STATUS LADDER, the same everywhere a form is shown:
 *
 *   attested   a source we opened shows the form there (an atlas count, a
 *              dictionary). It proves the form was said, not that it is said
 *              today: the SDS survey is from 1939–58.
 *   verified   two native speakers of that dialect confirmed it (the review
 *              queue, next). Nothing is verified yet, and nothing pretends
 *              to be.
 *   contested  speakers or sources disagree; shown as such, never asked.
 *
 * And the rule the whole design rests on: a cell with no evidence is
 * UNKNOWN. It is never filled with the taught variety's form.
 */

export type Status = "attested" | "verified" | "contested";

export type CellForm = {
  /** The form as the source writes it; several spellings separated by ", ". */
  form: string;
  /** Places of the area that show it, out of `places`. */
  count: number;
  /** count / places, rounded to a whole percent for display. */
  percent: number;
};

export type Cell =
  | { kind: "forms"; status: Status; places: number; forms: readonly CellForm[]; cite: { source: string; locator: string } }
  | { kind: "unknown" };

/** A form shown by fewer than this share of an area's places is left out of its cell. */
export const MIN_SHARE = 0.15;

/** One atlas map, read for one area. */
export function cellOf(map: AtlasWordMap, area: string, source: string): Cell {
  const count: AtlasAreaCount | undefined = map.areas[area];
  if (!count || count.places === 0) return { kind: "unknown" };
  const forms = count.forms
    .filter(([, n]) => n / count.places >= MIN_SHARE)
    .map(([form, n]) => ({ form, count: n, percent: Math.round((100 * n) / count.places) }));
  if (forms.length === 0) return { kind: "unknown" };
  return { kind: "forms", status: "attested", places: count.places, forms, cite: { source, locator: `SDS ${map.id} «${map.title}»` } };
}

/**
 * Spellings compared as a speaker hears them: case, accents kept, doubled
 * letters and brackets dropped («nüüt» and «nüt», «Spiis(s)e» and «Spiise»).
 */
export function spoken(form: string): string {
  return form
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/(\p{L})\1+/gu, "$1")
    .trim();
}

/** The separate spellings an atlas label holds: «nöd, nöt» → nöd · nöt. */
export function spellings(label: string): string[] {
  return label
    .split(/\s*[,/]\s*|\s+\|\s+/)
    .map((s) => s.replace(/\[[^\]]*\]/g, "").trim())
    .filter(Boolean);
}

/** Whether a cell shows a form (any spelling, any share). */
export function cellShows(cell: Cell, form: string): boolean {
  if (cell.kind !== "forms") return false;
  const want = spoken(form);
  return cell.forms.some((f) => spellings(f.form).some((s) => spoken(s) === want));
}

export type Lexicon = {
  atlas: AtlasData;
  /** Atlas map id → the taught variety's headword it asks for. */
  links: Readonly<Record<string, string>>;
};

/** The word maps that ask for one headword, by the pack's links. */
export function mapsOfWord(lexicon: Lexicon, target: string): AtlasWordMap[] {
  return lexicon.atlas.words.filter((m) => lexicon.links[m.id] === target);
}

/**
 * Where the atlas and the course disagree about the taught variety itself:
 * the course's headword is not the commonest form the atlas shows for the
 * reference area. Each is a question for a native speaker, not a correction:
 * the atlas is 70 years old and the course is about today.
 */
export function referenceDisagreements(lexicon: Lexicon, source: string): { map: string; title: string; ours: string; atlas: readonly CellForm[]; minority: boolean }[] {
  const out: { map: string; title: string; ours: string; atlas: readonly CellForm[]; minority: boolean }[] = [];
  for (const map of lexicon.atlas.words) {
    const ours = lexicon.links[map.id];
    if (!ours) continue;
    const cell = cellOf(map, lexicon.atlas.reference, source);
    if (cell.kind !== "forms") continue;
    const top = cell.forms[0]!;
    if (spellings(top.form).some((s) => spoken(s) === spoken(ours))) continue;
    out.push({ map: map.id, title: map.title, ours, atlas: cell.forms, minority: cellShows(cell, ours) });
  }
  return out;
}

/** Share of compared maps on which two areas' commonest forms differ. */
export const share = ([differ, compared]: Differ): number => (compared === 0 ? 0 : differ / compared);

/** Every other area by its distance from `area`, nearest first. */
export function neighboursOf(lexicon: Lexicon, area: string, by: "all" | "sounds" | "words" = "all") {
  const row = lexicon.atlas.distances[area] ?? {};
  return Object.entries(row)
    .map(([other, d]) => ({ area: other, differ: d[by], share: share(d[by]) }))
    .sort((a, b) => a.share - b.share);
}

/**
 * How set apart each area is: its mean distance to every other area, the
 * plainest dialectometric answer to «which dialect is the most different?».
 */
export function apartness(lexicon: Lexicon, by: "all" | "sounds" | "words" = "all") {
  return Object.keys(lexicon.atlas.distances)
    .map((area) => {
      const row = Object.values(lexicon.atlas.distances[area]!);
      const differ = row.reduce((s, d) => s + d[by][0], 0);
      const compared = row.reduce((s, d) => s + d[by][1], 0);
      return { area, share: compared === 0 ? 0 : differ / compared };
    })
    .sort((a, b) => b.share - a.share);
}

/**
 * The words where an area's commonest form shares nothing with the reference
 * area's: what a learner from the reference would trip on there.
 */
export function differingWords(lexicon: Lexicon, area: string, source: string) {
  const ref = lexicon.atlas.reference;
  return lexicon.atlas.words.flatMap((map) => {
    const theirs = cellOf(map, area, source);
    const ours = cellOf(map, ref, source);
    if (theirs.kind !== "forms" || ours.kind !== "forms") return [];
    const top = spellings(theirs.forms[0]!.form).map(spoken);
    const refAll = ours.forms.flatMap((f) => spellings(f.form).map(spoken));
    if (top.some((s) => refAll.includes(s))) return [];
    return [{ map, theirs, ours }];
  });
}

/**
 * Forms that give an area away: most of its places say it, and no other
 * area's places reach `elsewhere` of theirs. The material of «guess the
 * dialect»: the answer is checkable, because the counts are.
 */
export function giveaways(lexicon: Lexicon, { within = 0.5, elsewhere = 0.1 } = {}) {
  const out: { map: AtlasWordMap; area: string; form: string; percent: number }[] = [];
  for (const map of lexicon.atlas.words) {
    for (const [area, count] of Object.entries(map.areas)) {
      for (const [form, n] of count.forms) {
        if (n / count.places < within) continue;
        const shared = Object.entries(map.areas).some(
          ([other, c]) => other !== area && (c.forms.find(([f]) => f === form)?.[1] ?? 0) / c.places >= elsewhere,
        );
        if (!shared) out.push({ map, area, form, percent: Math.round((100 * n) / count.places) });
      }
    }
  }
  return out;
}

/** A «which dialect says this?» question: one form, the area that leads it. */
export type GuessItem = { map: AtlasWordMap; form: string; area: string; percent: number; runnerUp?: { area: string; percent: number } };

/**
 * One question per form an area clearly leads: at least `lead` of its places
 * say it, and no other area reaches half that share. Gentler than
 * `giveaways`, so an area whose forms its neighbours share (Bern with
 * Solothurn) still gets questions, and the reveal can say who comes second.
 * Map titles holding a fragment («Augen-(brauen)», «an-») or a slot («5 [vor]
 * 6 Uhr») are left out, and so are labels that list whole phrases: none is a
 * word anybody would ask about on its own.
 */
export function guessItems(lexicon: Lexicon, { lead = 0.5 } = {}): GuessItem[] {
  const out: GuessItem[] = [];
  for (const map of lexicon.atlas.words) {
    if (/[-[]/.test(map.title)) continue;
    const forms = new Set(Object.values(map.areas).flatMap((c) => c.forms.map(([f]) => f)).filter((f) => !f.includes(" / ")));
    for (const form of forms) {
      const shares = Object.entries(map.areas)
        .map(([area, c]) => ({ area, share: (c.forms.find(([f]) => f === form)?.[1] ?? 0) / c.places }))
        .sort((a, b) => b.share - a.share);
      const [first, second] = shares;
      if (!first || first.share < lead) continue;
      if (second && second.share >= first.share / 2) continue;
      out.push({
        map,
        form,
        area: first.area,
        percent: Math.round(first.share * 100),
        ...(second && second.share > 0 ? { runnerUp: { area: second.area, percent: Math.round(second.share * 100) } } : {}),
      });
    }
  }
  return out;
}

/**
 * An atlas label as a learner reads it: its first `n` spellings, with the
 * atlas's optional-letter brackets resolved to the full form
 * («Spri(i)s(s)e» → «Spriisse»). The full label stays in the data.
 */
export function headline(label: string, n = 2): string {
  return spellings(label)
    .slice(0, n)
    .map((s) => s.replace(/[()]/g, ""))
    .join(", ");
}
