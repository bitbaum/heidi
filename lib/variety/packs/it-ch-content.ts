import type { PackContent } from "../content.ts";
import type { Guided } from "../guided.ts";
import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import { SWISS_ITALIAN } from "./it-ch.ts";
import { IT_CH_SITUATIONS } from "../../situations/packs/it-ch.ts";

/**
 * What the Swiss Italian course teaches beyond its pack: four guided paths
 * over its own scenes (`situations/packs/it-ch*.ts`), each lesson with a goal,
 * a role play for two, and a checkpoint at the end of each path.
 *
 * THE FOUR PATHS, by the first weeks of somebody who has just arrived:
 *
 *   «Arrivare in Ticino»  the bakery, the supermarket and its «azione», the bus
 *                         and the train, the post office: week one.
 *   «Lavoro»              the first day, the coffee break, the office phone,
 *                         the team meeting.
 *   «Salute»              the call for an appointment, the doctor, the
 *                         pharmacy, the health insurer on the phone.
 *   «Comune e casa»       registering at the Comune, the apartment viewing,
 *                         the neighbours, the school and the sick call.
 *
 * A path's title is in the two explanation languages the type has (German and
 * English); the Italian name the course gives it is in the comment above and
 * in the role plays, never invented as a translation key.
 *
 * Every lesson is a scene this course has lines for: a test holds it, and a
 * lesson whose scene is missing would be left out rather than pointed at
 * nothing. A goal names a task, never a fact about Ticino.
 */
const COURSE = "it-ch";

export const IT_CH_PATHS: readonly LearningPath[] = [
  {
    id: "arrivare",
    title: { de: "Ankommen im Tessin", en: "Arriving in Ticino" },
    course: COURSE,
    reasons: ["everyday", "moving"],
    interests: ["everyday", "food"],
    lessons: ["bakery", "shopping", "tram", "post-office"],
  },
  {
    id: "lavoro",
    title: { de: "Arbeit im Tessin", en: "Working in Ticino" },
    course: COURSE,
    reasons: ["work"],
    interests: ["work"],
    immediate: ["meeting"],
    lessons: ["at-work", "coffee-break", "office-phone", "team-meeting"],
  },
  {
    id: "salute",
    title: { de: "Gesundheit: Arzt, Apotheke, Krankenkasse", en: "Health: doctor, pharmacy, health insurer" },
    course: COURSE,
    reasons: ["everyday", "family", "moving"],
    immediate: ["appointment", "call"],
    lessons: ["appointment", "doctor", "pharmacy", "health-insurance"],
  },
  {
    id: "comune-casa",
    title: { de: "Gemeinde und Wohnen", en: "The Comune and home" },
    course: COURSE,
    reasons: ["moving", "family"],
    interests: ["family"],
    immediate: ["school"],
    lessons: ["municipality", "apartment-viewing", "neighbours", "school-parents", "sick-call"],
  },
];

type Lesson = { focus: LessonFocus; de: string; en: string; after?: string; why?: { de: string; en: string } };

export const IT_CH_LESSONS: Readonly<Record<string, Lesson>> = {
  bakery: { focus: "respond", de: "Bestelle in der Bäckerei, was du möchtest, und antworte auf die Rückfragen.", en: "Order what you want at the bakery and answer the follow-up questions." },
  shopping: {
    focus: "understand",
    de: "Verstehe an der Kasse, was du gefragt wirst und wie viel es kostet, und erkenne eine «azione».",
    en: "Understand what you are asked at the till and how much it costs, and spot an «azione».",
    after: "bakery",
    why: { de: "In der Bäckerei sagst du, was du möchtest; im Supermarkt kommen mehr Fragen, schneller.", en: "At the bakery you say what you want; at the supermarket more questions come, faster." },
  },
  "post-office": {
    focus: "respond",
    de: "Schick auf der Post ein Paket ins Ausland und hol eines ab.",
    en: "Send a parcel abroad at the post office and collect one.",
    after: "shopping",
    why: { de: "An der Kasse verstehst du die festen Fragen; auf der Post beantwortest du sie selbst.", en: "At the till you follow the fixed questions; at the post office you answer them yourself." },
  },
  tram: { focus: "understand", de: "Kauf ein Billett und verstehe Gleis, Umsteigen und Durchsagen.", en: "Buy a ticket and follow the platform, the change and the announcements." },
  "at-work": { focus: "understand", de: "Verstehe am ersten Arbeitstag, was man dir zeigt und erklärt.", en: "Follow what you are shown and told on your first day at work." },
  "coffee-break": {
    focus: "respond",
    de: "Erzähl in der Kaffeepause kurz vom Wochenende und stell eine Gegenfrage.",
    en: "Say a little about your weekend at the coffee break and ask something back.",
    after: "at-work",
    why: { de: "Erst verstehst du, was man dir am ersten Tag erklärt; dann redest du in der Pause selbst mit.", en: "First you follow what you are told on day one; then you join in at the break yourself." },
  },
  "office-phone": {
    focus: "respond",
    de: "Nimm im Büro einen Anruf entgegen, notiere eine Nachricht und lass dir einen Namen buchstabieren.",
    en: "Take a call at the office, note a message and have a name spelled out.",
    after: "at-work",
    why: { de: "Am ersten Tag verstehst du, was man dir zeigt; am Telefon siehst du niemanden und fragst selbst nach.", en: "On day one you follow what you are shown; on the phone you see nobody and ask yourself." },
  },
  "team-meeting": {
    focus: "transfer",
    de: "Übernimm in der Sitzung eine Aufgabe, nenne eine Frist und frag nach, wenn etwas unklar ist.",
    en: "Take on a task at the meeting, give a deadline and ask when something is unclear.",
    after: "coffee-break",
    why: { de: "In der Pause einigst du dich auf eine Uhrzeit; in der Sitzung einigst du dich auf eine Frist.", en: "At the break you agree on a time; at the meeting you agree on a deadline." },
  },
  appointment: { focus: "understand", de: "Verstehe am Telefon, wann dein Termin ist und was die Praxis wissen will.", en: "Understand on the phone when your appointment is and what the practice needs to know." },
  doctor: {
    focus: "respond",
    de: "Sag beim Arzt, was dir fehlt und seit wann, und antworte auf seine Fragen.",
    en: "Tell the doctor what is wrong and since when, and answer their questions.",
    after: "appointment",
    why: { de: "Erst verstehst du am Telefon, wann dein Termin ist; dann sagst du beim Arzt selbst, was dir fehlt.", en: "First you understand on the phone when your appointment is; then you tell the doctor yourself what is wrong." },
  },
  pharmacy: { focus: "understand", de: "Verstehe in der Apotheke, wie du ein Mittel nimmst und ob es da ist.", en: "Understand at the pharmacy how to take a medicine and whether it is in stock." },
  "health-insurance": {
    focus: "transfer",
    de: "Kläre am Telefon mit der Krankenkasse Grundversicherung und Franchise und frag nach einem Wort, das du nicht kennst.",
    en: "Sort out basic insurance and the deductible with the health insurer on the phone, and ask about a word you do not know.",
    after: "appointment",
    why: { de: "Beim Termin am Telefon verstehst du, was die Praxis will; bei der Krankenkasse fragst du selbst nach.", en: "When booking by phone you understand what the practice wants; with the insurer you ask yourself." },
  },
  municipality: { focus: "understand", de: "Verstehe bei der Anmeldung in der Gemeinde, welche Unterlagen und Angaben verlangt werden.", en: "Understand which documents and details you are asked for when registering at the Comune." },
  "apartment-viewing": {
    focus: "respond",
    de: "Frag bei der Besichtigung nach Miete, Nebenkosten und Einzugsdatum.",
    en: "Ask about the rent, the service charges and the moving-in date at a viewing.",
  },
  neighbours: {
    focus: "respond",
    de: "Stell dich den Nachbarn vor und frag, wie Waschküche und Abfall geregelt sind.",
    en: "Introduce yourself to the neighbours and ask how the laundry room and the rubbish work.",
    after: "apartment-viewing",
    why: { de: "Bei der Besichtigung fragst du nach der Wohnung; im Haus fragst du die Nachbarn, wie es läuft.", en: "At the viewing you ask about the flat; in the building you ask the neighbours how things work." },
  },
  "school-parents": { focus: "understand", de: "Verstehe, was dir die Lehrerin über dein Kind, die Noten und die Mappe sagt.", en: "Understand what the teacher tells you about your child, the marks and the folder." },
  "sick-call": {
    focus: "transfer",
    de: "Melde dein Kind am Telefon krank und kläre, was es verpasst.",
    en: "Report your child sick on the phone and clarify what they will miss.",
    after: "school-parents",
    why: { de: "Erst verstehst du, was dir die Lehrerin sagt; dann rufst du selbst in der Schule an.", en: "First you understand what the teacher tells you; then you call the school yourself." },
  },
};

export const IT_CH_ROLE_PLAYS: Readonly<Record<string, { de: string; en: string }>> = {
  bakery: { de: "Du bist in einer Bäckerei in Lugano und kaufst Brot und etwas für unterwegs. Dein Gegenüber verkauft. Tauscht danach die Rollen.", en: "You are in a bakery in Lugano buying bread and something to take away. Your partner serves you. Then swap roles." },
  shopping: { de: "An der Kasse fragt dein Gegenüber nach der Kundenkarte und einem Sack und nennt den Betrag. Frag einmal nach dem Preis nach. Tauscht danach die Rollen.", en: "At the till your partner asks about the customer card and a bag and says the total. Ask once to hear the price again. Then swap roles." },
  tram: { de: "Kauf am Schalter ein Billett hin und zurück und frag, ob du umsteigen musst. Tauscht danach die Rollen.", en: "Buy a return ticket at the counter and ask whether you have to change. Then swap roles." },
  "at-work": { de: "Dein Gegenüber begrüsst dich am ersten Arbeitstag und zeigt dir den Arbeitsplatz. Frag einmal nach, wenn du etwas nicht verstehst. Tauscht danach die Rollen.", en: "Your partner welcomes you on your first day and shows you your workplace. Ask once when you do not understand something. Then swap roles." },
  "coffee-break": { de: "Schlag eine Kaffeepause vor. Dein Gegenüber fragt nach dem Wochenende. Antworte und frag zurück. Tauscht danach die Rollen.", en: "Suggest a coffee break. Your partner asks about your weekend. Answer and ask back. Then swap roles." },
  "post-office": { de: "Schick ein Paket nach Portugal. Dein Gegenüber fragt, was drin ist, und nach der Postleitzahl. Tauscht danach die Rollen.", en: "Send a parcel to Portugal. Your partner asks what is in it and for the postcode. Then swap roles." },
  "office-phone": { de: "Jemand ruft an und möchte eine Kollegin sprechen, die in einer Sitzung ist. Nimm eine Nachricht auf und lass dir den Namen buchstabieren. Tauscht danach die Rollen.", en: "Someone calls for a colleague who is in a meeting. Take a message and have the name spelled. Then swap roles." },
  "team-meeting": { de: "In der Sitzung fragt dein Gegenüber, wer eine Aufgabe übernimmt und bis wann. Übernimm sie und nenne eine Frist. Tauscht danach die Rollen.", en: "At the meeting your partner asks who will take on a task and by when. Take it and give a deadline. Then swap roles." },
  appointment: { de: "Ruf in einer Praxis an und frag nach einem Termin. Dein Gegenüber fragt, worum es geht, und schlägt einen Tag vor. Tauscht danach die Rollen.", en: "Call a practice and ask for an appointment. Your partner asks what it is about and offers a day. Then swap roles." },
  doctor: { de: "Sag deinem Gegenüber als Ärztin oder Arzt, was dir fehlt und seit wann. Es fragt nach Allergien und erklärt das Medikament. Tauscht danach die Rollen.", en: "Tell your partner, as the doctor, what is wrong and since when. They ask about allergies and explain the medicine. Then swap roles." },
  pharmacy: { de: "Erklär in der Apotheke deine Beschwerden. Dein Gegenüber empfiehlt etwas und sagt, wie du es nimmst. Frag einmal nach. Tauscht danach die Rollen.", en: "Explain your symptoms at the pharmacy. Your partner recommends something and says how to take it. Ask once to hear it again. Then swap roles." },
  "health-insurance": { de: "Ruf eine Krankenkasse an, weil du neu in der Schweiz bist. Dein Gegenüber fragt nach Grundversicherung und Franchise. Frag, was «franchigia» heisst. Tauscht danach die Rollen.", en: "Call a health insurer because you are new in Switzerland. Your partner asks about basic insurance and the deductible. Ask what «franchigia» means. Then swap roles." },
  municipality: { de: "Melde dich bei der Gemeinde an. Dein Gegenüber fragt nach Pass, Adresse und Familie. Tauscht danach die Rollen.", en: "Register at the Comune. Your partner asks for your passport, address and family. Then swap roles." },
  "apartment-viewing": { de: "Du besichtigst eine Wohnung. Frag nach Miete, Nebenkosten und ab wann sie frei ist. Tauscht danach die Rollen.", en: "You are viewing an apartment. Ask about the rent, the service charges and when it is free. Then swap roles." },
  neighbours: { de: "Stell dich als neue Nachbarin oder neuer Nachbar vor und frag nach der Waschküche. Tauscht danach die Rollen.", en: "Introduce yourself as the new neighbour and ask about the laundry room. Then swap roles." },
  "school-parents": { de: "Du sprichst mit der Lehrerin deines Kindes. Frag, wie es dem Kind in der Klasse geht und was es für den Ausflug braucht. Tauscht danach die Rollen.", en: "You are talking to your child's teacher. Ask how your child is getting on in class and what they need for the outing. Then swap roles." },
  "sick-call": { de: "Ruf in der Schule an und melde dein Kind krank. Dein Gegenüber fragt, seit wann, und sagt, was es verpasst. Tauscht danach die Rollen.", en: "Call the school and report your child sick. Your partner asks since when and says what they will miss. Then swap roles." },
};

export const IT_CH_CHECKPOINTS: Readonly<Record<string, { de: string; en: string }>> = {
  arrivare: {
    de: "Du kaufst in einem Laden ein. Das Gegenüber erwähnt eine «azione», fragt nach Kundenkarte und Sack und nennt den Betrag. Frag einmal nach und bezahle.",
    en: "You are shopping. The other person mentions an «azione», asks about a customer card and a bag and says the total. Ask once to hear it again, and pay.",
  },
  lavoro: {
    de: "In einer Sitzung wird eine Aufgabe verteilt. Übernimm sie, einigt euch auf eine Frist und bitte um eine Erklärung, wenn etwas unklar ist.",
    en: "At a meeting a task is handed out. Take it on, agree on a deadline and ask for an explanation when something is unclear.",
  },
  salute: {
    de: "Die Praxis ruft an, um deinen Termin zu verschieben. Sag, dass du seit gestern Fieber hast, frag nach dem neuen Tag und wiederhole, wann du kommst.",
    en: "The practice calls to move your appointment. Say you have had a temperature since yesterday, ask for the new day and repeat back when you will come.",
  },
  "comune-casa": {
    de: "Du meldest dich in der Gemeinde an. Beantworte die Fragen zu Adresse, Familie und Arbeit und frag nach einem Wort im Formular, das du nicht kennst.",
    en: "You are registering at the Comune. Answer the questions about your address, family and work, and ask about a word on the form you do not know.",
  },
};

function conversationPrompt(lesson: unknown, checkpoint: unknown, language: "de" | "en"): string | undefined {
  if (typeof checkpoint === "string" && Object.hasOwn(IT_CH_CHECKPOINTS, checkpoint)) {
    const task = IT_CH_CHECKPOINTS[checkpoint]![language];
    return language === "de"
      ? `Spiele auf Italienisch, wie es im Tessin gesprochen wird, die andere Rolle in dieser Situation: ${task} Sprich mich mit «Lei» an, wo das üblich ist, und verwende keinen Dialekt. Beginne mit deinem ersten Satz. Warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
      : `Play the other role, in Italian as it is spoken in Ticino, in this situation: ${task} Address me as «Lei» where that is usual, and use no dialect. Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
  }
  if (typeof lesson !== "string" || !Object.hasOwn(IT_CH_ROLE_PLAYS, lesson)) return undefined;
  const task = IT_CH_ROLE_PLAYS[lesson]![language];
  return language === "de"
    ? `Lass uns diese Situation auf Italienisch, wie es im Tessin gesprochen wird, üben: ${task} Beginne du, mit einfachen Sätzen und ohne Dialekt, und warte nach jedem Beitrag auf mich.`
    : `Let's practise this situation in Italian as it is spoken in Ticino: ${task} You start, with simple sentences and no dialect, and wait for me after each turn.`;
}

const SCENES = new Set(IT_CH_SITUATIONS.flatMap((pack) => pack.situations.map((s) => s.id)));

export const IT_CH_GUIDED: Guided = {
  paths: IT_CH_PATHS.map((path) => ({ ...path, lessons: path.lessons.filter((id) => SCENES.has(id) && IT_CH_LESSONS[id]) })),
  rolePlays: IT_CH_ROLE_PLAYS,
  lessons: IT_CH_LESSONS,
  checkpoints: IT_CH_CHECKPOINTS,
  conversationPrompt,
};

export const SWISS_ITALIAN_CONTENT: PackContent = {
  tag: SWISS_ITALIAN.tag,
  guided: IT_CH_GUIDED,
};
