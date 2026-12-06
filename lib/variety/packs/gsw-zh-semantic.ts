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
 * TIGHT, ONE KIND OF THING PER FIELD (the shepherd, 2026-12-06: «Säckli»
 * still got «Kamm» and «Hausschuhe», because «things» held a comb, slippers
 * and a bag). A field is a set of answers a reader could really hesitate
 * between: containers, footwear, rooms, parts of a building, vehicles, the
 * street. A broad field is split until that is true.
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
  // Nouns: food and drink.
  meals: ["Zmorge", "Znüni", "Zmittag", "Zvieri", "Znacht", "Ässe"],
  vegetables: ["Peperoni", "Rüebli", "Härdöpfel", "Zibele"],
  bakery: ["Gipfeli", "Weggli"],
  sweets: ["Glace", "Güetzi", "Schoggi", "Zältli"],
  dairy: ["Anke", "Nidle", "Chäs"],
  meat: ["Poulet"],
  drinks: ["Kafi", "Stange"],
  // Nouns: people.
  family: ["Maa", "Schwöschter", "Grosi"],
  young: ["Chind", "Gof", "Meitli", "Bueb"],
  around: ["Fründ", "Lüüt", "Nachber"],
  jobs: ["Abwart", "Coiffeur", "Dokter"],
  scorn: ["Bünzli", "Löli", "Tubel", "Seich", "Chabis"],
  // Nouns: the body.
  bodyParts: ["Grind", "Schnure", "Rugge"],
  ailments: ["Chopfweh", "Buuchweh", "Pfnüsel"],
  // Nouns: time.
  weekdays: ["Mäntig", "Zischtig", "Mittwuch", "Donnschtig", "Friitig", "Samschtig", "Sunntig"],
  periods: ["Wuche", "Wuchenend", "Täg"],
  dayparts: ["Aabig", "Morge"],
  // Nouns: where one lives.
  rooms: ["Eschtrich", "Chuchi", "Waschchuchi"],
  dwellings: ["Huus", "Wohnig"],
  buildingParts: ["Stäge", "Fänschter", "Heizig"],
  // Nouns: things one has.
  containers: ["Säckli"],
  footwear: ["Finke"],
  toiletries: ["Strähl", "Nastuech"],
  household: ["Güsel", "Wösch"],
  // Nouns: getting about, papers, money.
  vehicles: ["Tram", "Velo"],
  street: ["Perron", "Trottoir", "Stross"],
  papers: ["Billett", "Charte", "Uuswiis"],
  money: ["Gäld", "Stutz", "Chlotz"],
  // Nouns: places, work, school.
  services: ["Spital", "Poscht", "Gmeind"],
  shops: ["Lade"],
  outings: ["Beiz", "Chilbi"],
  work: ["Arbet", "Büez", "Sitzig"],
  school: ["Ufzgi", "Schuel", "Kindsgi"],
  // Verbs.
  going: ["gah", "cho", "springe", "gumpe", "lauffe", "zügle"],
  posture: ["ufstah", "stah", "hocke", "gheie"],
  travel: ["fahre", "iistiige", "usstiige", "umstiige", "verpasse", "parkiere"],
  speaking: ["säge", "rede", "verzelle", "frage", "heisse"],
  contacting: ["aalüte", "telefoniere", "mälde", "reklamiere", "abmache"],
  letters: ["schriibe", "läse"],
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

/**
 * More wrong answers for a TIGHT field, in the bridge language: things of the
 * same kind the course has no Zurich word for. A field of one or two words
 * («Säckli» is the course's only container) cannot fill three wrong options
 * from itself, and widening it is what put a comb beside a bag.
 *
 * ONLY EVER A WRONG OPTION OF «WHAT DOES THIS MEAN?», gsw → reader. There
 * the options are meanings, printed in German or through the reader's gloss
 * set (`glosses/gsw-zh.*.ts`, `authored`), so no Zurich form is claimed and
 * none needs a source. They are never a Zurich word, never an answer, never
 * a tile. Each is picked to be the same kind of thing as the field and NOT a
 * meaning of any word in it (a «Beutel» or «Tasche» could be what a
 * «Säckli» is, so neither is here); `glossesOverlap` drops any that shares a
 * word with the answer all the same.
 */
export const ZURICH_FIELD_DECOYS: Readonly<Record<string, readonly string[]>> = {
  vegetables: ["Gurke", "Tomate", "Lauch"],
  bakery: ["Brezel", "Zopf", "Kuchen"],
  dairy: ["Quark", "Joghurt", "Milch"],
  meat: ["Wurst", "Schinken", "Speck"],
  drinks: ["Tee", "Wein", "Apfelsaft"],
  family: ["Bruder", "Tante", "Cousine"],
  young: ["Baby", "Jugendlicher"],
  around: ["Gast", "Mitbewohner", "Vermieter"],
  jobs: ["Lehrer", "Verkäufer", "Polizist"],
  bodyParts: ["Hals", "Nase", "Ohr"],
  ailments: ["Fieber", "Husten"],
  periods: ["Monat", "Jahr", "Stunde"],
  dayparts: ["Nacht", "Nachmittag", "Mittag"],
  rooms: ["Keller", "Badezimmer", "Schlafzimmer"],
  dwellings: ["Zimmer", "Villa", "Hütte"],
  buildingParts: ["Tür", "Balkon", "Lift"],
  containers: ["Korb", "Schachtel", "Dose", "Kiste", "Portemonnaie", "Rucksack"],
  footwear: ["Socken", "Stiefel", "Sandalen"],
  toiletries: ["Bürste", "Seife", "Handtuch"],
  household: ["Geschirr", "Staub", "Altpapier"],
  vehicles: ["Bus", "Zug", "Auto"],
  street: ["Haltestelle", "Kreuzung", "Brücke"],
  papers: ["Quittung", "Gutschein", "Briefmarke"],
  money: ["Rappen", "Münze", "Lohn"],
  services: ["Apotheke", "Bank", "Polizei"],
  shops: ["Kiosk", "Bäckerei", "Markt"],
  outings: ["Kino", "Zirkus", "Hallenbad"],
  work: ["Pause", "Feierabend", "Ferien"],
  school: ["Klasse", "Prüfung", "Zeugnis"],
  letters: ["rechnen", "zeichnen", "malen"],
};
