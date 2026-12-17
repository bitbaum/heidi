import { pick, type PerLocale } from "./portal.ts";

/** "Ask a question" on the metrics board (`/manage/money/metrics`). */
export type AskWords = {
  title: string;
  lead: string;
  placeholder: string;
  button: string;
  working: string;
  cost: string;
  error: string;
  unknown: string;
  pick: string;
  formula: string;
  basis: Record<"measured" | "derived" | "assumed", string>;
  n: (n: number) => string;
  notYet: string;
  byWords: string;
  byModel: (model: string) => string;
  table: string;
  month: string;
  value: string;
};

const en: AskWords = {
  title: "Ask a question",
  lead: "Ask in your own words. The answer is one figure of this board, with its history, formula and basis. No model writes a number.",
  placeholder: "e.g. How many sign-ups did we have?",
  button: "Ask",
  working: "Looking…",
  cost: "Free models only, only when you ask.",
  error: "The question could not be answered just now. Try again.",
  unknown: "No figure on the board answers this. The closest ones:",
  pick: "Ask about",
  formula: "Formula",
  basis: { measured: "Measured", derived: "Derived", assumed: "Assumed" },
  n: (n) => `n = ${n}`,
  notYet: "Not computable yet",
  byWords: "Matched by its words",
  byModel: (model) => `Picked by ${model}`,
  table: "As a table",
  month: "Month",
  value: "Value",
};

const de: AskWords = {
  title: "Eine Frage stellen",
  lead: "Fragen Sie in eigenen Worten. Die Antwort ist eine Zahl dieser Übersicht, mit Verlauf, Formel und Grundlage. Kein Modell schreibt eine Zahl.",
  placeholder: "z. B. Wie viele Anmeldungen hatten wir?",
  button: "Fragen",
  working: "Suche…",
  cost: "Nur Gratismodelle, nur wenn Sie fragen.",
  error: "Die Frage konnte gerade nicht beantwortet werden. Bitte nochmals versuchen.",
  unknown: "Keine Zahl der Übersicht beantwortet das. Die nächsten:",
  pick: "Fragen nach",
  formula: "Formel",
  basis: { measured: "Gemessen", derived: "Abgeleitet", assumed: "Angenommen" },
  n: (n) => `n = ${n}`,
  notYet: "Noch nicht berechenbar",
  byWords: "Über die Wörter gefunden",
  byModel: (model) => `Gewählt von ${model}`,
  table: "Als Tabelle",
  month: "Monat",
  value: "Wert",
};

const gsw: AskWords = {
  ...de,
  title: "E Frag stelle",
  lead: "Fröged Sie i eigete Wort. D Antwort isch e Zahl vo dere Übersicht, mit Verlauf, Formle und Grundlag. Kei Modell schriibt e Zahl.",
  placeholder: "z. B. Wie vill Aamäldige hämmer gha?",
  cost: "Nur Gratismodäll, nur wänn Sie fröged.",
};

const fr: AskWords = {
  title: "Poser une question",
  lead: "Demandez avec vos mots. La réponse est un chiffre de ce tableau, avec son historique, sa formule et sa base. Aucun modèle n’écrit de chiffre.",
  placeholder: "p. ex. Combien d’inscriptions avons-nous eu ?",
  button: "Demander",
  working: "Recherche…",
  cost: "Modèles gratuits seulement, seulement quand vous demandez.",
  error: "La question n’a pas pu recevoir de réponse pour l’instant. Réessayez.",
  unknown: "Aucun chiffre du tableau ne répond à cela. Les plus proches :",
  pick: "Demander",
  formula: "Formule",
  basis: { measured: "Mesuré", derived: "Dérivé", assumed: "Supposé" },
  n: (n) => `n = ${n}`,
  notYet: "Pas encore calculable",
  byWords: "Trouvé par ses mots",
  byModel: (model) => `Choisi par ${model}`,
  table: "En tableau",
  month: "Mois",
  value: "Valeur",
};

const it: AskWords = {
  title: "Fare una domanda",
  lead: "Chieda con parole sue. La risposta è una cifra di questo quadro, con storia, formula e base. Nessun modello scrive un numero.",
  placeholder: "p. es. Quante iscrizioni abbiamo avuto?",
  button: "Chiedi",
  working: "Ricerca…",
  cost: "Solo modelli gratuiti, solo quando chiede.",
  error: "Al momento non è stato possibile rispondere. Riprovi.",
  unknown: "Nessuna cifra del quadro risponde a questo. Le più vicine:",
  pick: "Chiedi di",
  formula: "Formula",
  basis: { measured: "Misurato", derived: "Derivato", assumed: "Ipotizzato" },
  n: (n) => `n = ${n}`,
  notYet: "Non ancora calcolabile",
  byWords: "Trovato dalle parole",
  byModel: (model) => `Scelto da ${model}`,
  table: "Come tabella",
  month: "Mese",
  value: "Valore",
};

const rm: AskWords = {
  title: "Far ina dumonda",
  lead: "Dumandai cun Voss agens pleds. La resposta è ina cifra da questa survista, cun istorgia, formla e basa. Nagin model na scriva ina cifra.",
  placeholder: "p. ex. Quantas annunzias avain nus gì?",
  button: "Dumandar",
  working: "Tschertga…",
  cost: "Mo models gratuits, mo cura che Vus dumandais.",
  error: "La dumonda n’ha betg pudì vegnir respundida en quest mument. Empruvai anc ina giada.",
  unknown: "Nagina cifra da la survista na respunda a quai. Las pli datiers:",
  pick: "Dumandar suenter",
  formula: "Formla",
  basis: { measured: "Mesirà", derived: "Derivà", assumed: "Supponì" },
  n: (n) => `n = ${n}`,
  notYet: "Anc betg calculabel",
  byWords: "Chattà tras ils pleds",
  byModel: (model) => `Tschernì da ${model}`,
  table: "Sco tabella",
  month: "Mais",
  value: "Valur",
};

const ru: AskWords = {
  title: "Задать вопрос",
  lead: "Спросите своими словами. Ответ — одна цифра этой панели, с историей, формулой и основой. Ни одна модель не пишет чисел.",
  placeholder: "напр. Сколько у нас было регистраций?",
  button: "Спросить",
  working: "Ищу…",
  cost: "Только бесплатные модели, только по вашему запросу.",
  error: "Сейчас не удалось ответить на вопрос. Попробуйте ещё раз.",
  unknown: "Ни одна цифра панели на это не отвечает. Ближайшие:",
  pick: "Спросить о",
  formula: "Формула",
  basis: { measured: "Измерено", derived: "Выведено", assumed: "Допущено" },
  n: (n) => `n = ${n}`,
  notYet: "Пока не вычисляется",
  byWords: "Найдено по словам",
  byModel: (model) => `Выбрано моделью ${model}`,
  table: "Таблицей",
  month: "Месяц",
  value: "Значение",
};

export const ASK_WORDS: PerLocale<AskWords> = { de, gsw, fr, it, rm, en, ru };
export const askWords = (locale: string) => pick(ASK_WORDS, locale);
