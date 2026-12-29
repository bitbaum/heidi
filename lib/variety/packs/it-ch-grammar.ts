import { choose } from "../drill-kit.ts";
import type { GrammarDrill, GrammarTopic } from "../pack.ts";

/** First grammar topics for the Swiss Italian course, with original examples. */
export const IT_CH_GRAMMAR: readonly GrammarTopic[] = [
  {
    id: "essere-avere", band: "blocks", level: "A1",
    note: "a form of essere or avere, including avere for hunger and age",
    examples: [
      { target: "Sono di Locarno.", bridge: "I am from Locarno." },
      { target: "Avete un appuntamento?", bridge: "Do you have an appointment?" },
      { target: "Ho fame.", bridge: "I am hungry." },
    ],
  },
  {
    id: "articles", band: "marks", level: "A1",
    note: "the article before a noun, including lo and uno before s plus consonant or z",
    examples: [
      { target: "Il treno arriva a Bellinzona.", bridge: "The train arrives in Bellinzona." },
      { target: "Lo sportello è chiuso.", bridge: "The counter is closed." },
      { target: "Vorrei un biglietto.", bridge: "I would like a ticket." },
    ],
  },
  {
    id: "present-tense", band: "blocks", level: "A1",
    note: "regular present-tense verb endings and dropping a subject pronoun",
    examples: [
      { target: "Abito a Lugano.", bridge: "I live in Lugano." },
      { target: "Lavoriamo insieme.", bridge: "We work together." },
      { target: "Prendete il treno?", bridge: "Are you taking the train?" },
    ],
  },
  {
    id: "negation", band: "blocks", level: "A1",
    note: "putting non immediately before a simple verb",
    examples: [
      { target: "Non capisco.", bridge: "I do not understand." },
      { target: "Oggi non lavoro.", bridge: "I am not working today." },
    ],
  },
  {
    id: "questions", band: "blocks", level: "A1",
    note: "information questions with dove, quando, quanto or come",
    examples: [
      { target: "Dov’è la stazione?", bridge: "Where is the station?" },
      { target: "Quanto costa?", bridge: "How much does it cost?" },
      { target: "Quando parte il treno?", bridge: "When does the train leave?" },
    ],
  },
  {
    id: "agreement", band: "marks", level: "A1",
    note: "agreement of an adjective with the noun's gender and number",
    examples: [
      { target: "La farmacia è aperta.", bridge: "The pharmacy is open." },
      { target: "Il negozio è chiuso.", bridge: "The shop is closed." },
      { target: "Le porte sono aperte.", bridge: "The doors are open." },
    ],
  },
  {
    id: "passato-prossimo", band: "blocks", level: "A2",
    note: "the past formed by avere or essere followed by a past participle",
    examples: [
      { target: "Ho pagato con la carta.", bridge: "I paid by card." },
      { target: "Siamo arrivati ieri.", bridge: "We arrived yesterday." },
      { target: "Maria è arrivata ieri.", bridge: "Maria arrived yesterday." },
    ],
  },
];

export const IT_CH_DRILLS: Readonly<Record<string, readonly GrammarDrill[]>> = {
  "essere-avere": [
    choose("sono-locarno", "Io sono di Locarno.", "I am from Locarno.", "sono", ["sei", "siamo", "ho"]),
    choose("avete-appuntamento", "Voi avete un appuntamento?", "Do you have an appointment?", "avete", ["hanno", "abbiamo", "siete"]),
    choose("ha-fame", "Lui ha fame.", "He is hungry.", "ha", ["hai", "ho", "è"]),
  ],
  articles: [
    choose("lo-sportello", "Lo sportello è chiuso.", "The counter is closed.", "Lo", ["Il", "La", "Gli"]),
    choose("i-biglietti", "I biglietti costano dieci franchi.", "The tickets cost ten francs.", "I", ["Le", "Gli", "Il"]),
    choose("una-fattura", "Cerco una fattura.", "I am looking for a bill.", "una", ["uno", "un", "un'"]),
  ],
  "present-tense": [
    choose("abito-lugano", "Io abito a Lugano.", "I live in Lugano.", "abito", ["abiti", "abita", "abitiamo"]),
    choose("lavoriamo", "Noi lavoriamo insieme.", "We work together.", "lavoriamo", ["lavorano", "lavorate", "lavoro"]),
    choose("prendete-treno", "Voi prendete il treno?", "Are you taking the train?", "prendete", ["prende", "prendiamo", "prendono"]),
  ],
  negation: [
    choose("non-capisco", "Non capisco.", "I do not understand.", "Non", ["Mai", "Senza", "Niente"]),
    choose("non-lavoro", "Oggi non lavoro.", "I am not working today.", "non", ["mai", "nessuno", "niente"]),
  ],
  questions: [
    choose("quanto-costa", "Quanto costa?", "How much does it cost?", "Quanto", ["Dove", "Quando", "Chi"]),
    choose("quando-treno", "Quando parte il treno?", "When does the train leave?", "Quando", ["Quanto", "Come", "Chi"]),
  ],
  agreement: [
    choose("farmacia-aperta", "La farmacia è aperta.", "The pharmacy is open.", "aperta", ["aperto", "aperti", "aperte"]),
    choose("porte-aperte", "Le porte sono aperte.", "The doors are open.", "aperte", ["aperto", "aperta", "aperti"]),
    choose("negozio-chiuso", "Il negozio è chiuso.", "The shop is closed.", "chiuso", ["chiuse", "chiusa", "chiusi"]),
  ],
  "passato-prossimo": [
    choose("ho-pagato", "Io ho pagato con la carta.", "I paid by card.", "ho", ["hai", "ha", "sono"]),
    choose("siamo-arrivati", "Noi siamo arrivati ieri.", "We arrived yesterday.", "siamo", ["siete", "sono", "abbiamo"]),
    choose("maria-arrivata", "Maria è arrivata ieri.", "Maria arrived yesterday.", "arrivata", ["arrivato", "arrivati", "arrivate"]),
  ],
};
