import type { Paradigm, ParadigmCite } from "../pack.ts";

/**
 * The present paradigms of the nine verbs a learner has to have by heart
 * (DHE-21), all six persons: ich, du, er/si/es, mir, ihr, si.
 *
 * WHY NOT MORE ROWS IN `forms`. The word list's rows (`VocabularyEntry.forms`)
 * have ONE plural row on purpose: `mir/ihr/si` is one form in Zurich German
 * (`unified-plural`), and a separate `ihr` row there turned the form question
 * into one with two right answers. A paradigm is the whole table, and the
 * drill (`conjugate`) knows that three of its cells are one string: it accepts
 * the string for each, and never offers it twice as an option.
 *
 * ORTHOGRAPHY: the pack's own (`cha`, `gaasch`, `gaht`, `gönd`). The one place
 * it differs from how a learner writes is `gaasch`: «gahsch» is the same word
 * in the spelling the learner reached for (owner, 2026-12-05), so it is an
 * accepted variant when typed and never the printed answer. `gaat` is the
 * same for `gaht`, the form the Alemannic Wikipedia's Zurich article prints.
 *
 * SOURCES. Each verb names what it was checked against and says so plainly
 * when that is thin: `read` is a source that was opened for this paradigm
 * and prints the cells it is cited for; `pack` is the word list's own entry
 * (Idiotikon-based, per its `source`), which this repository has not had
 * read by a native Zurich speaker yet. The table in the pull request that
 * added this file lists both.
 */
const SDS = (n: number, name: string, sds: string): ParadigmCite => ({
  source: "kleiner-sprachatlas-online",
  locator: `Karte ${n} «${name}» (SDS ${sds}), read 2026-11-26 for the dialect register`,
  read: true,
});
const ALS: ParadigmCite = {
  source: "als.wikipedia.org «Zürichdeutsch»",
  locator: "Abschnitt «Lautlehre»: «(mir) gönd», «gaa»; Textbeispiele: «gaat», «hät», «händ», «chöne säge»; opened 2026-12-05",
  read: true,
};
const ALS_PLURAL: ParadigmCite = {
  source: "de.wikipedia.org «Zürichdeutsch»",
  locator: "Abschnitt «Gliederung»: «mir/ir/si mached» (Zurich: -ed; Ämtler -id); opened 2026-12-05",
  read: true,
};
const PLURAL_ENDINGS = SDS(115, "Endungen der Verbformen, 1./2./3. Person Plural", "III 34");
const PACK: ParadigmCite = {
  source: "gsw-zh.ts word list (Idiotikon)",
  locator: "the verb's own `forms` row; not yet read by a native Zurich speaker",
  read: false,
};

const plural = (form: string) => ({ mir: form, ihr: form, si: form });

export const GSW_ZH_PARADIGMS: readonly Paradigm[] = [
  {
    verb: "si",
    forms: { ich: "bi", du: "bisch", er: "isch", ...plural("sind") },
    sources: [PACK, PLURAL_ENDINGS],
  },
  {
    verb: "ha",
    forms: { ich: "ha", du: "häsch", er: "hät", ...plural("händ") },
    sources: [SDS(117, "wir haben / ihr habt / sie haben", "III 47"), ALS, PLURAL_ENDINGS],
  },
  {
    verb: "gah",
    forms: { ich: "gang", du: "gaasch", er: "gaht", ...plural("gönd") },
    also: { du: ["gahsch"], er: ["gaat"] },
    sources: [SDS(114, "du gehst / er geht", "III 57"), ALS, PLURAL_ENDINGS],
  },
  {
    verb: "cho",
    forms: { ich: "chume", du: "chunnsch", er: "chunt", ...plural("chömed") },
    sources: [PACK, ALS_PLURAL, PLURAL_ENDINGS],
  },
  {
    verb: "müesse",
    forms: { ich: "mues", du: "muesch", er: "mues", ...plural("müend") },
    sources: [PACK, PLURAL_ENDINGS],
  },
  {
    verb: "chönne",
    forms: { ich: "cha", du: "chasch", er: "cha", ...plural("chönd") },
    sources: [PACK, ALS, PLURAL_ENDINGS],
  },
  {
    verb: "wele",
    forms: { ich: "wott", du: "wotsch", er: "wott", ...plural("wänd") },
    sources: [PACK, PLURAL_ENDINGS],
  },
  {
    verb: "tue",
    forms: { ich: "tue", du: "tuesch", er: "tuet", ...plural("tüend") },
    sources: [PACK, PLURAL_ENDINGS],
  },
  {
    verb: "gseh",
    forms: { ich: "gseh", du: "gsehsch", er: "gseht", ...plural("gsehnd") },
    sources: [PACK, PLURAL_ENDINGS],
  },
];
