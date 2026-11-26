import type { DialectRegister, RegisterCell, RegisterCite, RegisterVariant } from "../pack.ts";

/**
 * The same everyday words in seven Swiss German dialects — the register the
 * dialects page compares, recognises and narrows down from.
 *
 * HOW IT WAS READ. Most cells are maps of the online Kleiner Sprachatlas (the
 * SDS survey of 1939–58, redrawn), read at full resolution at the map's own
 * dot for the area's reference town (the pack's `town`; Brig, which the maps
 * do not mark, was placed from its coordinates). A colour's form is the label
 * the map prints in that colour. The locator names the map and its SDS
 * number; the Wikipedia articles are secondary and name their section.
 *
 * THREE RULES, each held by `lib/dialects/register.test.ts`:
 *
 *   1. Every form has a source that was opened, all of them on `accessed`.
 *   2. Zurich is never typed here: its column is read from the pack.
 *   3. A cell nobody could read safely is `none`. Chur sits exactly on a
 *      boundary on four of these maps (gehen, Abend, haben, Kartoffel).
 *
 * CORRECTED ON THE SECOND READING (2026-11-26): Basel's «etwas» is the
 * «eppis» type, not Zurich's; Lucerne says «mier»; St. Gallen's «wir haben»
 * is «hend» (the umlautless «hand» is north of the town and, per Wikipedia,
 * the older form, now commonest in the Rhine valley); St. Gallen's «Kind» is
 * «Chend» (Wikipedia's table, from the SDS); Chur's «etwas» is filled from
 * map 5, where the town's dot lies inside the «eppis» band.
 */

const K = (n: number, name: string, sds: string): RegisterCite => ({
  source: "ksds-online",
  locator: `Karte ${n} «${name}» (SDS ${sds})`,
});
const W = (source: string, locator: string): RegisterCite => ({ source, locator });

type Extra = { also?: RegisterVariant[]; note?: string };
const form = (value: string, cite: RegisterCite[], extra: Extra = {}): RegisterCell => ({ kind: "form", form: value, cite, ...extra });
const rule = (match: string, cite: RegisterCite[], extra: Extra = {}): RegisterCell => ({ kind: "rule", rule: match, cite, ...extra });
const same = (cite: RegisterCite[], extra: Extra = {}): RegisterCell => ({ kind: "same", cite, ...extra });
const none = (note = "boundary"): RegisterCell => ({ kind: "none", note });

const NICHT = K(3, "nicht, betont im Satzauslaut", "IV 165");
const ETWAS = K(5, "etwas", "III 226");
const KIND = K(96, "Kind, germ. k-", "II 94");
const HUND = K(101, "Hund, mhd. -nt", "II 120");
const GEHT = K(114, "du gehst / er geht", "III 57");
const WIR = K(107, "wir, betont", "III 203");
const HABEN = K(117, "wir haben / ihr habt / sie haben", "III 47");
const PLURAL = K(115, "Endungen der Verbformen, 1./2./3. Person Plural", "III 34");
const ABEND = K(79, "Abend, mhd. â", "I 61");
const BUTTER = K(28, "Butter", "V 179");
const KARTOFFEL = K(52, "Kartoffel", "VI 202");
const BERN = W("wikipedia-berndeutsch", "Abschnitt «Aussprache»: l-Vokalisierung, nd-Velarisierung");
const OST_GRAMMATIK = W("wikipedia-ostschweizer-dialekt", "Abschnitt «Grammatik»");
const OST_TABELLE = (row: string, forms: string) =>
  W("wikipedia-ostschweizer-dialekt", `Abschnitt «Binnengliederung», Tabelle: ${row} ${forms}`);
const WALLIS_TEXTE = W("wikipedia-walliserdeutsch", "Abschnitt «Textbeispiel»: Lötschental und Ernen");

export const GSW_DIALECT_REGISTER: DialectRegister = {
  accessed: "2026-11-26",
  areas: [
    "zueriduetsch",
    "baerndueuetsch",
    "baseldytsch",
    "innerschwyzertuetsch",
    "ostschwiizertuetsch",
    "buendnerdueuetsch",
    "wallisertitsch",
  ],
  items: [
    {
      id: "nicht",
      reference: { vocab: "nicht" },
      referenceCite: [NICHT, W("wikipedia-zuerichdeutsch", "Abschnitt «Charakteristika der regionalen Formen»")],
      referenceAlso: [{ rule: "nid", place: "Winterthur, Weinland" }, { form: "nüd", place: "Unterland" }],
      clue: true,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: form("niid", [NICHT], { also: [{ form: "niit" }] }),
        baseldytsch: rule("nit", [NICHT], { also: [{ rule: "nid" }] }),
        innerschwyzertuetsch: form("niid", [NICHT], { also: [{ form: "niit" }, { form: "need" }, { form: "neet" }] }),
        ostschwiizertuetsch: same([NICHT], { also: [{ form: "nüüd", place: "Appenzell" }, { form: "nüüt", place: "Appenzell" }] }),
        buendnerdueuetsch: rule("nit", [NICHT], { also: [{ rule: "nid" }, { form: "ni" }] }),
        wallisertitsch: rule("nit", [NICHT], { also: [{ rule: "nid" }, { form: "niid" }, { form: "niit" }] }),
      },
    },
    {
      id: "etwas",
      reference: { vocab: "etwas" },
      referenceCite: [ETWAS],
      clue: true,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: same([ETWAS]),
        baseldytsch: form("eppis", [ETWAS], { also: [{ form: "eppes" }] }),
        innerschwyzertuetsch: same([ETWAS]),
        ostschwiizertuetsch: same([ETWAS, W("wikipedia-ostschweizer-dialekt", "Abschnitt «Wortschatz»: das Wort für «etwas»")], {
          also: [{ rule: "näbis", place: "Appenzell, Toggenburg" }],
        }),
        buendnerdueuetsch: form("eppis", [ETWAS, OST_TABELLE("Churerdeutsch", "«epǝs (ǝswas)»")], { also: [{ form: "eppes" }, { rule: "eswas" }] }),
        wallisertitsch: rule("appas", [ETWAS, W("idiotikon-oepper-naebis", "Walliser bzw. Walser «eswär, eswas»")], {
          also: [{ rule: "eswas" }, { form: "eppis" }],
        }),
      },
    },
    {
      id: "kind",
      reference: { vocab: "Kind" },
      referenceCite: [KIND],
      clue: true,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: form("Ching", [BERN, KIND]),
        baseldytsch: form("Khind", [KIND, W("wikipedia-baseldeutsch", "Abschnitt «Typische Merkmale»: unverschobenes k")]),
        innerschwyzertuetsch: same([KIND]),
        ostschwiizertuetsch: form("Chend", [OST_TABELLE("Fürstenland (St. Galler Deutsch)", "«s Chend»"), KIND], {
          also: [{ form: "Kchind", place: "St. Galler Rheintal" }],
        }),
        buendnerdueuetsch: form("Khind", [KIND, W("wikipedia-ostschweizer-dialekt", "Abschnitt «Konsonanten»: Churer Rheintal «Khind»")]),
        wallisertitsch: same([KIND]),
      },
    },
    {
      id: "hund",
      reference: { suggestOf: "Hung" },
      referenceCite: [HUND],
      clue: true,
      cells: {
        baerndueuetsch: rule("Hung", [HUND, BERN]),
        baseldytsch: same([HUND]),
        innerschwyzertuetsch: same([HUND]),
        ostschwiizertuetsch: same([HUND]),
        buendnerdueuetsch: same([HUND]),
        wallisertitsch: form("Hunt", [HUND]),
      },
    },
    {
      id: "milch",
      reference: { suggestOf: "Miuch" },
      referenceCite: [W("wikipedia-berndeutsch", "Abschnitt «Aussprache»: «Miuch» gegenüber den anderen hochalemannischen Dialekten")],
      clue: true,
      cells: {
        baerndueuetsch: rule("Miuch", [BERN]),
        baseldytsch: none("noSource"),
        innerschwyzertuetsch: none("noSource"),
        ostschwiizertuetsch: form("Melch", [OST_GRAMMATIK]),
        buendnerdueuetsch: none("noSource"),
        wallisertitsch: same([WALLIS_TEXTE], { also: [{ rule: "Miuch", place: "Ernen" }], note: "byVillage" }),
      },
    },
    {
      id: "geht",
      reference: { verb: ["gehen", "er"] },
      referenceCite: [GEHT],
      referenceAlso: [{ form: "goot" }],
      clue: true,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: rule("geit", [GEHT]),
        baseldytsch: form("goot", [GEHT]),
        innerschwyzertuetsch: form("gòòt", [GEHT]),
        ostschwiizertuetsch: form("gòòt", [GEHT]),
        buendnerdueuetsch: none(),
        wallisertitsch: rule("geit", [GEHT, WALLIS_TEXTE]),
      },
    },
    {
      id: "wir",
      reference: { vocab: "wir" },
      referenceCite: [WIR],
      clue: true,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: same([WIR]),
        baseldytsch: same([WIR]),
        innerschwyzertuetsch: form("mier", [WIR]),
        ostschwiizertuetsch: same([WIR], { also: [{ form: "mier" }] }),
        buendnerdueuetsch: form("mier", [WIR]),
        wallisertitsch: rule("wier", [WIR]),
      },
    },
    {
      id: "haben",
      reference: { verb: ["haben", "mir"] },
      referenceCite: [HABEN],
      clue: true,
      lesson: { route: "grammar", topic: "unified-plural" },
      cells: {
        baerndueuetsch: form("hei", [HABEN, W("wikipedia-berndeutsch", "Abschnitt «Beugung»: «mir/si hei – dihr heit»")]),
        baseldytsch: form("hän", [HABEN]),
        innerschwyzertuetsch: form("hend", [HABEN]),
        ostschwiizertuetsch: form("hend", [HABEN, OST_GRAMMATIK], { also: [{ form: "hand", place: "Rheintal" }], note: "olderForm" }),
        buendnerdueuetsch: none(),
        wallisertitsch: form("hei", [HABEN]),
      },
    },
    {
      id: "plural",
      reference: { pattern: "-ed · -ed · -ed", holds: ["machen", "mir"], ending: "ed" },
      referenceCite: [PLURAL],
      clue: false,
      lesson: { route: "grammar", topic: "unified-plural" },
      cells: {
        baerndueuetsch: form("-e · -it · -e", [PLURAL]),
        baseldytsch: form("-e · -e · -e", [PLURAL, W("wikipedia-schweizerdeutsch", "Abschnitt «Weitergehende Unterschiede»: Basel-Stadt «mir/ir/si mache»")]),
        innerschwyzertuetsch: form("-id · -id · -id", [PLURAL]),
        ostschwiizertuetsch: form("-id · -id · -id", [PLURAL]),
        buendnerdueuetsch: form("-end · -end · -end", [W("wikipedia-buendnerdeutsch", "Abschnitt «Begriff und Charakterisierung»: «mir/ir/si mahend»"), PLURAL], {
          note: "churPlural",
        }),
        wallisertitsch: form("-e · -et · -unt", [PLURAL], { also: [{ form: "-ent" }] }),
      },
    },
    {
      id: "abend",
      reference: { vocab: "Abend" },
      referenceCite: [ABEND],
      clue: true,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: form("Aabe", [ABEND]),
        baseldytsch: form("Oobe", [ABEND]),
        innerschwyzertuetsch: form("Òòbe", [ABEND]),
        ostschwiizertuetsch: form("Òòbet", [ABEND]),
        buendnerdueuetsch: none(),
        wallisertitsch: form("Aabu", [ABEND], { also: [{ form: "Aabut" }, { form: "Aabunt" }] }),
      },
    },
    {
      id: "butter",
      reference: { vocab: "Butter" },
      referenceCite: [BUTTER],
      clue: true,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: same([BUTTER]),
        baseldytsch: form("Ang-ge", [BUTTER]),
        innerschwyzertuetsch: same([BUTTER]),
        ostschwiizertuetsch: form("Schmaalz", [BUTTER, W("wikipedia-ostschweizer-dialekt", "Abschnitt «Wortschatz»: «Schmaalz (Butter)»")]),
        buendnerdueuetsch: form("Butter", [BUTTER], { also: [{ form: "Schmaalz" }] }),
        wallisertitsch: form("Aichu", [BUTTER], { also: [{ form: "Aihu" }] }),
      },
    },
    {
      id: "kartoffel",
      reference: { vocab: "Kartoffel" },
      referenceCite: [KARTOFFEL],
      clue: false,
      lesson: { route: "vocabulary" },
      cells: {
        baerndueuetsch: same([KARTOFFEL]),
        baseldytsch: same([KARTOFFEL]),
        innerschwyzertuetsch: same([KARTOFFEL], { also: [{ form: "Häppere" }, { rule: "Gumel", place: "Schwyz" }] }),
        ostschwiizertuetsch: form("Ärdöpfel", [KARTOFFEL]),
        buendnerdueuetsch: none(),
        wallisertitsch: rule("Häärpfel", [KARTOFFEL, WALLIS_TEXTE]),
      },
    },
  ],
  recognise: {
    zueriduetsch: ["nicht", "geht", "abend"],
    baerndueuetsch: ["milch", "hund", "geht"],
    baseldytsch: ["kind", "abend", "plural"],
    innerschwyzertuetsch: ["wir", "abend", "plural"],
    ostschwiizertuetsch: ["abend", "butter", "kind"],
    buendnerdueuetsch: ["kind", "wir", "nicht"],
    wallisertitsch: ["wir", "hund", "abend"],
  },
  profileSources: {
    zueriduetsch: ["wikipedia-zuerichdeutsch"],
    baerndueuetsch: ["wikipedia-berndeutsch"],
    baseldytsch: ["wikipedia-baseldeutsch"],
    innerschwyzertuetsch: ["wikipedia-kanton-luzern", "wikipedia-schweizerdeutsch"],
    ostschwiizertuetsch: ["wikipedia-ostschweizer-dialekt"],
    buendnerdueuetsch: ["wikipedia-buendnerdeutsch", "wikipedia-churerdeutsch"],
    wallisertitsch: ["wikipedia-walliserdeutsch", "wikipedia-schweizerdeutsch"],
  },
};
