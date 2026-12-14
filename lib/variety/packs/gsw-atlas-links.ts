/**
 * Which SDS word map asks for the meaning of which headword of this course.
 *
 * Written by hand, one pair per line, and only where the map asks for exactly
 * the meaning the headword teaches. «schau!» (5/118) is an imperative and
 * «luege» an infinitive, so it is not linked; «jeweils» (6/027) is the
 * habitual adverb that «ame» glosses as «normalerweise», so it is.
 * `lib/dialects/grid.test.ts` holds every target to the vocabulary and every
 * map id to the atlas.
 */
export const GSW_ATLAS_LINKS: Readonly<Record<string, string>> = {
  "4/151": "au",
  "4/155": "chli",
  "4/167": "nöd",
  "4/168": "nüme",
  "4/171": "nüt",
  "4/172": "no",
  "4/181": "susch",
  "5/112": "Grüezi",
  "5/115": "merci",
  "6/020": "geschter",
  "6/021": "hüt",
  "6/027": "ame",
  "6/029": "früener",
  "6/101": "dört",
  "6/106": "use",
  "6/108": "ine",
  "6/110": "ufe",
  "7/076": "flicke",
};
