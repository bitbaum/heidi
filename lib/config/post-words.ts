/** Who a post is for (`posts.ts`). */
export const POST_KINDS = ["employers", "conversations", "exams", "citizenship"] as const;
export type PostKind = (typeof POST_KINDS)[number];

/** The languages a post is written in: those people in Switzerland read on LinkedIn and X. */
export const POST_LOCALES = ["de", "fr", "it", "en"] as const;
export type PostLocale = (typeof POST_LOCALES)[number];
export const isPostLocale = (value: unknown): value is PostLocale => typeof value === "string" && (POST_LOCALES as readonly string[]).includes(value);

type Words = { employers: string; hear: string; practise: string; exam: string; citizenship: string };

export const POST_WORDS: Readonly<Record<PostLocale, Words>> = {
  de: {
    employers: "{industry}: die Situationen und der kostenlose Pilot",
    hear: "Das hörst du dort auf {language}, und das heisst es:",
    practise: "Das ganze Gespräch üben, bevor es ernst gilt",
    exam: "Was in der Prüfung vorkommt, und die Gespräche dazu",
    citizenship: "Die Antwort und {n} weitere Fragen zur Einbürgerung",
  },
  fr: {
    employers: "{industry} : les situations et le pilote gratuit",
    hear: "Ce que tu y entendras ({language}), et ce que cela veut dire :",
    practise: "Exercer toute la conversation avant la vraie",
    exam: "Ce qui se passe à l’examen, et les conversations pour s’y préparer",
    citizenship: "La réponse et {n} autres questions sur la naturalisation",
  },
  it: {
    employers: "{industry}: le situazioni e il progetto pilota gratuito",
    hear: "Che cosa sentirai ({language}) e che cosa vuol dire:",
    practise: "Esercitare tutta la conversazione prima di quella vera",
    exam: "Che cosa succede all’esame, e le conversazioni per prepararsi",
    citizenship: "La risposta e altre {n} domande sulla naturalizzazione",
  },
  en: {
    employers: "{industry}: the situations and the free pilot",
    hear: "What you will hear there ({language}), and what it means:",
    practise: "Practice the whole conversation before the real one",
    exam: "What happens in the exam, and conversations to prepare for it",
    citizenship: "The answer and {n} more citizenship questions",
  },
};

type Page = { open: string; title: string; lead: string; kind: string; language: string; kinds: Record<PostKind, string>; none: string; more: string; count: string };

/** The posts page of the back office: German and English, like the rest of it. */
const PAGE: Readonly<Record<"de" | "en", Page>> = {
  de: {
    open: "Alle Beiträge: nach Publikum und Sprache",
    title: "Beiträge",
    lead: "Aus den Inhalten gemacht, in der Sprache der Lesenden. Kopieren, posten, abhaken. Der Link öffnet gleich den richtigen Kurs.",
    kind: "Für wen",
    language: "Sprache",
    kinds: { employers: "Arbeitgeber", conversations: "Lernende: Gespräche", exams: "Prüfungen", citizenship: "Einbürgerung" },
    none: "Hier ist alles gepostet.",
    more: "Zehn weitere",
    count: "{n} offen, {m} gepostet",
  },
  en: {
    open: "All posts: by audience and language",
    title: "Posts",
    lead: "Made from the content, in the reader’s language. Copy, post, tick off. The link opens the right course straight away.",
    kind: "For whom",
    language: "Language",
    kinds: { employers: "Employers", conversations: "Learners: conversations", exams: "Exams", citizenship: "Citizenship" },
    none: "Everything here has been posted.",
    more: "Ten more",
    count: "{n} open, {m} posted",
  },
};
export const postPageWords = (lang: "de" | "en"): Page => PAGE[lang];
