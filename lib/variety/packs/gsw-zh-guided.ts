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
    goals: ["start"],
    title: { de: "Arbeit in Zürich", en: "Working in Zürich" },
    course: "gsw-zh",
    reasons: ["work"],
    interests: ["work"],
    immediate: ["meeting"],
    lessons: ["at-work", "coffee-break", "team-meeting"],
  },
  {
    id: "care",
    title: { de: "Im Pflegealltag sprechen", en: "Communicating in care" },
    course: "gsw-zh",
    reasons: ["care"],
    /**
     * Every care situation, in the order of a shift (owner, 2026-12-13: a
     * pilot ward works through all of them in four weeks, about one every
     * two days). The path still opens on the first one the learner's focus
     * calls for (`orderLessons`), not blindly on the first in this list.
     */
    lessons: [
      "handover",
      "morning-care",
      "washing-dressing",
      "meals",
      "medication-round",
      "pain",
      "pain-detail",
      "doctor-rounds",
      "visitors",
      "relative-phone",
      "first-day",
      "evening-unrest",
      "at-the-door",
      "night-check",
    ],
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
  {
    /**
     * Appointments and calls (L06): asking for one, being put on a waiting
     * list, moving one, the insurer on the phone. Every scene is one that
     * exists in the situation packs; the path only orders them. Listed after
     * the paths above with reasons they already serve, so it never displaces
     * a recommendation: it is chosen, or it is what a learner gets for the
     * two weeks after saying an appointment or a call is coming up.
     */
    id: "appointments",
    title: { de: "Termine und Telefonate", en: "Appointments and phone calls" },
    course: "gsw-zh",
    reasons: ["everyday", "moving"],
    immediate: ["appointment", "call"],
    lessons: ["appointment", "new-doctor", "health-insurance"],
  },
  {
    /**
     * School and kindergarten, from the parent's side (L06), from the scenes
     * `gsw-zh-school.ts` and the everyday pack already have. Its reason is
     * the conversation path's, and it comes after it, so it is chosen rather
     * than displacing that one, or taken for two weeks when something at
     * school is coming up.
     */
    id: "school",
    title: { de: "Schule und Kindergarten", en: "School and kindergarten" },
    course: "gsw-zh",
    reasons: ["family"],
    immediate: ["school"],
    lessons: ["school-parents", "kindergarten-pickup", "sick-call", "parents-evening", "playground"],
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
    de: "Eine neue Bewohnerin kommt an. Begrüsse sie, zeig ihr das Zimmer und frag, was sie braucht. Dein Gegenüber fragt, ob das jetzt ihr Zimmer ist. Tauscht danach die Rollen.",
    en: "A new resident arrives. Welcome her, show her the room and ask what she needs. Your partner asks whether this is her room now. Then swap roles.",
  },
  "morning-care": {
    de: "Weck eine Bewohnerin am Morgen und frag, ob sie duschen oder sich nur waschen möchte. Dein Gegenüber möchte noch liegen bleiben. Tauscht danach die Rollen.",
    en: "Wake a resident in the morning and ask whether she wants a shower or just a wash. Your partner wants to stay in bed a little longer. Then swap roles.",
  },
  "washing-dressing": {
    de: "Frag, ob du beim Waschen helfen darfst, und sag, was du als Nächstes machst. Dein Gegenüber sagt, was es noch selbst kann. Tauscht danach die Rollen.",
    en: "Ask whether you may help with washing and say what you will do next. Your partner says what they can still do themselves. Then swap roles.",
  },
  meals: {
    de: "Sag, was es heute zu essen gibt. Dein Gegenüber hat keinen Hunger; frag, ob es wenigstens ein paar Löffel möchte. Tauscht danach die Rollen.",
    en: "Say what is for lunch today. Your partner is not hungry; ask whether they would like at least a few spoonfuls. Then swap roles.",
  },
  "medication-round": {
    de: "Bring die Tabletten. Dein Gegenüber fragt, wofür eine davon ist, und mag keine mehr nehmen. Bleib freundlich und erkläre. Tauscht danach die Rollen.",
    en: "Bring the tablets. Your partner asks what one of them is for and does not want any more. Stay friendly and explain. Then swap roles.",
  },
  pain: {
    de: "Frag, wo es weh tut. Dein Gegenüber beschreibt den Schmerz. Sag, was du jetzt machst. Tauscht danach die Rollen.",
    en: "Ask where it hurts. Your partner describes the pain. Say what you will do now. Then swap roles.",
  },
  "pain-detail": {
    de: "Lass dir zeigen, wo es weh tut, und frag, seit wann und wie stark. Fasse zusammen, was du der Ärztin weitergibst. Tauscht danach die Rollen.",
    en: "Have your partner show you where it hurts and ask since when and how badly. Sum up what you will pass on to the doctor. Then swap roles.",
  },
  "doctor-rounds": {
    de: "Bei der Visite fragt die Ärztin, wie die Nacht war. Berichte kurz über eine erfundene Bewohnerin. Dein Gegenüber fragt nach Schmerzen. Tauscht danach die Rollen.",
    en: "On the round the doctor asks how the night was. Report briefly on a made-up resident. Your partner asks about pain. Then swap roles.",
  },
  visitors: {
    de: "Jemand kommt zu Besuch. Begrüsse die Person, frag, zu wem sie möchte, und zeig ihr den Weg. Tauscht danach die Rollen.",
    en: "Someone comes to visit. Greet them, ask who they have come to see and show them the way. Then swap roles.",
  },
  "evening-unrest": {
    de: "Am Abend sagt eine Bewohnerin: «Ich will nach Hause.» Beruhige sie, ohne zu widersprechen, und schlag etwas vor. Tauscht danach die Rollen.",
    en: "In the evening a resident says: «I want to go home.» Calm her without contradicting her, and suggest something. Then swap roles.",
  },
  "at-the-door": {
    de: "Eine Bewohnerin steht an der Tür und will hinaus. Frag, wohin sie möchte, und begleite sie zurück. Tauscht danach die Rollen.",
    en: "A resident stands at the door and wants to go out. Ask where she wants to go and walk her back. Then swap roles.",
  },
  "night-check": {
    de: "Du machst die Nachtrunde. Jemand wacht auf und fragt, wie spät es ist. Antworte ruhig und frag, ob er etwas braucht. Tauscht danach die Rollen.",
    en: "You are on the night round. Someone wakes up and asks what time it is. Answer calmly and ask whether they need anything. Then swap roles.",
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
  "new-doctor": {
    de: "Ruf in einer Praxis an und frag, ob sie neue Patienten nimmt. Dein Gegenüber sagt, die Praxis sei voll, und nennt eine andere. Ruf dort an und vereinbart einen Termin. Tauscht danach die Rollen.",
    en: "Call a practice and ask whether they take new patients. Your partner says the practice is full and names another one. Call that one and agree on an appointment. Then swap roles.",
  },
  "health-insurance": {
    de: "Ruf bei einer Krankenkasse an. Dein Gegenüber fragt, seit wann du hier wohnst, und erklärt die Franchise. Frag nach dem Unterschied und bitte um eine Offerte. Tauscht danach die Rollen.",
    en: "Call a health insurer. Your partner asks how long you have lived here and explains the deductible. Ask what the difference is and ask for an offer. Then swap roles.",
  },
  "school-parents": {
    de: "Du holst dein Kind im Kindergarten ab. Dein Gegenüber sagt, was heute war und was morgen mitkommen muss. Frag, wann der Ausflug ist. Tauscht danach die Rollen.",
    en: "You pick your child up from kindergarten. Your partner says how the day went and what to bring tomorrow. Ask when the outing is. Then swap roles.",
  },
  "kindergarten-pickup": {
    de: "Frag beim Abholen, wie der Tag war. Dein Gegenüber erzählt und sagt, dass morgen Waldtag ist. Frag, was dein Kind mitbringen muss und wann sie zurück sind. Tauscht danach die Rollen.",
    en: "At pick-up, ask how the day went. Your partner tells you and says tomorrow is a day in the woods. Ask what your child needs to bring and when they will be back. Then swap roles.",
  },
  "sick-call": {
    de: "Ruf früh in der Schule an und melde dein Kind krank. Dein Gegenüber fragt, wie lange es zu Hause bleibt, und erwähnt eine Prüfung am Freitag. Frag, ob man sie nachholen kann. Tauscht danach die Rollen.",
    en: "Call the school early and report your child sick. Your partner asks how long they will stay at home and mentions a test on Friday. Ask whether it can be taken later. Then swap roles.",
  },
  "parents-evening": {
    de: "Am Elternabend erzählt die Lehrerin von Hausaufgaben und vom Klassenlager. Frag, was das Lager kostet und wie du sie am besten erreichst. Tauscht danach die Rollen.",
    en: "At the parents' evening the teacher talks about homework and the class camp. Ask what the camp costs and how best to reach her. Then swap roles.",
  },
  playground: {
    de: "Auf dem Spielplatz fragt dich jemand, ob du neu in der Gemeinde bist, und lädt euch für Mittwochnachmittag ein. Sag zu und frag, was du mitbringen darfst. Tauscht danach die Rollen.",
    en: "At the playground someone asks whether you are new here and invites you over for Wednesday afternoon. Accept and ask what you may bring. Then swap roles.",
  },
  "team-meeting": {
    de: "Schlage im Team eine Aufgabe vor. Dein Gegenüber fragt nach der Frist. Einigt euch und tauscht die Rollen.",
    en: "Suggest a task at a team meeting. Your partner asks about the deadline. Agree on a deadline and swap roles.",
  },
};

/**
 * `after`: the lesson this one builds on, and `why`, one line a learner can
 * read on the path (L03). Authored from the two lessons' own aims above, no
 * further claim: a prerequisite orders the path and never locks a lesson
 * («Skip, I know this» marks it done).
 */
export const ZURICH_LESSONS: Record<string, { focus: LessonFocus; de: string; en: string; after?: string; why?: { de: string; en: string } }> = {
  neighbours: { focus: "understand", de: "Erkenne, wo jemand wohnt.", en: "Work out where someone lives." },
  "small-talk": { focus: "respond", de: "Halte ein kurzes Gespräch mit einer Rückfrage in Gang.", en: "Keep a short conversation going with a follow-up question.", after: "neighbours", why: { de: "Erst verstehst du, wo jemand wohnt; dann hältst du das Gespräch mit einer Rückfrage selbst in Gang.", en: "First you understand where someone lives; then you keep the conversation going yourself with a follow-up question." } },
  apero: { focus: "transfer", de: "Vereinbare eine Uhrzeit für einen Apéro.", en: "Agree on a time for an apéro.", after: "small-talk", why: { de: "Eine Einladung zum Apéro kommt in einem Gespräch, das schon läuft: Darum zuerst das kurze Gespräch.", en: "An invitation to an apéro comes up in a conversation that is already going: so the short conversation comes first." } },
  "at-work": { focus: "understand", de: "Verstehe eine kurze Anweisung bei der Arbeit.", en: "Follow a short instruction at work." },
  "coffee-break": { focus: "respond", de: "Schlage eine Pause vor und antworte auf einen Gegenvorschlag.", en: "Suggest a break and answer a counterproposal.", after: "at-work", why: { de: "Erst verstehst du eine kurze Anweisung; dann antwortest du selbst auf einen Gegenvorschlag.", en: "First you follow a short instruction; then you answer a counterproposal yourself." } },
  handover: { focus: "understand", de: "Verstehe, was bei einer Übergabe weitergegeben wird.", en: "Follow what a colleague passes on at a handover." },
  "first-day": { focus: "respond", de: "Begrüsse eine neue Bewohnerin und antworte auf ihre ersten Fragen.", en: "Welcome a new resident and answer her first questions." },
  "morning-care": { focus: "understand", de: "Verstehe am Morgen, was jemand möchte: aufstehen, duschen oder liegen bleiben.", en: "Understand in the morning what someone wants: to get up, shower or stay in bed." },
  "washing-dressing": { focus: "respond", de: "Frag beim Waschen und Anziehen, bevor du etwas machst, und sag, was als Nächstes kommt.", en: "Ask before you help with washing and dressing, and say what comes next." },
  meals: { focus: "understand", de: "Verstehe, ob jemand Hunger hat, was er mag und was nicht.", en: "Understand whether someone is hungry, and what they like and do not." },
  "medication-round": { focus: "respond", de: "Antworte freundlich, wenn jemand bei den Tabletten nachfragt oder nicht mag.", en: "Answer kindly when someone asks about their tablets or does not want them." },
  pain: { focus: "understand", de: "Verstehe, wo und wie es jemandem weh tut.", en: "Understand where and how someone is in pain." },
  "pain-detail": { focus: "transfer", de: "Frag Ort, Beginn und Stärke des Schmerzes ab und gib es weiter.", en: "Ask where, since when and how badly it hurts, and pass it on.", after: "pain", why: { de: "Erst verstehst du, wo und wie es weh tut; dann fragst du selbst nach und gibst es weiter.", en: "First you understand where and how it hurts; then you ask yourself and pass it on." } },
  "doctor-rounds": { focus: "transfer", de: "Berichte bei der Visite kurz, wie es jemandem geht.", en: "Report briefly on the doctor's round how someone is.", after: "pain-detail", why: { de: "Was du über Schmerzen abfragst und weitergibst, berichtest du bei der Visite.", en: "What you ask about pain and pass on is what you report on the doctor's round." } },
  visitors: { focus: "respond", de: "Empfange Besuch und zeig den Weg.", en: "Welcome visitors and show them the way." },
  "evening-unrest": { focus: "understand", de: "Verstehe, was hinter «Ich will nach Hause» steckt, wenn es abends unruhig wird.", en: "Understand what lies behind «I want to go home» when evenings get restless." },
  "at-the-door": { focus: "respond", de: "Antworte ruhig, wenn jemand an der Tür hinaus will.", en: "Answer calmly when someone at the door wants to go out." },
  "night-check": { focus: "understand", de: "Verstehe in der Nacht, was jemand braucht.", en: "Understand at night what someone needs." },
  "relative-phone": { focus: "transfer", de: "Kläre am Telefon, wann jemand zu Besuch kommen kann.", en: "Clarify over the phone when someone can visit." },
  appointment: { focus: "understand", de: "Verstehe am Telefon, wann dein Termin ist und was die Praxis wissen will.", en: "Understand on the phone when your appointment is and what the practice needs to know." },
  doctor: { focus: "respond", de: "Sag beim Arzt, was dir fehlt und seit wann, und antworte auf seine Fragen.", en: "Tell the doctor what is wrong and since when, and answer their questions.", after: "appointment", why: { de: "Erst verstehst du am Telefon, wann dein Termin ist; dann sagst du beim Arzt selbst, was dir fehlt.", en: "First you understand on the phone when your appointment is; then you tell the doctor yourself what is wrong." } },
  pharmacy: { focus: "understand", de: "Verstehe in der Apotheke, ob dein Mittel da ist und wann du es abholen kannst.", en: "Understand at the pharmacy whether your medicine is in stock and when to collect it." },
  emergency: { focus: "transfer", de: "Erkläre am Notfall, was passiert ist, wo es weh tut und seit wann.", en: "Explain at the emergency desk what happened, where it hurts and since when.", after: "doctor", why: { de: "Beim Arzt sagst du, was dir fehlt und seit wann; am Notfall sagst du dasselbe, ohne Termin.", en: "At the doctor's you say what is wrong and since when; at the emergency desk you say the same, without an appointment." } },
  "new-doctor": { focus: "respond", de: "Frag am Telefon nach einem Termin, auch wenn die erste Praxis voll ist.", en: "Ask for an appointment on the phone, even when the first practice is full.", after: "appointment", why: { de: "Erst verstehst du am Telefon, wann dein Termin ist und was die Praxis wissen will; dann fragst du selbst nach einem Termin, auch wenn die erste Praxis voll ist.", en: "First you understand on the phone when your appointment is and what the practice needs to know; then you ask for an appointment yourself, even when the first practice is full." } },
  "health-insurance": { focus: "understand", de: "Verstehe am Telefon, was die Krankenkasse zu Franchise und Prämie sagt.", en: "Understand what the health insurer says about the deductible and the premium on the phone." },
  "school-parents": { focus: "understand", de: "Verstehe, was dir der Kindergarten beim Abholen mitteilt.", en: "Understand what the kindergarten tells you at pick-up." },
  "kindergarten-pickup": { focus: "respond", de: "Frag beim Abholen nach dem Tag und was morgen mitkommen muss.", en: "Ask at pick-up how the day went and what to bring tomorrow.", after: "school-parents", why: { de: "Erst verstehst du, was dir der Kindergarten beim Abholen mitteilt; dann fragst du selbst nach dem Tag und was morgen mitkommen muss.", en: "First you understand what the kindergarten tells you at pick-up; then you ask yourself how the day went and what to bring tomorrow." } },
  "sick-call": { focus: "respond", de: "Melde dein Kind am Telefon krank und kläre, was es verpasst.", en: "Report your child sick on the phone and clarify what they will miss." },
  "parents-evening": { focus: "understand", de: "Verstehe am Elternabend, was zu Hausaufgaben, Lager und Kontakt gesagt wird.", en: "Understand what is said at the parents' evening about homework, camp and how to get in touch." },
  playground: { focus: "transfer", de: "Nimm auf dem Spielplatz eine Einladung an und kläre, wann und was du mitbringst.", en: "Accept an invitation at the playground and clarify when and what to bring.", after: "kindergarten-pickup", why: { de: "Beim Abholen fragst du, was morgen mitkommen muss; auf dem Spielplatz klärst du selbst, wann du kommst und was du mitbringst.", en: "At pick-up you ask what to bring tomorrow; at the playground you clarify yourself when you come and what you bring." } },
  "team-meeting": { focus: "transfer", de: "Kläre im Team, was bis wann erledigt werden soll.", en: "Clarify what needs to be done by when at a team meeting.", after: "coffee-break", why: { de: "Bei der Pause einigst du dich auf eine Uhrzeit; im Team einigst du dich auf eine Frist.", en: "At the break you agree on a time; at the team meeting you agree on a deadline." } },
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
  appointments: {
    de: "Die Praxis ruft an und verschiebt deinen Termin. Frag nach, wann genau, bitte darum, es zu wiederholen, und bestätige den neuen Tag.",
    en: "The practice calls to move your appointment. Ask exactly when, ask them to repeat it, and confirm the new day.",
  },
  school: {
    de: "Die Lehrerin ruft an: Der Ausflug ist verschoben. Frag nach dem neuen Tag und was dein Kind mitbringen muss, und wiederhole es.",
    en: "The teacher calls: the outing has been moved. Ask for the new day and what your child needs to bring, and repeat it back.",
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
