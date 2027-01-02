/**
 * Writing in a dialect that is no course: «auf Walliserdeutsch» (the owner,
 * 2027-01-02: «the way a person from Wallis would write»).
 *
 * Measured closed book, a model writes Valais German too unreliably to be let
 * loose (`docs/product/dialect-writing-test-2026-12-14.md`). So it does not
 * write from memory alone: the area's own attested forms go with the request,
 * from the word atlas and the dialect register, each of which carries its
 * source. No form is written here. What the model adds beyond them nobody has
 * checked, and the learner is told so (`chat.tasks.areaDraft`).
 */
import { AREA_REQUESTS } from "../../i18n/dictionaries/language-names.ts";
import { CELLS, DIALECTS, ITEMS } from "../../dialects/register.ts";
import { GRID } from "../../dialects/grid-active.ts";
import { atlasCovers, dialectWords } from "../../dialects/by-area.ts";

/** A form fewer places than this say is somebody's, not the area's. */
const MOST_PLACES = 50;

/** The area's forms as «Standard German: form», the register's first. */
export function areaForms(area: string): string[] {
  const register = CELLS.filter((c) => c.dialect === area && c.form !== null).map((c) => `${c.item}: ${c.form}`);
  const atlas = GRID
    ? dialectWords(GRID, area).flatMap((w) => {
        const form = w.forms?.[0];
        return form && form.percent >= MOST_PLACES ? [`${w.meaning}: ${form.form}`] : [];
      })
    : [];
  return [...register, ...atlas];
}

/** Whether there is anything attested to write this area's dialect from. */
export const canWriteArea = (area: string): boolean => DIALECTS.includes(area) && ITEMS.length > 0 && GRID !== undefined && atlasCovers(GRID, area);

/**
 * The register's items whose words mean one thing only, so that the taught
 * area's form can be replaced by this area's wherever it stands. Not «wir»
 * («mir» is also "to me") and not «haben».
 */
const ONE_MEANING = new Set(["nicht", "etwas", "kind", "hund", "abend", "butter", "kartoffel"]);
const WORD = /^\p{L}+$/u;

/** The draft with the other areas' words put into this area's: models fall back to Zurich («öppis» for «appas»). */
export function inAreaForms(text: string, area: string): string {
  let out = text;
  for (const item of ONE_MEANING) {
    const here = CELLS.find((c) => c.item === item && c.dialect === area);
    if (!here?.form || !WORD.test(here.form)) continue;
    const fine = new Set([here.form, ...here.also.map((v) => v.form)].map((f) => f.toLocaleLowerCase()));
    const theirs = new Set(
      CELLS.filter((c) => c.item === item && c.dialect !== area && c.form !== null)
        .flatMap((c) => [c.form as string, ...c.also.map((v) => v.form)])
        .filter((f) => WORD.test(f) && !fine.has(f.toLocaleLowerCase())),
    );
    for (const form of theirs) {
      out = out.replace(new RegExp(`(?<!\\p{L})${form}(?!\\p{L})`, "giu"), (found) =>
        found[0] === found[0]!.toLocaleUpperCase() ? here.form![0]!.toLocaleUpperCase() + here.form!.slice(1) : here.form!,
      );
    }
  }
  return out;
}

export function areaInstruction(area: string): string {
  return [
    "WRITE IT THE WAY PEOPLE FROM THERE TEXT EACH OTHER: whole sentences in their dialect, in simple everyday spelling, no written standard and no forms of other areas.",
    "These forms are recorded there (the written standard: theirs; where several are given, pick one and keep to it). Wherever the message needs one of these words, use it, and let its sounds and endings guide the other words:",
    areaForms(area).join("; "),
    AREA_REQUESTS.find((a) => a.id === area)?.grammar ?? "",
    "Where you are not sure of a word, say it with one you are sure of. Do not put in a colourful local word only to sound local.",
  ].filter(Boolean).join("\n");
}
