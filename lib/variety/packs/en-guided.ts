import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * The English course's guided paths: work, the way, and people. A path only
 * orders the scenes (`lib/situations/packs/en-*.ts`). Written in German and
 * English: the course is explained in German, so those are its readers.
 */
const COURSE = "en";

export const EN_PATHS: readonly LearningPath[] = [
  {
    id: "english-at-work",
    goals: ["start"],
    title: { de: "Englisch im Team", en: "English in the team" },
    course: COURSE,
    reasons: ["work", "care"],
    interests: ["work"],
    immediate: ["meeting", "call"],
    lessons: ["at-work", "coffee-break", "team-meeting", "video-call", "office-phone", "review-talk"],
  },
  {
    id: "english-job",
    title: { de: "Bewerben auf Englisch", en: "Applying for a job in English" },
    course: COURSE,
    reasons: ["work"],
    lessons: ["job-interview", "at-work"],
  },
  {
    id: "english-travel",
    title: { de: "Unterwegs auf Englisch", en: "Travelling in English" },
    course: COURSE,
    reasons: ["everyday", "moving"],
    interests: ["everyday", "food"],
    immediate: ["appointment"],
    lessons: ["airport", "hotel", "restaurant", "doctor"],
  },
  {
    id: "english-people",
    title: { de: "Mit Leuten reden", en: "Talking to people" },
    course: COURSE,
    reasons: ["everyday", "family"],
    lessons: ["asking-the-way", "small-talk"],
  },
];

type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

export const EN_LESSONS: Record<string, Lesson> = {
  "at-work": { focus: "understand", de: "Verstehe am ersten Tag, was man dir zeigt, und frag nach, wenn ein Wort fehlt.", en: "Understand what you are shown on the first day, and ask when a word is missing." },
  "coffee-break": { focus: "respond", de: "Erzähl in der Pause vom Wochenende und frag zurück.", en: "Talk about your weekend in the break and ask something back.", after: "at-work", why: { de: "Am ersten Tag hörst du vor allem zu; in der Pause redest du mit.", en: "On the first day you mostly listen; in the break you join in." } },
  "team-meeting": { focus: "respond", de: "Sag in der Sitzung, wo du stehst, und bring einen eigenen Vorschlag ein.", en: "Say in the meeting where you stand, and make a suggestion of your own.", after: "coffee-break", why: { de: "In der Pause übst du kurze Antworten; in der Sitzung hören alle zu.", en: "The break is where you practise short answers; in the meeting everybody listens." } },
  "video-call": { focus: "transfer", de: "Führ durch einen Videoanruf, auch wenn die Verbindung stockt.", en: "Lead a video call, even when the connection breaks up.", after: "team-meeting", why: { de: "Die Sätze aus der Sitzung brauchst du wieder, dazu kommt die Technik.", en: "You need the sentences from the meeting again, plus the technology." } },
  "office-phone": { focus: "respond", de: "Nimm am Telefon eine Nachricht auf: Name, Grund und Nummer.", en: "Take a message on the phone: the name, the reason and the number." },
  "review-talk": { focus: "transfer", de: "Sag im Jahresgespräch, was dir schwerfällt, und frag nach Kurs und Lohn.", en: "Say in the yearly review what you find hard, and ask about a course and your pay.", after: "team-meeting", why: { de: "In der Sitzung sprichst du über die Arbeit; hier sprichst du über dich.", en: "In the meeting you talk about the work; here you talk about yourself." } },
  "job-interview": { focus: "respond", de: "Stell dich in einem Vorstellungsgespräch vor und stell selbst eine Frage.", en: "Introduce yourself at a job interview and ask a question of your own." },
  airport: { focus: "understand", de: "Verstehe am Flughafen Zeit, Flugsteig und Verspätung.", en: "Understand the time, the gate and a delay at the airport." },
  hotel: { focus: "respond", de: "Check im Hotel ein und melde, wenn im Zimmer etwas nicht geht.", en: "Check in at a hotel and say when something in the room doesn't work.", after: "airport", why: { de: "Am Flughafen hörst du vor allem zu; im Hotel bittest du selbst um etwas.", en: "At the airport you mostly listen; at the hotel you ask for things yourself." } },
  restaurant: { focus: "respond", de: "Bestell im Restaurant, sag, was du nicht verträgst, und verlang die Rechnung.", en: "Order at a restaurant, say what you can't eat and ask for the bill." },
  doctor: { focus: "transfer", de: "Sag in einer Praxis, was dir fehlt, und versteh, wie du das Mittel nimmst.", en: "Tell a doctor what is wrong and understand how to take the medicine.", after: "restaurant", why: { de: "Im Restaurant hast du schon von einer Allergie gesprochen; hier zählt es wieder.", en: "You already mentioned an allergy at the restaurant; here it matters again." } },
  "asking-the-way": { focus: "respond", de: "Erkläre Gästen auf Englisch den Weg.", en: "Give visitors directions in English." },
  "small-talk": { focus: "transfer", de: "Lern jemanden kennen, halte das Gespräch in Gang und beende es freundlich.", en: "Meet somebody, keep the conversation going and end it kindly.", after: "asking-the-way", why: { de: "Beim Weg sind es kurze Antworten; an einem Fest fragst du auch zurück.", en: "Directions are short answers; at a party you ask back as well." } },
};

const SWAP = { de: " Tauscht danach die Rollen.", en: " Then swap roles." };
const play = (de: string, en: string): Texts => ({ de: de + SWAP.de, en: en + SWAP.en });

export const EN_ROLE_PLAYS: Record<string, Texts> = {
  "at-work": play("Es ist dein erster Arbeitstag. Dein Gegenüber zeigt dir Pult und Badge und lädt dich zum Mittagessen ein. Frag nach, wenn du ein Wort nicht kennst.", "It's your first day at work. Your partner shows you your desk and badge and invites you to lunch. Ask when you don't know a word."),
  "coffee-break": play("Ihr trinkt zusammen Kaffee. Dein Gegenüber fragt nach deinem Wochenende. Erzähl und frag zurück.", "You're having coffee together. Your partner asks about your weekend. Tell them and ask back."),
  "team-meeting": play("Dein Gegenüber leitet die Sitzung und fragt nach deinem Kunden. Sag, wo du stehst, und schlag eine Lösung vor, als der Start verschoben werden soll.", "Your partner runs the meeting and asks about your client. Say where you stand, and suggest a solution when the launch is about to be postponed."),
  "video-call": play("Du leitest einen Videoanruf. Dein Gegenüber hört dich schlecht und sieht deinen Bildschirm nicht. Löst das Problem und beginnt.", "You lead a video call. Your partner can't hear you well and can't see your screen. Solve the problem and begin."),
  "office-phone": play("Dein Gegenüber ruft an und will jemanden sprechen, der nicht da ist. Nimm Namen, Grund und Nummer auf. Verwendet erfundene Angaben.", "Your partner calls and wants to speak to somebody who isn't there. Take the name, the reason and the number. Use made-up details."),
  "review-talk": play("Es ist dein Jahresgespräch. Sag, was gut läuft und was dir schwerfällt, und frag nach einem Kurs.", "It's your yearly review. Say what goes well and what you find hard, and ask about a course."),
  "job-interview": play("Du hast ein Vorstellungsgespräch. Dein Gegenüber fragt nach dir, nach dem Grund und nach dem Starttermin. Stell am Schluss eine eigene Frage.", "You're at a job interview. Your partner asks about you, your reasons and your starting date. Ask a question of your own at the end."),
  airport: play("Du gibst am Flughafen dein Gepäck auf. Der Koffer ist zu schwer, und der Flug hat Verspätung. Frag, ob du den Anschluss schaffst.", "You check in your bag at the airport. It's too heavy, and the flight is late. Ask whether you'll make your connection."),
  hotel: play("Check in einem Hotel ein und bitte um ein ruhiges Zimmer. Danach geht die Heizung nicht. Melde es an der Rezeption.", "Check in at a hotel and ask for a quiet room. Then the heating doesn't work. Tell reception."),
  restaurant: play("Bestell in einem Restaurant. Sag, wogegen du allergisch bist, und verlang am Schluss die Rechnung.", "Order at a restaurant. Say what you're allergic to, and ask for the bill at the end."),
  doctor: play("Du bist im Ausland in einer Praxis. Sag, was dir fehlt und seit wann. Dein Gegenüber fragt nach Allergien und erklärt, wie du das Mittel nimmst.", "You're at a doctor's abroad. Say what is wrong and since when. Your partner asks about allergies and explains how to take the medicine."),
  "asking-the-way": play("Dein Gegenüber ist zu Besuch in deiner Stadt und sucht das Schloss. Erkläre den Weg und empfiehl etwas zu essen.", "Your partner is visiting your town and is looking for the castle. Explain the way and recommend somewhere to eat."),
  "small-talk": play("Ihr trefft euch an einem Fest und kennt euch nicht. Findet heraus, was ihr gemeinsam habt, und beendet das Gespräch freundlich.", "You meet at a party and don't know each other. Find out what you have in common and end the conversation kindly."),
};

export const EN_CHECKPOINTS: Record<string, Texts> = {
  "english-at-work": { de: "Eine Kollegin verschiebt die Sitzung. Frag nach dem neuen Tag und der Uhrzeit, bestätige sie und sag, was du bis dann erledigst.", en: "A colleague moves the meeting. Ask for the new day and time, confirm them and say what you'll get done by then." },
  "english-job": { de: "Eine Firma ruft wegen deiner Bewerbung an. Erzähl kurz, was du machst, und vereinbart einen Termin.", en: "A company calls about your application. Say briefly what you do and agree on a time to meet." },
  "english-travel": { de: "Dein Flug fällt aus. Frag, wie es weitergeht, und bitte das Hotel am Telefon um eine zusätzliche Nacht.", en: "Your flight is cancelled. Ask what happens next, and phone the hotel to ask for an extra night." },
  "english-people": { de: "Neue Nachbarn sprechen nur Englisch. Stell dich vor, erklär ihnen den Weg zum Laden und lad sie zu einem Kaffee ein.", en: "New neighbours only speak English. Introduce yourself, tell them the way to the shop and invite them for a coffee." },
};

/** The chat's opening draft for a lesson or a checkpoint, in the explanation language. */
export function enConversationPrompt(lesson: unknown, checkpoint: unknown, language: "de" | "en"): string | undefined {
  if (typeof checkpoint === "string" && Object.hasOwn(EN_CHECKPOINTS, checkpoint)) {
    const task = EN_CHECKPOINTS[checkpoint]![language];
    return language === "de"
      ? `Spiele auf Englisch die andere Rolle in dieser Situation: ${task} Beginne mit deinem ersten Satz. Warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
      : `Play the other role in English in this situation: ${task} Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
  }
  if (typeof lesson !== "string" || !Object.hasOwn(EN_ROLE_PLAYS, lesson)) return undefined;
  const task = EN_ROLE_PLAYS[lesson]![language];
  return language === "de"
    ? `Lass uns dieses Rollenspiel auf Englisch üben. Übernimm die andere Rolle, sprich langsam und einfach, und warte nach jedem kurzen Beitrag auf meine Antwort. ${task}`
    : `Let's practise this role-play in English. Take the other role, speak slowly and simply, and wait for my reply after each short turn. ${task}`;
}
