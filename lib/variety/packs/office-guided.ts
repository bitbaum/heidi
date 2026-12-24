import type { LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * The office lessons, for every course that has these four scenes
 * (`situations/packs/employers-titles.ts`), written once. Each course lists
 * them on the work path it already had.
 */
export const OFFICE_LESSON_IDS = ["coffee-break", "office-phone", "team-meeting", "review-talk"] as const;
type Id = (typeof OFFICE_LESSON_IDS)[number];
type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

/** `firstDay`: what this course calls the first day at work, which the coffee break builds on. */
export const officeLessons = (firstDay: string): Readonly<Record<Id, Lesson>> => ({
  "coffee-break": {
    focus: "respond",
    de: "Mach in der Kaffeepause Smalltalk über das Wochenende.",
    en: "Make small talk about the weekend at the coffee break.",
    fr: "À la pause café, fais un brin de causette sur le week-end.",
    it: "Alla pausa caffè fai due chiacchiere sul fine settimana.",
    rm: "Baterla en la pausa da café in pau davart la fin d’emna.",
    ru: "Поболтай в перерыве на кофе о выходных.",
    after: firstDay,
    why: {
      de: "Am ersten Tag hörst du vor allem zu; in der Pause redest du selbst mit.",
      en: "On the first day you mostly listen; at the break you join in yourself.",
      fr: "Le premier jour, tu écoutes surtout ; à la pause, tu participes toi-même.",
      it: "Il primo giorno soprattutto ascolti; alla pausa parli anche tu.",
      rm: "L’emprim di taidlas ti surtut; en la pausa discurras ti era.",
      ru: "В первый день ты в основном слушаешь; в перерыве говоришь и ты.",
    },
  },
  "office-phone": {
    focus: "transfer",
    de: "Nimm am Telefon eine Nachricht entgegen und lass dir den Namen buchstabieren.",
    en: "Take a message on the phone and have the name spelled.",
    fr: "Prends un message au téléphone et fais épeler le nom.",
    it: "Prendi un messaggio al telefono e fai scandire il nome.",
    rm: "Prenda in messadi al telefon e lascha bustabar il num.",
    ru: "Прими сообщение по телефону и попроси назвать имя по буквам.",
    after: "coffee-break",
    why: {
      de: "Mit Kollegen redest du schon; am Telefon sieht niemand, dass du neu bist.",
      en: "You already talk with colleagues; on the phone nobody can see you are new.",
      fr: "Tu parles déjà avec tes collègues ; au téléphone, personne ne voit que tu viens d’arriver.",
      it: "Con i colleghi parli già; al telefono nessuno vede che sei qui da poco.",
      rm: "Cun ils collegas discurras ti gia; al telefon na vesa nagin che ti es qua dapi curt.",
      ru: "С коллегами ты уже говоришь; по телефону никто не видит, что ты здесь недавно.",
    },
  },
  "team-meeting": {
    focus: "transfer",
    de: "Sag in der Sitzung, wo du stehst, und schlag einen Termin vor.",
    en: "Say where you stand in the meeting and suggest a time to talk.",
    fr: "Dis en séance où tu en es et propose un moment pour en parler.",
    it: "Di’ in riunione a che punto sei e proponi un momento per parlarne.",
    rm: "Di en la sesida nua che ti stas e propona in termin.",
    ru: "Скажи на совещании, на каком ты этапе, и предложи время.",
    after: "coffee-break",
    why: {
      de: "Mit den Kollegen redest du schon in der Pause; in der Sitzung geht es um die Arbeit.",
      en: "You already talk with colleagues at the break; in the meeting it is about the work.",
      fr: "Avec tes collègues, tu parles déjà à la pause ; en séance, il s’agit du travail.",
      it: "Con i colleghi parli già alla pausa; in riunione si tratta del lavoro.",
      rm: "Cun ils collegas discurras ti gia en la pausa; en la sesida vai per la lavur.",
      ru: "С коллегами ты уже говоришь в перерыве; на совещании речь о работе.",
    },
  },
  "review-talk": {
    focus: "respond",
    de: "Sag im Jahresgespräch, was dir schwerfällt und was du möchtest, und frag nach dem Lohn.",
    en: "Say in the yearly review what you find hard and what you want, and ask about your pay.",
    fr: "Dis à l’entretien annuel ce qui est difficile et ce que tu souhaites, et pose la question du salaire.",
    it: "Di’ al colloquio annuale che cosa trovi difficile e che cosa desideri, e chiedi dello stipendio.",
    rm: "Di en il discurs annual tge ch’è grev per tai e tge che ti vuls, e dumonda suenter il salari.",
    ru: "Скажи на ежегодной беседе, что тебе трудно и чего ты хочешь, и спроси о зарплате.",
    after: "team-meeting",
    why: {
      de: "In der Sitzung geht es um das Projekt; im Jahresgespräch geht es um dich.",
      en: "The meeting is about the project; the review is about you.",
      fr: "En séance, il s’agit du projet ; à l’entretien, il s’agit de toi.",
      it: "In riunione si parla del progetto; al colloquio si parla di te.",
      rm: "En la sesida vai per il project; en il discurs annual vai per tai.",
      ru: "На совещании речь о проекте; на беседе — о тебе.",
    },
  },
});

export const OFFICE_ROLE_PLAYS: Readonly<Record<Id, Texts>> = {
  "coffee-break": {
    de: "Erzähl in der Kaffeepause, was du am Wochenende gemacht hast. Dein Gegenüber stellt eine Rückfrage. Tauscht danach die Rollen.",
    en: "At the coffee break, say what you did at the weekend. Your partner asks a follow-up question. Then swap roles.",
    fr: "À la pause café, raconte ce que tu as fait le week-end. L’autre personne te pose une question de plus. Ensuite, échangez les rôles.",
    it: "Alla pausa caffè racconta che cosa hai fatto nel fine settimana. L’altra persona ti fa una domanda in più. Poi scambiatevi i ruoli.",
    rm: "Raquinta en la pausa da café tge che ti has fatg la fin d’emna. L’autra persuna fa anc ina dumonda. Lura barattai las rollas.",
    ru: "Расскажи в перерыве, как прошли выходные. Собеседник задаёт ещё один вопрос. Потом поменяйтесь ролями.",
  },
  "office-phone": {
    de: "Du nimmst im Büro das Telefon ab. Die gesuchte Person ist in einer Sitzung. Nimm eine Nachricht entgegen und lass dir den Namen buchstabieren. Tauscht danach die Rollen.",
    en: "You answer the office phone. The person asked for is in a meeting. Take a message and have the name spelled. Then swap roles.",
    fr: "Tu réponds au téléphone du bureau. La personne demandée est en séance. Prends un message et fais épeler le nom. Ensuite, échangez les rôles.",
    it: "Rispondi al telefono dell’ufficio. La persona cercata è in riunione. Prendi un messaggio e fai scandire il nome. Poi scambiatevi i ruoli.",
    rm: "Ti respundas al telefon da biro. La persuna tschertgada è en ina sesida. Prenda in messadi e lascha bustabar il num. Lura barattai las rollas.",
    ru: "Ты отвечаешь на звонок в офисе. Нужный человек на совещании. Прими сообщение и попроси назвать имя по буквам. Потом поменяйтесь ролями.",
  },
  "team-meeting": {
    de: "In der Sitzung fragt man dich nach dem Stand eines Projekts. Sag, wo du stehst, und schlag einen Termin für ein Gespräch vor. Tauscht danach die Rollen.",
    en: "In the meeting you're asked where a project stands. Say where you are and suggest a time for a talk. Then swap roles.",
    fr: "En séance, on te demande où en est un projet. Dis où tu en es et propose un moment pour en discuter. Ensuite, échangez les rôles.",
    it: "In riunione ti chiedono a che punto è un progetto. Di’ a che punto sei e proponi un momento per parlarne. Poi scambiatevi i ruoli.",
    rm: "En la sesida vegns ti dumandà nua ch’in project stat. Di nua che ti es e propona in termin per in discurs. Lura barattai las rollas.",
    ru: "На совещании тебя спрашивают, как идёт проект. Скажи, на каком ты этапе, и предложи время для разговора. Потом поменяйтесь ролями.",
  },
  "review-talk": {
    de: "Es ist dein Jahresgespräch. Sag, was gut läuft und was dir schwerfällt, bitte um einen Kurs und frag nach dem Lohn. Tauscht danach die Rollen.",
    en: "It's your yearly review. Say what goes well and what you find hard, ask for a course and ask about your pay. Then swap roles.",
    fr: "C’est ton entretien annuel. Dis ce qui va bien et ce qui est difficile, demande un cours et pose la question du salaire. Ensuite, échangez les rôles.",
    it: "È il tuo colloquio annuale. Di’ che cosa va bene e che cosa trovi difficile, chiedi un corso e chiedi dello stipendio. Poi scambiatevi i ruoli.",
    rm: "Igl è tes discurs annual. Di tge che va bain e tge ch’è grev per tai, dumonda per in curs e suenter il salari. Lura barattai las rollas.",
    ru: "Это твоя ежегодная беседа. Скажи, что получается и что трудно, попроси о курсе и спроси о зарплате. Потом поменяйтесь ролями.",
  },
};
