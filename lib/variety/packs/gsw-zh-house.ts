import type { HouseMark } from "../pack.ts";

/**
 * What a line the course prints in Zurich German must not contain beyond
 * what the chat gate (`rules` and `leaks`) already refuses. Read by the one
 * purity gate (`lib/variety/purity.ts`).
 *
 * THE STANDARD LANGUAGE (`kind: "standard"`). Shapes rather than words, so
 * they reach forms no list has: a word ending in «-en», where Zurich German
 * drops the n (mache, Minute, de Garte), «-ung» with the dialect's plural on
 * it, and a participle that kept its «ge-» (gemacht for gmacht; the pack's
 * `participles` topic). The claim is about this pack, so a test checks that
 * not one of the course's own lines has either shape.
 *
 * ANOTHER SPELLING (`kind: "spelling"`). Zurich German has no official
 * spelling and none of these is wrong. A text that writes «Schtund», «Bäi»,
 * «sy» or «dr» is in a convention this course does not use, and a learner
 * should meet a word the same way twice. Checked the same way: the course's
 * own lines never write them.
 *
 * Marked forms of OTHER DIALECTS are not here: they are the pack's regional
 * `rules`, each with its source, one list for the chat and for print.
 */
export const HOUSE_MARKS: readonly HouseMark[] = [
  // The standard language, by shape.
  {
    // Not after ü: «grüen» is the dialect's own diphthong, not an ending.
    match: /(?<!\p{L})\p{L}{3,}(?<!ü)en(?!\p{L})/gu,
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
    // «Mai», «Mail» and the English «Training» keep their ai.
    match: /(?<!\p{L})(?!Mai|Training)\p{L}*ai\p{L}*/giu,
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
    fix: { from: "['’]\\s?", to: " " },
  },
  // Forms the chat wrote live (2026-12-17, the newcomer evaluation) where the
  // course writes another: «Es isch scho spaat.» (evening-unrest),
  // «Ich chume spööter» (drills), «Mir warted scho zäh Minute.» (tram).
  { match: "spöt", kind: "spelling", severity: "dispreferred", reason: "House form is «spaat», as the course writes it: «Es isch scho spaat.»", suggest: "spaat" },
  { match: "spöter", kind: "spelling", severity: "dispreferred", reason: "House form is «spööter», as the course writes it: «Ich chume spööter.»", suggest: "spööter" },
  { match: "Minüte", kind: "spelling", severity: "dispreferred", reason: "House form is «Minute», as the course writes it: «Mir warted scho zäh Minute.»", suggest: "Minute" },
  { match: "häd", kind: "spelling", severity: "dispreferred", reason: "House form is «hät», as for «het» in the chat gate.", suggest: "hät" },
  { match: "gid", kind: "spelling", severity: "dispreferred", reason: "House form is «git».", suggest: "git" },
  { match: "na", kind: "spelling", severity: "dispreferred", reason: "House form is «no».", suggest: "no" },
  { match: "ä", kind: "spelling", severity: "dispreferred", reason: "House form of the article is «e».", suggest: "e" },
  { match: "äs", kind: "spelling", severity: "dispreferred", reason: "House form is «es».", suggest: "es" },
  { match: "dr", kind: "spelling", severity: "dispreferred", reason: "House form of the article is «de».", suggest: "de" },
  { match: "t", kind: "spelling", severity: "dispreferred", reason: "The article written as it sounds before a consonant («t Grasshoppers»); the course writes «d».", suggest: "d" },
];
