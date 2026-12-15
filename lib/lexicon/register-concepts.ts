import { VARIETY } from "../variety/active.ts";
import { CELLS, REFERENCE } from "../dialects/register.ts";
import type { Concept, LexForm } from "./forms.ts";

/**
 * The dialect register (`lib/dialects/register.ts`: the same everyday words
 * across seven areas, each cell read in a source that was opened) as
 * concepts of the shared word list, so the grid (`cells.ts`) can count it
 * beside the atlas.
 *
 * Nothing is written here: every form and its evidence is the register's
 * resolved cell, with the source and the locator it was read at. A cell the
 * register marks «nicht belegt» gives no form, so the grid keeps it unknown.
 * A pattern row (verb endings) is not a word and is left out.
 *
 * A row whose taught form is a course headword (`reference.vocab`) is linked
 * to it, so the Bernese form of that word fills the headword's cell.
 */
export function registerConcepts(): Concept[] {
  const items = VARIETY.family?.register?.items ?? [];
  return items
    .filter((item) => !("pattern" in item.reference))
    .map((item) => {
      const ref = item.reference;
      const cells = CELLS.filter((c) => c.item === item.id);
      const taught = cells.find((c) => c.dialect === REFERENCE)?.form ?? undefined;
      const forms: LexForm[] = cells.flatMap((cell) => {
        if (cell.form === null || cell.sources.length === 0) return [];
        const evidence = cell.sources.map((s) => ({ kind: /\(SDS /.test(s.locator) ? ("atlas" as const) : ("reference" as const), source: s.id, locator: s.locator }));
        const main: LexForm = { area: cell.dialect, text: cell.form, status: "attested", evidence };
        const also: LexForm[] = cell.also.map((v) => ({ area: cell.dialect, ...(v.place ? { place: v.place } : {}), text: v.form, status: "attested", evidence }));
        return [main, ...also];
      });
      return {
        id: `register-${item.id}`,
        meaning: "vocab" in ref ? ref.vocab : item.id,
        ...("vocab" in ref && taught ? { course: taught } : {}),
        forms,
      };
    });
}
