import type { AdminLang } from "../i18n/admin-lang.ts";

/** Who a post is for (`posts.ts`). */
export const POST_KINDS = ["work", "employers", "conversations", "exams", "citizenship"] as const;
export type PostKind = (typeof POST_KINDS)[number];

/** The languages a post is written in: those people in Switzerland read on LinkedIn and X, and Russian, which the English course is explained in for people in the United States. */
export const POST_LOCALES = ["de", "fr", "it", "en", "ru"] as const;
export type PostLocale = (typeof POST_LOCALES)[number];
export const isPostLocale = (value: unknown): value is PostLocale => typeof value === "string" && (POST_LOCALES as readonly string[]).includes(value);

type Words = { employers: string; hear: string; practise: string; exam: string; citizenship: string; /** A path from somebody's own work, for each course. */ work: string };

export const POST_WORDS: Readonly<Record<PostLocale, Words>> = {
  de: {
    employers: "{industry}: die Situationen und der kostenlose Pilot",
    hear: "Das hörst du dort auf {language}, und das heisst es:",
    practise: "Das ganze Gespräch üben, bevor es ernst gilt",
    exam: "Was in der Prüfung vorkommt, und die Gespräche dazu",
    citizenship: "Die Antwort und {n} weitere Fragen zur Einbürgerung",
    work: "Füg deine Stellenbeschreibung ein, und du bekommst Gespräche aus genau dieser Arbeit.\n\n{language}, auf deinem Niveau: was die anderen sagen, was du antwortest, und die Wörter deiner Arbeit. Dein ganzer Weg und das erste Gespräch gehen ohne Konto",
  },
  fr: {
    employers: "{industry} : les situations et le pilote gratuit",
    hear: "Ce que tu y entendras ({language}), et ce que cela veut dire :",
    practise: "Exercer toute la conversation avant la vraie",
    exam: "Ce qui se passe à l’examen, et les conversations pour s’y préparer",
    citizenship: "La réponse et {n} autres questions sur la naturalisation",
    work: "Colle ta description de poste et tu reçois des conversations tirées exactement de ce travail.\n\n{language}, à ton niveau : ce que disent les autres, ce que tu réponds, et les mots de ton métier. Tout ton parcours et la première conversation sans compte",
  },
  it: {
    employers: "{industry}: le situazioni e il progetto pilota gratuito",
    hear: "Che cosa sentirai ({language}) e che cosa vuol dire:",
    practise: "Esercitare tutta la conversazione prima di quella vera",
    exam: "Che cosa succede all’esame, e le conversazioni per prepararsi",
    citizenship: "La risposta e altre {n} domande sulla naturalizzazione",
    work: "Incolla la descrizione del tuo posto e ricevi conversazioni proprio di quel lavoro.\n\n{language}, al tuo livello: che cosa dicono gli altri, che cosa rispondi tu e le parole del tuo mestiere. Tutto il percorso e la prima conversazione senza account",
  },
  en: {
    employers: "{industry}: the situations and the free pilot",
    hear: "What you will hear there ({language}), and what it means:",
    practise: "Practice the whole conversation before the real one",
    exam: "What happens in the exam, and conversations to prepare for it",
    citizenship: "The answer and {n} more citizenship questions",
    work: "Paste your job description and get conversations from exactly that job.\n\n{language}, at your level: what the others say, what you answer, and the words of your work. Your whole path and the first conversation without an account",
  },
  ru: {
    employers: "{industry}: ситуации и бесплатный пилот",
    hear: "Что там скажут ({language}) и что это значит:",
    practise: "Потренировать весь разговор до настоящего",
    exam: "Что бывает на экзамене, и разговоры для подготовки",
    citizenship: "Ответ и ещё вопросы о гражданстве (всего ещё {n})",
    work: "Вставь описание своей работы и получи разговоры именно из неё.\n\nЯзык: {language}, на твоём уровне. Что говорят другие, что ты отвечаешь и слова твоей работы. Весь путь и первый разговор без аккаунта",
  },
};

type Page = { open: string; title: string; lead: string; kind: string; language: string; kinds: Record<PostKind, string>; none: string; more: string; count: string };

/** The posts page of the back office. */
const PAGE: Readonly<Record<AdminLang, Page>> = {
  de: {
    open: "Alle Beiträge: nach Publikum und Sprache",
    title: "Beiträge",
    lead: "Aus den Inhalten gemacht, in der Sprache der Lesenden. Kopieren, posten, abhaken. Der Link öffnet gleich den richtigen Kurs.",
    kind: "Für wen",
    language: "Sprache",
    kinds: { work: "Eigene Arbeit", employers: "Arbeitgeber", conversations: "Lernende: Gespräche", exams: "Prüfungen", citizenship: "Einbürgerung" },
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
    kinds: { work: "Own work", employers: "Employers", conversations: "Learners: conversations", exams: "Exams", citizenship: "Citizenship" },
    none: "Everything here has been posted.",
    more: "Ten more",
    count: "{n} open, {m} posted",
  },
  ru: {
    open: "Все посты: для кого и на каком языке",
    title: "Посты",
    lead: "Готовые тексты из наших уроков, на языке читателя. Скопируй, опубликуй, отметь. Ссылка сразу открывает нужный курс.",
    kind: "Для кого",
    language: "Язык",
    kinds: { work: "Своя работа", employers: "Работодатели", conversations: "Для учащихся: разговоры", exams: "Экзамены", citizenship: "Гражданство" },
    none: "Здесь всё уже опубликовано.",
    more: "Ещё десять",
    count: "Осталось: {n}, опубликовано: {m}",
  },
};
export const postPageWords = (lang: AdminLang): Page => PAGE[lang];
