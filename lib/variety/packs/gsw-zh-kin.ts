import type { KinRegister, PackKin } from "../pack.ts";

/**
 * Zurich German words a speaker of French, Italian or English already has.
 *
 * WHAT A ROW CLAIMS. Not an etymology: that the OTHER language has this word
 * in the everyday sense the vocabulary gives the Zurich one. «Velo» is listed
 * because French «vélo» is a bicycle, whatever road the word took. Each row
 * was read in that language's Wiktionary entry on `accessed`, which is the
 * source it names; nothing here was taken from a model's memory of a
 * language, and a word whose entry was not opened is not here.
 *
 * WHERE THE KNOWN WORD MISLEADS, the row says what it means there instead
 * (`misleads`, in the bridge language): French «perron» is the flight of
 * steps before a house door, and its entry lists no platform; English
 * «pepperoni» is a spicy sausage, where the Zurich word, like the Italian
 * plural it was borrowed from, is the sweet pepper.
 *
 * SMALL ON PURPOSE. Fifteen rows that were each opened, rather than a column
 * filled in for 269 words by resemblance. A row is added by opening the entry.
 */
const fr = (word: string, misleads?: string): PackKin => ({ word, source: "wiktionary-fr", ...(misleads ? { misleads } : {}) });
const it = (word: string): PackKin => ({ word, source: "wiktionary-it" });
const en = (word: string, misleads?: string): PackKin => ({ word, source: "wiktionary-en", ...(misleads ? { misleads } : {}) });

export const ZURICH_KIN: KinRegister = {
  accessed: "2026-12-03",
  words: {
    Velo: { fr: fr("vélo") },
    Trottoir: { fr: fr("trottoir") },
    Billett: { fr: fr("billet") },
    Coiffeur: { fr: fr("coiffeur") },
    Poulet: { fr: fr("poulet") },
    Glace: { fr: fr("glace") },
    merci: { fr: fr("merci") },
    Salü: { fr: fr("salut") },
    Tram: { fr: fr("tram"), it: it("tram"), en: en("tram") },
    Tschau: { it: it("ciao") },
    Perron: { fr: fr("perron", "Aussentreppe vor einem Hauseingang") },
    Peperoni: { it: it("peperoni"), en: en("pepperoni", "scharfe Salami") },
  },
};
