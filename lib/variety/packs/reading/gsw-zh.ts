import type { ReadingMark, ReadingPack } from "../../reading.ts";
import { SOURCED } from "./gsw-zh-sourced.ts";

/**
 * What a Zurich German reading text must not contain, beyond what the chat
 * gate (`ZURICH_GERMAN.rules` and `.leaks`) already refuses.
 *
 * THREE KINDS, and the difference decides what each needs behind it.
 *
 * OTHER DIALECTS (`kind: "dialect"`). A claim about where a form is from,
 * so each names where that is described, and a test refuses one without a
 * source. Both sources are the German Wikipedia's articles on the dialect,
 * opened on 2026-11-26: «Berndeutsch» lists l-vocalisation (Miuch, Esu),
 * nd-velarisation (Ching, angers), the neuter article «ds», the diphthongs of
 * «Frou» and «zwöi», the words «gäng/geng/ging» and the shibboleths
 * «äuwä/äuä», «Gieu»; «Baseldeutsch» lists the unrounding of «scheen» and
 * «grien», «dytsch» and «meeglig». The list is short on purpose:
 * it is the forms a source names, not the forms somebody remembers.
 *
 * ONE DISAGREEMENT, recorded rather than hidden: the course's own word list
 * teaches «gäng» for «immer» (sourced to the Idiotikon, which records the
 * word; it does not say Zurich). The article calls it a Bernese peculiarity.
 * A reading text is held to the stricter reading, and the vocabulary entry is
 * left for the native review that the whole pack is waiting for.
 *
 * THE STANDARD LANGUAGE (`kind: "standard"`). Two shapes rather than words,
 * so they reach forms no list has: a word ending in «-en», where Zurich
 * German drops the n (mache, Minute, de Garte), and a participle that kept
 * its «ge-» in front of the stem (gemacht for gmacht; the pack's `participles`
 * topic). Neither needs a source outside this pack, because the claim is
 * about the pack: a test checks that not one of the course's own lines has
 * either shape.
 *
 * ANOTHER SPELLING (`kind: "spelling"`). Zurich German has no official
 * spelling and none of these is wrong. A text that writes «Schtund», «Bäi», «sy»
 * or «dr» is in a convention this course does not use, and a learner should meet
 * a word the same way twice. Checked the same way: the course's own lines
 * never write them.
 */
const MARKS: readonly ReadingMark[] = [
  // Bern.
  ...(["gäng", "geng", "ging"] as const).map(
    (match): ReadingMark => ({
      match,
      kind: "dialect",
      severity: "foreign",
      origin: "Bern",
      reason: "Named as a Bernese word for «immer» (gäng/geng/ging).",
      suggest: "immer",
      sources: ["wikipedia-berndeutsch"],
    }),
  ),
  { match: "Ching", kind: "dialect", severity: "foreign", origin: "Bern", reason: "nd as ng (Bern): «Ching» for Kind.", suggest: "Chind", sources: ["wikipedia-berndeutsch"] },
  { match: "angers", kind: "dialect", severity: "foreign", origin: "Bern", reason: "nd as ng (Bern): «angers» for anders.", suggest: "anders", sources: ["wikipedia-berndeutsch"] },
  { match: "Esu", kind: "dialect", severity: "foreign", origin: "Bern", reason: "l-vocalisation (Bern): «Esu» for Esel.", suggest: "Esel", sources: ["wikipedia-berndeutsch"] },
  { match: "ds", kind: "dialect", severity: "foreign", origin: "Bern", reason: "The neuter article of the source's Bernese example («ds groosse Ching»); the course writes «s».", suggest: "s", sources: ["wikipedia-berndeutsch"] },
  { match: "Frou", kind: "dialect", severity: "foreign", origin: "Bern", reason: "Bern's diphthong in «Frou»; Zurich says «Frau».", suggest: "Frau", sources: ["wikipedia-berndeutsch"] },
  { match: "zwöi", kind: "dialect", severity: "foreign", origin: "Bern", reason: "Bern's «zwöi Ching»; Zurich says «zwei».", suggest: "zwei", sources: ["wikipedia-berndeutsch"] },
  { match: "äuwä", kind: "dialect", severity: "foreign", origin: "Bern", reason: "A Bernese shibboleth («äuwä/äuä»).", sources: ["wikipedia-berndeutsch"] },
  { match: "äuä", kind: "dialect", severity: "foreign", origin: "Bern", reason: "A Bernese shibboleth («äuwä/äuä»).", sources: ["wikipedia-berndeutsch"] },
  { match: "Gieu", kind: "dialect", severity: "foreign", origin: "Bern", reason: "A Bernese shibboleth: «Gieu» for a boy.", suggest: "Bueb", sources: ["wikipedia-berndeutsch"] },
  // Basel.
  { match: "scheen", kind: "dialect", severity: "foreign", origin: "Basel", reason: "Basel's unrounded «scheen»; Zurich says «schön».", suggest: "schön", sources: ["wikipedia-baseldeutsch"] },
  { match: "grien", kind: "dialect", severity: "foreign", origin: "Basel", reason: "Basel's unrounded «grien»; Zurich says «grüen».", suggest: "grüen", sources: ["wikipedia-baseldeutsch"] },
  { match: /(?<!\p{L})\p{L}*dytsch\p{L}*/giu, display: "…dytsch", kind: "dialect", severity: "foreign", origin: "Basel", reason: "Basel's «dytsch»; Zurich says «dütsch».", suggest: "dütsch", sources: ["wikipedia-baseldeutsch"] },
  { match: "meeglig", kind: "dialect", severity: "foreign", origin: "Basel", reason: "Basel's «-lig» in «meeglig»; Zurich says «mögli».", suggest: "mögli", sources: ["wikipedia-baseldeutsch"] },

  // The standard language, by shape.
  {
    match: /(?<!\p{L})\p{L}{3,}en(?!\p{L})/gu,
    display: "…en",
    kind: "standard",
    severity: "foreign",
    origin: "Standard German",
    reason: "A word ending in «-en». Zurich German drops the n: mache, Minute, Garte.",
    suggest: "-e",
  },
  {
    // The pack's own leak rule takes «-ung» and «-ungen»; this is the same
    // suffix with the dialect's plural ending on it (Veröffentlichunge).
    match: /(?<!\p{L})\p{Lu}\p{Ll}+(?<![Ss]pr|[Ss]chw)unge(?!\p{L})/gu,
    display: "-unge",
    kind: "standard",
    severity: "foreign",
    origin: "Standard German",
    reason: "The standard suffix «-ung» with a dialect plural. Zurich German says «-ige»: Wohnige, Ziitige.",
    suggest: "-ige",
  },
  {
    match: /(?<!\p{L})ge\p{Ll}{3,}(?:t|en)(?!\p{L})/gu,
    display: "ge…t",
    kind: "standard",
    severity: "foreign",
    origin: "Standard German",
    reason: "A participle with the standard «ge-». Zurich German says gmacht, gseit, gsi.",
    suggest: "g-",
  },

  // Another spelling of the same dialect.
  {
    match: /(?<!\p{L})sch[tp]\p{L}+/giu,
    display: "Scht…, Schp…",
    kind: "spelling",
    severity: "dispreferred",
    reason: "House spelling writes St- and Sp- at the start of a word (Stund, spööter).",
  },
  {
    match: /(?<!\p{L})\p{L}*äi\p{L}*/giu,
    display: "…äi…",
    kind: "spelling",
    severity: "dispreferred",
    reason: "House spelling writes ei (deheim, Meitli), not the Dieth «äi».",
  },
  {
    // «Sorry», «Handy», «Hobby» keep their y; «sy», «lyt», «Schwyz» are the Dieth long i.
    match: /(?<!\p{L})(?!\p{L}{2,}[rdbtn]y(?!\p{L}))\p{L}*y\p{L}*/giu,
    display: "…y…",
    kind: "spelling",
    severity: "dispreferred",
    reason: "House spelling writes the long i as ii (Ziit, bliibe), not as y.",
  },
  {
    match: /(?<!\p{L})(?!Mai)\p{L}*ai\p{L}*/giu,
    display: "…ai…",
    kind: "spelling",
    severity: "dispreferred",
    reason: "House spelling writes ei (gseit, heisst), not ai.",
  },
  {
    match: /(?<!\p{L})\p{L}{1,2}['’]\s?\p{L}+/gu,
    display: "d'…",
    kind: "spelling",
    severity: "dispreferred",
    reason: "House spelling writes the short article as its own word, with no apostrophe (d Frau, s Tram, z spaat).",
  },
  { match: "häd", kind: "spelling", severity: "dispreferred", reason: "House form is «hät», as for «het» in the chat gate.", suggest: "hät" },
  { match: "gid", kind: "spelling", severity: "dispreferred", reason: "House form is «git».", suggest: "git" },
  { match: "na", kind: "spelling", severity: "dispreferred", reason: "House form is «no».", suggest: "no" },
  { match: "ä", kind: "spelling", severity: "dispreferred", reason: "House form of the article is «e».", suggest: "e" },
  { match: "äs", kind: "spelling", severity: "dispreferred", reason: "House form is «es».", suggest: "es" },
  { match: "dr", kind: "spelling", severity: "dispreferred", reason: "House form of the article is «de».", suggest: "de" },
  { match: "t", kind: "spelling", severity: "dispreferred", reason: "The article written as it sounds before a consonant («t Grasshoppers»); the course writes «d».", suggest: "d" },
];

/**
 * Pairs that fold to one spelling and are two words, each read in the lines
 * it occurs in: the article and the demonstrative (de, dä; di, die), the
 * article and the conjunction (das, dass), the pronoun's unstressed and
 * stressed forms (si, sie), the prefix and the interjection (aa, ah), and
 * two nouns and a preposition that fold onto a verb (Sätz and setz, statt
 * and staht).
 */
const DISTINCT: readonly (readonly string[])[] = [
  ["de", "dä"],
  ["di", "die"],
  ["das", "dass"],
  ["si", "sie"],
  ["aa", "ah"],
  ["sätz", "setz"],
  ["statt", "staht"],
];

export const ZURICH_READING: ReadingPack = { marks: MARKS, distinct: DISTINCT, sourced: SOURCED.texts, harvest: SOURCED.harvest };
