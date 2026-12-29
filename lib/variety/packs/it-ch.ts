import type { VarietyPack, VocabularyEntry } from "../pack.ts";
import { IT_CH_RULES, IT_CH_WRITTEN } from "./it-ch-conventions.ts";
import { ENGLISH_GLOSS } from "./english-gloss.ts";
import { IT_CH_FIELD_DECOYS, IT_CH_SEMANTIC_FIELDS } from "./it-ch-semantic.ts";
import { withDrills } from "../drill-kit.ts";
import { IT_CH_DRILLS, IT_CH_GRAMMAR } from "./it-ch-grammar.ts";

/**
 * SWISS ITALIAN («italiano svizzero») as a course of its own, from zero:
 * status `building` (`lib/course/registry.ts`).
 *
 * WHAT IS TAUGHT. Standard Italian as it is written and said in Ticino and
 * Italian-speaking Graubünden, with the Swiss words (elvetismi) a newcomer
 * meets in the shop, at the Comune and at work marked as Swiss: «azione»,
 * «Natel», «autopostale», «licenza di condurre», «cassa malati». NO DIALECT:
 * the Ticinese and the valley dialects are real and spoken, but the course
 * neither teaches nor imitates them, because nothing here could say which
 * valley a dialect line belonged to and the learner could not tell (the open
 * question in `lib/course/catalogue.ts`, decided 2026-12-16).
 *
 * WHERE EACH CLAIM COMES FROM. An ordinary Italian word is vouched for by a
 * standard dictionary (`treccani-vocabolario`); a Swiss word names the source
 * that writes it down as Swiss (`it-ch-conventions.ts`, `lib/research/
 * sources.ts`). The example sentences are written for this product, never
 * lifted. How Swiss official Italian writes francs, times and numbers is the
 * Federal Chancellery's (`IT_CH_WRITTEN`).
 *
 * ENTRY FROM ZERO. English explains meanings and nothing more: the bridge is a
 * gloss with no grammar, so none of the German-bridge heuristics run. Levels
 * are declared on a word where it is plainly a first-week word (A1) and
 * otherwise left out rather than guessed.
 *
 * NOBODY HAS REVIEWED IT. Written by a fluent writer of Italian, not yet read
 * by a speaker from Ticino; every situation pack says `nativeReviewed: false`.
 */

const STD = "treccani-vocabolario";

const word = (
  target: string,
  bridge: string,
  group: string,
  example?: [string, string],
  extra: Partial<VocabularyEntry> = {},
): VocabularyEntry => ({
  target,
  bridge,
  group,
  source: STD,
  ...(example ? { example: { target: example[0], bridge: example[1] } } : {}),
  ...extra,
});

/** A Swiss word, with the source that records it as Swiss and what Italy says instead. */
const swiss = (target: string, bridge: string, source: string, italy: string, example: [string, string]): VocabularyEntry => ({
  target,
  bridge: `${bridge} (in Italy: «${italy}»)`,
  group: "helvetisms",
  source,
  example: { target: example[0], bridge: example[1] },
});

export const IT_CH_VOCABULARY: readonly VocabularyEntry[] = [
  { target: "velocemente", relationOnly: true, bridge: "quickly", group: "everyday", wordClass: "adverb", level: "A2" },
  // Greetings and politeness: the first words of every scene.
  word("buongiorno", "good morning, hello", "greetings", ["Buongiorno, desidera?", "Hello, what would you like?"], { level: "A1", wordClass: "phrase" }),
  word("buonasera", "good evening", "greetings", ["Buonasera, sono la nuova vicina.", "Good evening, I'm the new neighbour."], { level: "A1", wordClass: "phrase" }),
  word("arrivederci", "goodbye", "greetings", ["Grazie, arrivederci!", "Thank you, goodbye!"], { level: "A1", wordClass: "phrase" }),
  word("grazie", "thank you", "greetings", ["Grazie mille, è molto gentile.", "Thank you very much, that's very kind."], { level: "A1", wordClass: "phrase" }),
  word("prego", "you're welcome; please, go ahead", "greetings", ["Prego, si accomodi.", "Please, have a seat."], { level: "A1", wordClass: "phrase" }),
  word("per favore", "please", "greetings", ["Un caffè, per favore.", "A coffee, please."], { level: "A1", wordClass: "phrase" }),
  word("scusi", "excuse me (formal)", "greetings", ["Scusi, può ripetere?", "Excuse me, could you say that again?"], { level: "A1", wordClass: "phrase" }),

  // The Swiss words, each with what Italy says.
  swiss("azione", "special offer", "pandolfi-casoni-2009", "offerta speciale", ["Questa settimana il caffè è in azione.", "Coffee is on special offer this week."]),
  swiss("Natel", "mobile phone", "pandolfi-casoni-2009", "cellulare", ["Mi lascia il numero del Natel?", "Could you leave me your mobile number?"]),
  swiss("autopostale", "PostBus, the yellow regional bus", "pandolfi-casoni-2009", "corriera", ["L'autopostale parte dalla piazza alle otto.", "The PostBus leaves from the square at eight."]),
  swiss("licenza di condurre", "driving licence", "ch-licenza-di-condurre", "patente di guida", ["Ha una licenza di condurre svizzera?", "Do you have a Swiss driving licence?"]),
  swiss("cassa malati", "health insurer", "moretti-2011", "assicurazione malattia", ["Con quale cassa malati è assicurato?", "Which health insurer are you with?"]),
  swiss("cancelleria comunale", "the municipal office", "pandolfi-casoni-2009", "segreteria comunale", ["La cancelleria comunale è aperta il mattino.", "The municipal office is open in the morning."]),
  swiss("controllo abitanti", "residents' registration office", "lugano-controllo-abitanti", "ufficio anagrafe", ["Deve annunciarsi al controllo abitanti.", "You need to register at the residents' office."]),
  swiss("nota", "school mark", "moretti-2011", "voto", ["In matematica ha preso una bella nota.", "He got a good mark in maths."]),
  swiss("classatore", "ring binder", "moretti-2011", "raccoglitore", ["Metta i fogli nel classatore blu.", "Put the sheets in the blue binder."]),
  swiss("mappetta", "folder", "moretti-2011", "cartellina", ["I compiti sono nella mappetta rossa.", "The homework is in the red folder."]),
  swiss("trattanda", "agenda item", "moretti-2011", "punto all'ordine del giorno", ["Passiamo alla prossima trattanda.", "Let's move on to the next agenda item."]),
  swiss("ribasso", "discount", "wikipedia-italiano-svizzera", "sconto", ["Con la tessera ha il dieci per cento di ribasso.", "With the card you get ten percent off."]),

  // Everyday things.
  word("pane", "bread", "everyday", ["Vorrei un pane integrale.", "I'd like a wholemeal loaf."], { level: "A1", wordClass: "noun" }),
  word("scontrino", "receipt", "everyday", ["Le serve lo scontrino?", "Do you need the receipt?"], { level: "A2", wordClass: "noun" }),
  word("sacchetto", "bag (in a shop)", "everyday", ["Vuole un sacchetto?", "Would you like a bag?"], { level: "A1", wordClass: "noun" }),
  word("biglietto", "ticket", "everyday", ["Un biglietto per Bellinzona, per favore.", "A ticket to Bellinzona, please."], { level: "A1", wordClass: "noun" }),
  word("abbonamento", "season ticket, pass", "everyday", ["Ho l'abbonamento mensile.", "I have the monthly pass."], { level: "A2", wordClass: "noun" }),
  word("fermata", "stop (bus, tram)", "everyday", ["Scendo alla prossima fermata.", "I'm getting off at the next stop."], { level: "A1", wordClass: "noun" }),
  word("binario", "platform, track", "everyday", ["Il treno parte dal binario tre.", "The train leaves from platform three."], { level: "A1", wordClass: "noun" }),
  word("ricetta", "prescription; recipe", "everyday", ["Per questo medicamento ci vuole la ricetta.", "You need a prescription for this medicine."], { level: "A2", wordClass: "noun" }),
  word("appuntamento", "appointment", "everyday", ["Vorrei fissare un appuntamento.", "I'd like to make an appointment."], { level: "A1", wordClass: "noun" }),
  word("febbre", "fever, temperature", "everyday", ["Ho la febbre da ieri sera.", "I've had a temperature since last night."], { level: "A1", wordClass: "noun" }),
  word("affitto", "rent", "everyday", ["Quanto è l'affitto al mese?", "How much is the rent a month?"], { level: "A2", wordClass: "noun" }),
  word("spese accessorie", "service charges (on top of the rent)", "everyday", ["Le spese accessorie sono comprese?", "Are the service charges included?"], { source: "co-art-257a", level: "B1", wordClass: "noun" }),
  word("vicino", "neighbour", "everyday", ["Il vicino del secondo piano è molto gentile.", "The neighbour on the second floor is very kind."], { level: "A1", wordClass: "noun" }),
  word("spazzatura", "rubbish", "everyday", ["La spazzatura si porta giù il martedì.", "The rubbish goes down on Tuesdays."], { level: "A2", wordClass: "noun" }),
  word("riunione", "meeting", "everyday", ["La riunione comincia alle nove.", "The meeting starts at nine."], { level: "A2", wordClass: "noun" }),
  word("collega", "colleague", "everyday", ["Le presento una collega.", "Let me introduce a colleague."], { level: "A1", wordClass: "noun" }),
  word("scadenza", "deadline", "everyday", ["Qual è la scadenza?", "What's the deadline?"], { level: "B1", wordClass: "noun" }),
  word("modulo", "form (to fill in)", "everyday", ["Compili questo modulo, per favore.", "Please fill in this form."], { level: "A2", wordClass: "noun" }),
  word("permesso", "permit; permission", "everyday", ["Ha già il permesso di soggiorno?", "Do you already have your residence permit?"], { level: "A2", wordClass: "noun" }),
  word("docente", "teacher", "everyday", ["La docente vorrebbe parlarle.", "The teacher would like to speak to you."], { level: "A2", wordClass: "noun" }),
  word("compiti", "homework", "everyday", ["Avete già fatto i compiti?", "Have you already done your homework?"], { level: "A1", wordClass: "noun" }),

  // Verbs that turn up constantly.
  word("abitare", "to live (somewhere)", "verbs", ["Abito a Lugano da un mese.", "I've lived in Lugano for a month."], { level: "A1", wordClass: "verb" }),
  word("lavorare", "to work", "verbs", ["Lavoro in un'azienda a Mendrisio.", "I work for a company in Mendrisio."], { level: "A1", wordClass: "verb" }),
  word("pagare", "to pay", "verbs", ["Posso pagare con la carta?", "Can I pay by card?"], { level: "A1", wordClass: "verb" }),
  word("ripetere", "to repeat", "verbs", ["Può ripetere più piano?", "Could you repeat that more slowly?"], { level: "A1", wordClass: "verb" }),
  word("capire", "to understand", "verbs", ["Scusi, non ho capito.", "Sorry, I didn't understand."], { level: "A1", wordClass: "verb" }),
  word("prenotare", "to book", "verbs", ["Ho prenotato per le otto.", "I've booked for eight."], { level: "A2", wordClass: "verb" }),

  // Small words, large effect.
  word("già", "already", "function", ["È già arrivato il treno?", "Has the train already arrived?"], { level: "A1", wordClass: "adverb" }),
  word("più", "more; any more", "function", ["Non c'è più pane.", "There's no bread left."], { level: "A1", wordClass: "adverb" }),
  word("perché", "why; because", "function", ["Perché no? Va benissimo.", "Why not? That's fine."], { level: "A1", wordClass: "conjunction" }),
  word("però", "but, though", "function", ["Va bene, però domani non posso.", "All right, but I can't tomorrow."], { level: "A1", wordClass: "conjunction" }),
  word("lunedì", "Monday", "function", ["Ci vediamo lunedì.", "See you on Monday."], { level: "A1", wordClass: "noun" }),
  word("sì", "yes", "function", ["Sì, certo.", "Yes, of course."], { level: "A1", wordClass: "particle" }),
];

export const SWISS_ITALIAN: VarietyPack = {
  tag: "it-CH",
  name: "Swiss Italian",
  endonym: "italiano svizzero",
  region: "Ticino and Italian-speaking Graubünden",

  // English to explain meanings, nothing more: no grammar of it is assumed.
  bridges: [ENGLISH_GLOSS],

  learner: {
    who: "An adult who has no Italian yet and has moved to Ticino or the Italian-speaking valleys of Graubünden for work or family.",
    priority: ["listening", "speaking", "reading", "texting"],
    because: "The shop, the bus, the Comune and the first day at work are spoken before anything is written: following what is said comes first, answering it second.",
  },

  // From zero: no sibling to correspond with.
  correspondences: [],
  grammar: withDrills(IT_CH_GRAMMAR, IT_CH_DRILLS),

  vocabularyGroups: ["greetings", "helvetisms", "everyday", "verbs", "function"],
  vocabulary: IT_CH_VOCABULARY,
  semanticFields: IT_CH_SEMANTIC_FIELDS,
  fieldDecoys: IT_CH_FIELD_DECOYS,
  vocabularySources: ["treccani-vocabolario", "pandolfi-casoni-2009", "moretti-2011", "wikipedia-italiano-svizzera", "ch-licenza-di-condurre", "lugano-controllo-abitanti", "co-art-257a"],

  showcase: {
    line: "C'è un'azione sul caffè.",
    bridge: "Coffee is on special offer.",
    words: [
      { target: "c'è", bridge: "there is" },
      { target: "un'azione", bridge: "a special offer (Swiss; in Italy «offerta speciale»)" },
      { target: "sul caffè", bridge: "on coffee" },
    ],
  },

  // How Swiss official Italian writes numbers, francs and times (all tips,
  // never errors) and the two Italy terms with an official Swiss counterpart.
  rules: IT_CH_RULES,
  writtenConventions: IT_CH_WRITTEN,

  orthography: {
    standardised: true,
    locale: "it-CH",
    convention: "Standard Italian spelling",
    note: "Italian has a standard spelling, and Swiss Italian writes it the same way; what differs is a handful of words and how official texts write numbers and francs.",
    // The courtesy form, as the course writes it in its lines: capitalised, as
    // the Federal Chancellery asks for correspondence, enclitics excepted
    // (Istruzioni, n. 126). «La», «Le» count only inside a sentence, where
    // they cannot be the article that starts one.
    polite: /(?<!\p{L})(?:Lei|Sua|Suo|Sue|Suoi)(?!\p{L})|(?<=[\p{L},] )(?:La|Le)(?!\p{L})/u,
    // What `polite` finds, and the second person singular, for a register label.
    address: { polite: "Lei", familiar: "tu" },
  },

  speech: {
    lang: "it-CH",
    // Any Italian voice reads Standard Italian, which is what is taught here.
    voices: [{ lang: "it", claim: "target" }],
    vowels: "aeiouàèéìíòóù",
    // Approximate either way: Italian writes diphthongs (ie, uo) as adjacent
    // vowels and also has hiatus (pa-u-ra); merging errs on the short side.
    adjacentVowelsMerge: true,
    fillers: ["ehm", "eh", "mmh", "beh"],
    // LanguageTool checks Italian.
    grammarCode: "it",
    bridgeGrammarCode: null,
  },

  capabilities: {
    // Recognition returns Italian as spoken. 3.2 % word error rate, MEASURED
    // on 2026-12-17 with `pnpm run speech:eval` (`lib/speech/measured.json`,
    // set it-ch, recogniser groq#1, the one this course leads with): 100
    // utterances of the FLEURS it_it test set (CC BY 4.0), the first in
    // archive order, read by native speakers from Italy, numerals and
    // spelling not normalised. Not Swiss Italian speakers and not learners.
    // The full recogniser measured 3.1 %, no real difference, so the smaller
    // one stays first.
    recognition: { available: true, returnsSpokenVariety: true, wer: 3.2 },
    tts: true,
    licensedAudio: false,
  },
};
