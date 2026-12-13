import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";

export const ZURICH_PATHS: readonly LearningPath[] = [
  {
    id: "conversation",
    title: { de: "Ins Gespräch kommen", en: "Joining a conversation" },
    course: "gsw-zh",
    reasons: ["everyday", "family", "moving"],
    interests: ["everyday", "family", "food"],
    lessons: ["neighbours", "small-talk", "apero"],
  },
  {
    id: "work",
    title: { de: "Arbeit in Zürich", en: "Working in Zürich" },
    course: "gsw-zh",
    reasons: ["work"],
    interests: ["work"],
    lessons: ["at-work", "coffee-break", "team-meeting"],
  },
  {
    id: "care",
    title: { de: "Im Pflegealltag sprechen", en: "Communicating in care" },
    course: "gsw-zh",
    reasons: ["care"],
    lessons: ["handover", "first-day", "relative-phone"],
  },
  {
    /**
     * Health, from the patient's side: the call for an appointment, the
     * reception and the consultation, the pharmacy, the emergency desk.
     * Owner, 2026-12-13: "go really deep on everything healthcare related".
     * Its reasons are the conversation path's, and it is listed after it, so
     * it never displaces a recommendation a learner already had: it is CHOSEN
     * in the path picker. A care worker keeps the care path, which shares
     * the doctor's round and pain scenes from the staff side.
     */
    id: "health",
    title: { de: "Beim Arzt, in der Apotheke, im Spital", en: "At the doctor's, the pharmacy and hospital" },
    course: "gsw-zh",
    reasons: ["everyday", "moving", "family"],
    lessons: ["appointment", "doctor", "pharmacy", "emergency"],
  },
];

export const ZURICH_ROLE_PLAYS: Record<string, { de: string; en: string }> = {
  neighbours: {
    de: "Begrüsst euch als neue Nachbarn und fragt, seit wann ihr hier wohnt. Tauscht danach die Rollen.",
    en: "Greet each other as new neighbours and ask how long each of you has lived here. Then swap roles.",
  },
  "small-talk": {
    de: "Beginne ein kurzes Gespräch übers Wetter. Dein Gegenüber stellt eine Rückfrage. Tauscht danach die Rollen.",
    en: "Start a short conversation about the weather. Your partner asks a follow-up question. Then swap roles.",
  },
  apero: {
    de: "Lade jemanden zum Apéro ein. Dein Gegenüber fragt nach der Uhrzeit und sagt zu oder ab. Tauscht danach die Rollen.",
    en: "Invite someone to an apéro. Your partner asks what time and accepts or declines. Then swap roles.",
  },
  "at-work": {
    de: "Gib eine kurze Anweisung. Dein Gegenüber bittet dich, einen Schritt zu wiederholen. Tauscht danach die Rollen.",
    en: "Give a short instruction. Your partner asks you to repeat one step. Then swap roles.",
  },
  "coffee-break": {
    de: "Schlage eine Kaffeepause vor. Dein Gegenüber nennt eine andere Uhrzeit. Einigt euch und tauscht die Rollen.",
    en: "Suggest a coffee break. Your partner proposes another time. Agree on a time and swap roles.",
  },
  handover: {
    de: "Fasse eine fiktive Übergabe für die nächste Schicht zusammen. Dein Gegenüber fragt nach der Uhrzeit eines Besuchs. Tauscht danach die Rollen.",
    en: "Summarise a fictional handover for the next shift. Your partner asks what time a visitor is coming. Then swap roles.",
  },
  "first-day": {
    de: "Du bist neu im Team. Frag, wo du deine Sachen lassen kannst und wen du bei einer Frage ansprechen kannst. Tauscht danach die Rollen.",
    en: "You’re new on the team. Ask where to leave your things and who to ask for help. Then swap roles.",
  },
  "relative-phone": {
    de: "Jemand ruft an und fragt nach den Besuchszeiten. Vereinbart eine Uhrzeit. Verwendet für die Übung erfundene Namen.",
    en: "Someone calls to ask about visitor hours. Agree on a time. Use fictional names for the exercise.",
  },
  appointment: {
    de: "Ruf in einer Praxis an und bitte um einen Termin. Dein Gegenüber fragt, worum es geht und seit wann, und schlägt einen Tag vor. Tauscht danach die Rollen.",
    en: "Call a practice and ask for an appointment. Your partner asks what it is about and since when, and offers a day. Then swap roles.",
  },
  doctor: {
    de: "Du bist beim Arzt. Sag, was dir fehlt und seit wann. Dein Gegenüber fragt, ob du schon etwas genommen hast und ob du allergisch bist. Tauscht danach die Rollen.",
    en: "You're at the doctor's. Say what is wrong and since when. Your partner asks whether you've taken anything and whether you have allergies. Then swap roles.",
  },
  pharmacy: {
    de: "Du gibst in der Apotheke ein Rezept ab. Das Mittel ist nicht da. Vereinbart, wann du es abholen kannst. Tauscht danach die Rollen.",
    en: "You hand in a prescription at the pharmacy. The medicine isn't in stock. Agree when you can collect it. Then swap roles.",
  },
  emergency: {
    de: "Du bist am Empfang des Notfalls. Erkläre, was passiert ist, wo es weh tut und seit wann. Dein Gegenüber fragt nach der Versicherungskarte. Tauscht danach die Rollen.",
    en: "You're at the emergency desk. Explain what happened, where it hurts and since when. Your partner asks for your insurance card. Then swap roles.",
  },
  "team-meeting": {
    de: "Schlage im Team eine Aufgabe vor. Dein Gegenüber fragt nach der Frist. Einigt euch und tauscht die Rollen.",
    en: "Suggest a task at a team meeting. Your partner asks about the deadline. Agree on a deadline and swap roles.",
  },
};

export const ZURICH_LESSONS: Record<string, { focus: LessonFocus; de: string; en: string }> = {
  neighbours: { focus: "understand", de: "Erkenne, wo jemand wohnt.", en: "Work out where someone lives." },
  "small-talk": { focus: "respond", de: "Halte ein kurzes Gespräch mit einer Rückfrage in Gang.", en: "Keep a short conversation going with a follow-up question." },
  apero: { focus: "transfer", de: "Vereinbare eine Uhrzeit für einen Apéro.", en: "Agree on a time for an apéro." },
  "at-work": { focus: "understand", de: "Verstehe eine kurze Anweisung bei der Arbeit.", en: "Follow a short instruction at work." },
  "coffee-break": { focus: "respond", de: "Schlage eine Pause vor und antworte auf einen Gegenvorschlag.", en: "Suggest a break and answer a counterproposal." },
  handover: { focus: "understand", de: "Verstehe, was bei einer Übergabe weitergegeben wird.", en: "Follow what a colleague passes on at a handover." },
  "first-day": { focus: "respond", de: "Stelle am ersten Arbeitstag eine Rückfrage.", en: "Ask a follow-up question on your first day." },
  "relative-phone": { focus: "transfer", de: "Kläre am Telefon, wann jemand zu Besuch kommen kann.", en: "Clarify over the phone when someone can visit." },
  appointment: { focus: "understand", de: "Verstehe am Telefon, wann dein Termin ist und was die Praxis wissen will.", en: "Understand on the phone when your appointment is and what the practice needs to know." },
  doctor: { focus: "respond", de: "Sag beim Arzt, was dir fehlt und seit wann, und antworte auf seine Fragen.", en: "Tell the doctor what is wrong and since when, and answer their questions." },
  pharmacy: { focus: "understand", de: "Verstehe in der Apotheke, ob dein Mittel da ist und wann du es abholen kannst.", en: "Understand at the pharmacy whether your medicine is in stock and when to collect it." },
  emergency: { focus: "transfer", de: "Erkläre am Notfall, was passiert ist, wo es weh tut und seit wann.", en: "Explain at the emergency desk what happened, where it hurts and since when." },
  "team-meeting": { focus: "transfer", de: "Kläre im Team, was bis wann erledigt werden soll.", en: "Clarify what needs to be done by when at a team meeting." },
};

export const ZURICH_CHECKPOINTS: Record<string, { de: string; en: string }> = {
  care: {
    de: "Eine Kollegin sagt dir bei einer fiktiven Übergabe, dass sich die Besuchszeit geändert hat. Frag nach der neuen Uhrzeit und sag ihr, was du der anrufenden Person mitteilst.",
    en: "At a fictional handover, a colleague says the visiting time has changed. Ask for the new time and repeat what you’ll tell the caller.",
  },
  work: {
    de: "Eine Kollegin ändert kurz vor Feierabend zwei Aufgaben. Frag nach, welche zuerst kommt, und fasse die neue Reihenfolge zusammen.",
    en: "A colleague changes two tasks just before the end of the shift. Ask which comes first and repeat back the new order.",
  },
  health: {
    de: "Die Praxis ruft an und verschiebt deinen Termin. Sag, dass du seit gestern Fieber hast, frag nach dem neuen Tag und wiederhole, wann du kommst.",
    en: "The practice calls to move your appointment. Say you have had a fever since yesterday, ask for the new day and repeat back when you'll come.",
  },
  conversation: {
    de: "Eine Nachbarin lädt dich ein. Du kannst erst später kommen. Schlag eine andere Zeit vor und bestätige, worauf ihr euch geeinigt habt.",
    en: "A neighbour invites you over. You can only come later. Suggest another time and confirm what you agreed on.",
  },
};

export function zurichConversationPrompt(
  lesson: unknown, checkpoint: unknown, language: "de" | "en",
): string | undefined {
  if (typeof checkpoint === "string" && Object.hasOwn(ZURICH_CHECKPOINTS, checkpoint)) {
    const task = ZURICH_CHECKPOINTS[checkpoint]![language];
    return language === "de"
      ? `Spiele in Züridütsch die andere Rolle in dieser Situation: ${task} Beginne mit deinem ersten Satz. Warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
      : `Play the other role in Zürich German in this situation: ${task} Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
  }
  if (typeof lesson !== "string" || !Object.hasOwn(ZURICH_ROLE_PLAYS, lesson)) return undefined;
  const task = ZURICH_ROLE_PLAYS[lesson]![language];
  return language === "de"
    ? `Lass uns dieses Rollenspiel auf Züridütsch üben. Übernimm die andere Rolle und warte nach jedem kurzen Beitrag auf meine Antwort. ${task}`
    : `Let's practise this role-play in Zürich German. Take the other role and wait for my reply after each short turn. ${task}`;
}
