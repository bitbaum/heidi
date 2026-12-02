import type { Interest } from "../../listening/interests.ts";
import type { WordField } from "../../domain/interests/fields.ts";

/**
 * Which of the Zurich German course's words and situations belong to an
 * interest. The pack's data; `lib/domain/interests/fields.ts` reads it.
 *
 * WHY. Practice plan §6 (2026-12-01): "Interests drive practice, not only
 * podcasts". Somebody who cooks should be able to practise the words of food
 * and the scenes where food is ordered, and have Heidi write them a text about
 * it, without the course pretending to have words it does not have.
 *
 * A HAND LIST, NOT A GUESS. Each word below is a headword of the pack's
 * vocabulary (`gsw-zh.ts`), put here by reading its German meaning: «Zibele»
 * is Zwiebel, so it is food; «chrampfe» is hart arbeiten, so it is work. A
 * matcher over glosses would have put «Morge» (morning) and «morn» (tomorrow)
 * wherever «Morgen» appears; a person reading the list does not. The scenes
 * are situation ids, put here by their title. A test holds every word to the
 * vocabulary and every scene to a situation, so a renamed word fails the
 * build instead of quietly leaving its field.
 *
 * THIN FIELDS SAY SO. The vocabulary was written for daily life in Zurich, so
 * «Natur», «Games» and «Wissen» have few words of their own. Below `THIN`, the
 * page says the field is still small instead of padding it with words that
 * belong to every field.
 */
export const ZURICH_FIELDS: Record<Interest, WordField> = {
  politics: {
    words: ["Gmeind", "Lüüt", "rede", "säge", "frage", "finde", "tänke", "verstah", "Bünzli", "Seich", "Chabis", "mälde"],
    scenes: ["municipality", "indirect-no", "small-talk"],
  },
  sport: {
    words: ["tschuute", "spile", "gwünne", "verliere", "springe", "gumpe", "rüere", "Velo", "lauffe", "träffe", "Hopp", "mega", "lässig", "Wuchenend"],
    scenes: ["verein", "badi"],
  },
  everyday: {
    words: ["poschte", "iichaufe", "chaufe", "zale", "Gäld", "Lade", "Poscht", "Tram", "Billett", "Perron", "Wohnig", "Stäge", "Waschchuchi", "Wösch", "Güsel", "Säckli", "Nachber", "Abwart", "Coiffeur", "Spital"],
    scenes: ["shopping", "bakery", "tram", "asking-the-way", "post-office", "neighbours", "laundry-room", "bank", "pharmacy"],
  },
  food: {
    words: ["Ässe", "Zmorge", "Zmittag", "Znacht", "Znüni", "Zvieri", "Güetzi", "Rüebli", "Poulet", "Gipfeli", "Weggli", "Härdöpfel", "Anke", "Nidle", "Chäs", "Schoggi", "Zibele", "Kafi", "Glace", "Peperoni", "Zältli", "choche", "trinke", "bstelle", "Chuchi", "Beiz", "Stange", "en Guete"],
    scenes: ["restaurant", "bakery", "meals", "coffee-break", "apero"],
  },
  family: {
    words: ["Chind", "Gof", "Meitli", "Bueb", "Grosi", "Maa", "Schwöschter", "Fründ", "Chatz", "deheim", "Huus", "Schuel", "spile", "verzelle", "Wuchenend", "Zvieri"],
    scenes: ["kindergarten-pickup", "parents-evening", "sick-call", "playground", "school-parents"],
  },
  work: {
    words: ["schaffe", "Arbet", "Büez", "chrampfe", "abmache", "aalüte", "telefoniere", "schicke", "mälde", "chündige", "aafange", "ufhöre", "hälfe", "bruuche", "Stutz", "Wuche", "Mäntig", "Friitig"],
    scenes: ["at-work", "team-meeting", "coffee-break", "office-phone", "review-talk", "shift-colleagues"],
  },
  nature: {
    words: ["Wätter", "schiffe", "dusse", "Velo", "lauffe", "Chatz", "Morge", "Aabig", "gumpe", "springe"],
    scenes: ["badi"],
  },
  games: {
    words: ["spile", "gwünne", "verliere", "probiere", "aafange", "ufhöre", "lässig", "mega", "huere", "Löli", "lache", "Fründ"],
    scenes: [],
  },
  comedy: {
    words: ["Seich", "Chabis", "Löli", "Tubel", "Bünzli", "Grind", "Schnure", "mega", "huere", "lässig", "gheie", "lache", "bschiisse"],
    scenes: ["buenzli"],
  },
  culture: {
    words: ["lose", "ghöre", "läse", "schriibe", "verzelle", "Chilbi", "Lüüt", "gfalle", "lässig"],
    scenes: ["apero", "verein"],
  },
  film: {
    words: ["luege", "gseh", "ghöre", "lose", "verzelle", "lache", "gfalle", "Aabig", "Wuchenend"],
    scenes: [],
  },
  science: {
    words: ["wüsse", "lerne", "läse", "frage", "finde", "tänke", "verstah", "probiere", "sueche"],
    scenes: [],
  },
  language: {
    words: ["Grüezi", "Hoi", "Salü", "Ade", "merci", "Exgüsi", "Uf Widerluege", "Merci vilmal", "Gärn gscheh", "Hoi zäme", "gäll", "äbe", "dänk", "öppe", "ämel"],
    scenes: ["small-talk", "indirect-no"],
  },
  kids: {
    words: ["Chind", "Gof", "Meitli", "Bueb", "Grosi", "spile", "Schuel", "Güetzi", "Zältli", "Glace", "Schoggi", "gumpe", "springe"],
    scenes: ["kindergarten-pickup", "playground"],
  },
};
