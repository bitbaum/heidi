/**
 * Which course words belong to the same small field of meaning: the bank
 * every wrong option of a word question is drawn from. The pack's data;
 * `practice/kinds/question.ts` and `pick.ts` read it.
 *
 * WHY. G, 2026-12-06: "the word Säckli says a man, husband, small bag,
 * sister, or cow … obviously it's not a man or a sister … Why are the
 * questions so damn easy?" The wrong options were other nouns that LOOKED as
 * much like «Säckli» as «Tüte» does, which beat the reader who picks the
 * look-alike and handed the question to anybody who knows what a «Säckli»
 * could plausibly be. A wrong option has to be something the word could
 * plausibly mean: another thing you carry home from the shop, another day of
 * the week, another way of moving, never a relative beside a bag.
 *
 * A HAND LIST, NOT A GUESS, like `gsw-zh-fields.ts`. Each word below is a
 * headword of the pack's vocabulary (`gsw-zh.ts`), put in a field by reading
 * its German meaning. A field is one kind of word (nouns with nouns, verbs
 * with verbs), so a noun among verbs never answers itself. A test holds every
 * word to the vocabulary and every meaning question's wrong options to its
 * field. A word in no field (a lone «Wätter», «Chatz», the numbers) gets no
 * meaning question rather than unrelated options; it is still asked as a card,
 * in its sentence and in the grid.
 */
export const ZURICH_SEMANTIC_FIELDS: Readonly<Record<string, readonly string[]>> = {
  // Nouns.
  meals: ["Zmorge", "Znüni", "Zmittag", "Zvieri", "Znacht", "Ässe"],
  food: ["Peperoni", "Glace", "Güetzi", "Rüebli", "Poulet", "Gipfeli", "Weggli", "Härdöpfel", "Anke", "Nidle", "Chäs", "Schoggi", "Zibele", "Zältli", "Kafi", "Stange"],
  people: ["Maa", "Schwöschter", "Fründ", "Chind", "Lüüt", "Grosi", "Meitli", "Bueb", "Nachber", "Gof", "Abwart", "Coiffeur", "Dokter"],
  scorn: ["Bünzli", "Löli", "Tubel", "Seich", "Chabis"],
  body: ["Grind", "Schnure", "Rugge", "Chopfweh", "Buuchweh", "Pfnüsel"],
  weekdays: ["Mäntig", "Zischtig", "Mittwuch", "Donnschtig", "Friitig", "Samschtig", "Sunntig"],
  spans: ["Wuche", "Wuchenend", "Täg", "Aabig", "Ziit", "Morge"],
  home: ["Eschtrich", "Chuchi", "Huus", "Wohnig", "Waschchuchi", "Stäge", "Fänschter", "Heizig"],
  things: ["Finke", "Strähl", "Nastuech", "Güsel", "Wösch", "Säckli"],
  transport: ["Perron", "Tram", "Billett", "Velo", "Trottoir", "Stross"],
  places: ["Spital", "Lade", "Poscht", "Beiz", "Gmeind", "Chilbi"],
  money: ["Gäld", "Stutz", "Chlotz", "Charte", "Uuswiis"],
  work: ["Arbet", "Büez", "Sitzig", "Ufzgi", "Schuel", "Kindsgi"],
  // Verbs.
  moving: ["gah", "cho", "springe", "gumpe", "lauffe", "gheie", "ufstah", "stah", "hocke", "zügle"],
  travel: ["fahre", "iistiige", "usstiige", "umstiige", "verpasse", "parkiere"],
  telling: ["säge", "rede", "verzelle", "frage", "aalüte", "telefoniere", "mälde", "reklamiere", "abmache", "heisse", "schriibe", "läse"],
  senses: ["luege", "gseh", "ghöre", "lose", "schmöcke", "aaluege"],
  minding: ["wüsse", "tänke", "verstah", "finde", "lerne", "vergässe", "probiere", "sueche"],
  modals: ["chönne", "müesse", "sölle", "dörfe", "wele"],
  basics: ["si", "ha", "wärde", "tue", "mache", "lah"],
  shopping: ["poschte", "chaufe", "iichaufe", "verchaufe", "zale", "bstelle", "bruuche"],
  chores: ["choche", "wäsche", "dusche", "ufrume", "aalege", "flicke"],
  living: ["schlafe", "pfuse", "trinke", "wohne", "blibe", "warte"],
  working: ["schaffe", "chrampfe", "chündige", "überneh", "schicke", "hälfe"],
  opening: ["aafange", "ufhöre", "ufmache", "zuemache"],
  handling: ["gä", "neh", "bringe", "hebe", "rüere"],
  playing: ["spile", "gwünne", "verliere", "träffe", "lache", "bschiisse", "verwütsche", "tschuute"],
  // The small words.
  never: ["nöd", "nüme", "nüt", "niemer"],
  someone: ["öppis", "öpper", "alli", "beidi"],
  persons: ["mir", "eus", "eu", "mini"],
  days: ["hüt", "morn", "geschter", "übermorn", "vorgeschter", "spööter", "früener"],
  when: ["scho", "no", "grad", "ame", "mängisch", "öppedie", "zerscht", "dänn", "erscht", "emal"],
  whither: ["ufe", "abe", "ine", "use", "zrugg", "ewäg", "ume", "verbi"],
  where: ["dört", "hine", "obe", "une", "dusse", "dinne", "deheim", "niene", "äne"],
  howMuch: ["öppe", "ächli", "gnueg", "vill", "mega", "huere", "fascht", "eso", "sone", "chli"],
  particles: ["au", "villicht", "eifach", "gäll", "äbe", "sowieso", "sicher", "gliich", "susch", "dänk", "ämel", "sälber"],
  linking: ["öb", "wil", "wänn", "worum"],
  relating: ["dur", "zwüsche", "ohni", "wäge"],
  describing: ["lässig", "nöi", "churz", "chalt", "chrank", "parat", "nöchscht"],
};
