import type { PurityException } from "../../dialects/purity.ts";

/**
 * The forms in this course's sentences that sound like another area's word in
 * the SDS atlas, and why each stays. Checked by `lib/dialects/purity.test.ts`:
 * a hit not listed here fails, and so does an entry nothing hits any more.
 *
 * Written on 2026-12-14 from the guard's first run over 2249 sentences. The
 * `homograph` entries were decided from the sentences themselves; the `review`
 * entries are real questions for a native Zurich reviewer, and the SDS counts
 * quoted are from `gsw-atlas.ts` (places in the Zurich area).
 */
export const GSW_PURITY: readonly PurityException[] = [
  { spoken: "sie", map: "6/027", kind: "homograph", why: "the polite pronoun «Sie»; the map's «sie» is a word for «jeweils»" },
  { spoken: "uf", map: "6/110", kind: "homograph", why: "the preposition «uf» (auf); the map asks for the adverb «hinauf»" },
  { spoken: "us", map: "6/106", kind: "homograph", why: "the preposition and particle «us» (aus); the map asks for «hinaus»" },
  { spoken: "dir", map: "5/117", kind: "homograph", why: "the dative «dir» (to you); the map asks for the polite address, Bernese «Dir»" },
  { spoken: "nime", map: "4/168", kind: "homograph", why: "«ich nime», I take; the map's Valais «nimee» (spoken alike once doubled letters are dropped) means «nicht mehr»" },
  { spoken: "ume", map: "4/176", kind: "homograph", why: "«ume», herum or hinüber; the map's «ume» means «nur»" },
  { spoken: "wäsch", map: "7/086", kind: "homograph", why: "the verb, «wäsch ich»; the map's «Wäsch» is the noun, laundry" },
  { spoken: "ame", map: "6/027", kind: "review", why: "headword for «jeweils»; SDS gives Zurich «amig» 46, «amigs» 16, «amel» 9, «amed» 6 of 64 places and «ame» none" },
  { spoken: "dört", map: "6/101", kind: "review", why: "headword for «dort»; SDS gives Zurich «det» 61 of 66 places and «dört» 1" },
  { spoken: "nur", map: "4/176", kind: "review", why: "25 sentences; SDS gives Zurich «nu» 22 of 25 places and «nur» 1. The atlas records older rural speech; whether today's «nur» is Zurich is the question" },
  { spoken: "nei", map: "5/120", kind: "review", why: "19 sentences; SDS gives Zurich «nai, näi, nöi» 64 of 66 places and «nei» 2. Possibly a spelling choice for the same sound" },
  { spoken: "nume", map: "4/176", kind: "review", why: "«hocked Sie nume ane», the encouraging particle, not «nur»; SDS gives Zurich «nu» for «nur». Is «nu» the Zurich particle too?" },
];
