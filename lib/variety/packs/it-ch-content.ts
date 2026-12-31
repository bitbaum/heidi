import type { PackContent } from "../content.ts";
import type { Guided } from "../guided.ts";
import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";
import { SWISS_ITALIAN } from "./it-ch.ts";
import { SWISS_ITALIAN_AUTHORED } from "./authored/it-ch/index.ts";
import { IT_CH_FIELDS } from "./zero-interest-fields.ts";
import { IT_CH_DEBATES } from "./it-ch-debates.ts";
import { IT_CH_GUIDED_FR } from "./it-ch-guided.fr.ts";
import { IT_CH_GUIDED_RU } from "./it-ch-guided.ru.ts";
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
 * Every text is in German and English (the chat prompt's two explanation
 * languages) and in Italian, for a reader of the site in Italian
 * (2026-12-16: they read English between Italian buttons). French and Russian,
 * which the course has meanings in, stand in `it-ch-guided.fr.ts` and
 * `it-ch-guided.ru.ts`, keyed by the English; `course/read-in.test.ts` fails
 * for a text missing there. No text guesses the reader's gender.
 *
 * Every lesson is a scene this course has lines for: a test holds it, and a
 * lesson whose scene is missing would be left out rather than pointed at
 * nothing. A goal names a task, never a fact about Ticino.
 */
const COURSE = "it-ch";

export const IT_CH_PATHS: readonly LearningPath[] = [
  {
    id: "arrivare",
    title: { de: "Ankommen im Tessin", en: "Arriving in Ticino", it: "Arrivare in Ticino" },
    course: COURSE,
    reasons: ["everyday", "moving"],
    interests: ["everyday", "food"],
    lessons: ["bakery", "shopping", "tram", "post-office"],
  },
  {
    id: "lavoro",
    // A start (a job, a move) a few weeks ahead leans the rounds here (`profile/goal.ts`), as in Swiss French.
    goals: ["start"],
    title: { de: "Arbeit im Tessin", en: "Working in Ticino", it: "Lavorare in Ticino" },
    course: COURSE,
    reasons: ["work"],
    interests: ["work"],
    immediate: ["meeting"],
    lessons: ["at-work", "coffee-break", "office-phone", "team-meeting"],
  },
  {
    id: "salute",
    title: { de: "Gesundheit: Arzt, Apotheke, Krankenkasse", en: "Health: doctor, pharmacy, health insurer", it: "Salute: medico, farmacia, cassa malati" },
    course: COURSE,
    reasons: ["everyday", "family", "moving"],
    immediate: ["appointment", "call"],
    lessons: ["appointment", "doctor", "pharmacy", "health-insurance"],
  },
  {
    id: "comune-casa",
    goals: ["start"],
    title: { de: "Gemeinde und Wohnen", en: "The Comune and home", it: "Il Comune e la casa" },
    course: COURSE,
    reasons: ["moving", "family"],
    interests: ["family"],
    immediate: ["school"],
    lessons: ["municipality", "apartment-viewing", "neighbours", "school-parents", "sick-call"],
  },
];

type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

export const IT_CH_LESSONS: Readonly<Record<string, Lesson>> = {
  bakery: { focus: "respond", de: "Bestelle in der Bäckerei, was du möchtest, und antworte auf die Rückfragen.", en: "Order what you want at the bakery and answer the follow-up questions.", it: "Ordina in panetteria quello che vuoi e rispondi alle domande che seguono." },
  shopping: {
    focus: "understand",
    de: "Verstehe an der Kasse, was du gefragt wirst und wie viel es kostet, und erkenne eine «azione».",
    en: "Understand what you are asked at the till and how much it costs, and spot an «azione».", it: "Capisci che cosa ti chiedono alla cassa e quanto costa, e riconosci un’«azione».",
    after: "bakery",
    why: { de: "In der Bäckerei sagst du, was du möchtest; im Supermarkt kommen mehr Fragen, schneller.", en: "At the bakery you say what you want; at the supermarket more questions come, faster.", it: "In panetteria dici che cosa vuoi; al supermercato le domande sono di più e più veloci." },
  },
  "post-office": {
    focus: "respond",
    de: "Schick auf der Post ein Paket ins Ausland und hol eines ab.",
    en: "Send a parcel abroad at the post office and collect one.", it: "Spedisci un pacco all’estero alla posta e ritirane uno.",
    after: "shopping",
    why: { de: "An der Kasse verstehst du die festen Fragen; auf der Post beantwortest du sie selbst.", en: "At the till you follow the fixed questions; at the post office you answer them yourself.", it: "Alla cassa segui le domande fisse; alla posta rispondi tu." },
  },
  tram: { focus: "understand", de: "Kauf ein Billett und verstehe Gleis, Umsteigen und Durchsagen.", en: "Buy a ticket and follow the platform, the change and the announcements.", it: "Compra un biglietto e segui il binario, il cambio e gli annunci." },
  "at-work": { focus: "understand", de: "Verstehe am ersten Arbeitstag, was man dir zeigt und erklärt.", en: "Follow what you are shown and told on your first day at work.", it: "Segui quello che ti mostrano e ti spiegano il primo giorno di lavoro." },
  "coffee-break": {
    focus: "respond",
    de: "Erzähl in der Kaffeepause kurz vom Wochenende und stell eine Gegenfrage.",
    en: "Say a little about your weekend at the coffee break and ask something back.", it: "In pausa caffè racconta qualcosa del tuo fine settimana e fai una domanda a tua volta.",
    after: "at-work",
    why: { de: "Erst verstehst du, was man dir am ersten Tag erklärt; dann redest du in der Pause selbst mit.", en: "First you follow what you are told on day one; then you join in at the break yourself.", it: "Prima segui quello che ti dicono il primo giorno; poi in pausa partecipi anche tu." },
  },
  "office-phone": {
    focus: "respond",
    de: "Nimm im Büro einen Anruf entgegen, notiere eine Nachricht und lass dir einen Namen buchstabieren.",
    en: "Take a call at the office, note a message and have a name spelled out.", it: "Rispondi a una telefonata in ufficio, annota un messaggio e fatti dettare un nome lettera per lettera.",
    after: "at-work",
    why: { de: "Am ersten Tag verstehst du, was man dir zeigt; am Telefon siehst du niemanden und fragst selbst nach.", en: "On day one you follow what you are shown; on the phone you see nobody and ask yourself.", it: "Il primo giorno segui quello che ti mostrano; al telefono non vedi nessuno e chiedi tu." },
  },
  "team-meeting": {
    focus: "transfer",
    de: "Übernimm in der Sitzung eine Aufgabe, nenne eine Frist und frag nach, wenn etwas unklar ist.",
    en: "Take on a task at the meeting, give a deadline and ask when something is unclear.", it: "In riunione prendi un compito, indica una scadenza e chiedi quando qualcosa non è chiaro.",
    after: "coffee-break",
    why: { de: "In der Pause einigst du dich auf eine Uhrzeit; in der Sitzung einigst du dich auf eine Frist.", en: "At the break you agree on a time; at the meeting you agree on a deadline.", it: "In pausa vi accordate su un orario; in riunione vi accordate su una scadenza." },
  },
  appointment: { focus: "understand", de: "Verstehe am Telefon, wann dein Termin ist und was die Praxis wissen will.", en: "Understand on the phone when your appointment is and what the practice needs to know.", it: "Capisci al telefono quando è il tuo appuntamento e che cosa vuole sapere lo studio." },
  doctor: {
    focus: "respond",
    de: "Sag beim Arzt, was dir fehlt und seit wann, und antworte auf seine Fragen.",
    en: "Tell the doctor what is wrong and since when, and answer their questions.", it: "Di’ al medico che cosa non va e da quando, e rispondi alle sue domande.",
    after: "appointment",
    why: { de: "Erst verstehst du am Telefon, wann dein Termin ist; dann sagst du beim Arzt selbst, was dir fehlt.", en: "First you understand on the phone when your appointment is; then you tell the doctor yourself what is wrong.", it: "Prima capisci al telefono quando è il tuo appuntamento; poi dici tu al medico che cosa non va." },
  },
  pharmacy: { focus: "understand", de: "Verstehe in der Apotheke, wie du ein Mittel nimmst und ob es da ist.", en: "Understand at the pharmacy how to take a medicine and whether it is in stock.", it: "Capisci in farmacia come prendere un medicamento e se è disponibile." },
  "health-insurance": {
    focus: "transfer",
    de: "Kläre am Telefon mit der Krankenkasse Grundversicherung und Franchise und frag nach einem Wort, das du nicht kennst.",
    en: "Sort out basic insurance and the deductible with the health insurer on the phone, and ask about a word you do not know.", it: "Chiarisci al telefono con la cassa malati l’assicurazione di base e la franchigia, e chiedi di una parola che non conosci.",
    after: "appointment",
    why: { de: "Beim Termin am Telefon verstehst du, was die Praxis will; bei der Krankenkasse fragst du selbst nach.", en: "When booking by phone you understand what the practice wants; with the insurer you ask yourself.", it: "Quando prendi un appuntamento al telefono capisci che cosa vuole lo studio; con la cassa malati chiedi tu." },
  },
  municipality: { focus: "understand", de: "Verstehe bei der Anmeldung in der Gemeinde, welche Unterlagen und Angaben verlangt werden.", en: "Understand which documents and details you are asked for when registering at the Comune.", it: "Capisci quali documenti e dati ti chiedono quando ti annunci al Comune." },
  "apartment-viewing": {
    focus: "respond",
    de: "Frag bei der Besichtigung nach Miete, Nebenkosten und Einzugsdatum.",
    en: "Ask about the rent, the service charges and the moving-in date at a viewing.", it: "Durante una visita chiedi dell’affitto, delle spese accessorie e della data di entrata.",
  },
  neighbours: {
    focus: "respond",
    de: "Stell dich den Nachbarn vor und frag, wie Waschküche und Abfall geregelt sind.",
    en: "Introduce yourself to the neighbours and ask how the laundry room and the rubbish work.", it: "Presentati ai vicini e chiedi come funzionano la lavanderia e la spazzatura.",
    after: "apartment-viewing",
    why: { de: "Bei der Besichtigung fragst du nach der Wohnung; im Haus fragst du die Nachbarn, wie es läuft.", en: "At the viewing you ask about the flat; in the building you ask the neighbours how things work.", it: "Alla visita chiedi dell’appartamento; nel palazzo chiedi ai vicini come funzionano le cose." },
  },
  "school-parents": { focus: "understand", de: "Verstehe, was dir die Lehrerin über dein Kind, die Noten und die Mappe sagt.", en: "Understand what the teacher tells you about your child, the marks and the folder.", it: "Capisci che cosa ti dice la docente sul tuo bambino, sulle note e sulla cartella." },
  "sick-call": {
    focus: "transfer",
    de: "Melde dein Kind am Telefon krank und kläre, was es verpasst.",
    en: "Report your child sick on the phone and clarify what they will miss.", it: "Annuncia al telefono che tuo figlio o tua figlia non sta bene e chiarisci che cosa perderà a scuola.",
    after: "school-parents",
    why: { de: "Erst verstehst du, was dir die Lehrerin sagt; dann rufst du selbst in der Schule an.", en: "First you understand what the teacher tells you; then you call the school yourself.", it: "Prima capisci che cosa ti dice la docente; poi chiami tu la scuola." },
  },
};

export const IT_CH_ROLE_PLAYS: Readonly<Record<string, Texts>> = {
  bakery: { de: "Du bist in einer Bäckerei in Lugano und kaufst Brot und etwas für unterwegs. Dein Gegenüber verkauft. Tauscht danach die Rollen.", en: "You are in a bakery in Lugano buying bread and something to take away. Your partner serves you. Then swap roles.", it: "Sei in una panetteria a Lugano e compri del pane e qualcosa da portar via. L’altra persona ti serve. Poi scambiatevi i ruoli." },
  shopping: { de: "An der Kasse fragt dein Gegenüber nach der Kundenkarte und einem Sack und nennt den Betrag. Frag einmal nach dem Preis nach. Tauscht danach die Rollen.", en: "At the till your partner asks about the customer card and a bag and says the total. Ask once to hear the price again. Then swap roles.", it: "Alla cassa l’altra persona chiede della carta cliente e di un sacchetto e dice il totale. Chiedi una volta di ripetere il prezzo. Poi scambiatevi i ruoli." },
  tram: { de: "Kauf am Schalter ein Billett hin und zurück und frag, ob du umsteigen musst. Tauscht danach die Rollen.", en: "Buy a return ticket at the counter and ask whether you have to change. Then swap roles.", it: "Compra allo sportello un biglietto di andata e ritorno e chiedi se devi cambiare. Poi scambiatevi i ruoli." },
  "at-work": { de: "Dein Gegenüber begrüsst dich am ersten Arbeitstag und zeigt dir den Arbeitsplatz. Frag einmal nach, wenn du etwas nicht verstehst. Tauscht danach die Rollen.", en: "Your partner welcomes you on your first day and shows you your workplace. Ask once when you do not understand something. Then swap roles.", it: "L’altra persona ti accoglie il primo giorno e ti mostra il posto di lavoro. Chiedi una volta quando non capisci qualcosa. Poi scambiatevi i ruoli." },
  "coffee-break": { de: "Schlag eine Kaffeepause vor. Dein Gegenüber fragt nach dem Wochenende. Antworte und frag zurück. Tauscht danach die Rollen.", en: "Suggest a coffee break. Your partner asks about your weekend. Answer and ask back. Then swap roles.", it: "Proponi una pausa caffè. L’altra persona ti chiede del fine settimana. Rispondi e chiedi a tua volta. Poi scambiatevi i ruoli." },
  "post-office": { de: "Schick ein Paket nach Portugal. Dein Gegenüber fragt, was drin ist, und nach der Postleitzahl. Tauscht danach die Rollen.", en: "Send a parcel to Portugal. Your partner asks what is in it and for the postcode. Then swap roles.", it: "Spedisci un pacco in Portogallo. L’altra persona chiede che cosa c’è dentro e il codice postale. Poi scambiatevi i ruoli." },
  "office-phone": { de: "Jemand ruft an und möchte eine Kollegin sprechen, die in einer Sitzung ist. Nimm eine Nachricht auf und lass dir den Namen buchstabieren. Tauscht danach die Rollen.", en: "Someone calls for a colleague who is in a meeting. Take a message and have the name spelled. Then swap roles.", it: "Qualcuno chiama per una collega che è in riunione. Prendi un messaggio e fatti dettare il nome lettera per lettera. Poi scambiatevi i ruoli." },
  "team-meeting": { de: "In der Sitzung fragt dein Gegenüber, wer eine Aufgabe übernimmt und bis wann. Übernimm sie und nenne eine Frist. Tauscht danach die Rollen.", en: "At the meeting your partner asks who will take on a task and by when. Take it and give a deadline. Then swap roles.", it: "In riunione l’altra persona chiede chi prende un compito e per quando. Prendilo tu e indica una scadenza. Poi scambiatevi i ruoli." },
  appointment: { de: "Ruf in einer Praxis an und frag nach einem Termin. Dein Gegenüber fragt, worum es geht, und schlägt einen Tag vor. Tauscht danach die Rollen.", en: "Call a practice and ask for an appointment. Your partner asks what it is about and offers a day. Then swap roles.", it: "Chiama uno studio medico e chiedi un appuntamento. L’altra persona chiede di che cosa si tratta e propone un giorno. Poi scambiatevi i ruoli." },
  doctor: { de: "Sag deinem Gegenüber als Ärztin oder Arzt, was dir fehlt und seit wann. Es fragt nach Allergien und erklärt das Medikament. Tauscht danach die Rollen.", en: "Tell your partner, as the doctor, what is wrong and since when. They ask about allergies and explain the medicine. Then swap roles.", it: "Di’ all’altra persona, che fa il medico, che cosa non va e da quando. Ti chiede delle allergie e ti spiega il medicamento. Poi scambiatevi i ruoli." },
  pharmacy: { de: "Erklär in der Apotheke deine Beschwerden. Dein Gegenüber empfiehlt etwas und sagt, wie du es nimmst. Frag einmal nach. Tauscht danach die Rollen.", en: "Explain your symptoms at the pharmacy. Your partner recommends something and says how to take it. Ask once to hear it again. Then swap roles.", it: "Spiega in farmacia i tuoi disturbi. L’altra persona ti consiglia qualcosa e ti dice come prenderlo. Chiedi una volta di ripetere. Poi scambiatevi i ruoli." },
  "health-insurance": { de: "Ruf eine Krankenkasse an, weil du neu in der Schweiz bist. Dein Gegenüber fragt nach Grundversicherung und Franchise. Frag, was «franchigia» heisst. Tauscht danach die Rollen.", en: "Call a health insurer because you are new in Switzerland. Your partner asks about basic insurance and the deductible. Ask what «franchigia» means. Then swap roles.", it: "Chiama una cassa malati perché hai appena traslocato in Svizzera. L’altra persona chiede dell’assicurazione di base e della franchigia. Chiedi che cosa vuol dire «franchigia». Poi scambiatevi i ruoli." },
  municipality: { de: "Melde dich bei der Gemeinde an. Dein Gegenüber fragt nach Pass, Adresse und Familie. Tauscht danach die Rollen.", en: "Register at the Comune. Your partner asks for your passport, address and family. Then swap roles.", it: "Annunciati al Comune. L’altra persona chiede il passaporto, l’indirizzo e la famiglia. Poi scambiatevi i ruoli." },
  "apartment-viewing": { de: "Du besichtigst eine Wohnung. Frag nach Miete, Nebenkosten und ab wann sie frei ist. Tauscht danach die Rollen.", en: "You are viewing an apartment. Ask about the rent, the service charges and when it is free. Then swap roles.", it: "Visiti un appartamento. Chiedi dell’affitto, delle spese accessorie e da quando è libero. Poi scambiatevi i ruoli." },
  neighbours: { de: "Stell dich als neue Nachbarin oder neuer Nachbar vor und frag nach der Waschküche. Tauscht danach die Rollen.", en: "Introduce yourself as the new neighbour and ask about the laundry room. Then swap roles.", it: "Presentati ai vicini, appena arrivati nel palazzo, e chiedi della lavanderia. Poi scambiatevi i ruoli." },
  "school-parents": { de: "Du sprichst mit der Lehrerin deines Kindes. Frag, wie es dem Kind in der Klasse geht und was es für den Ausflug braucht. Tauscht danach die Rollen.", en: "You are talking to your child's teacher. Ask how your child is getting on in class and what they need for the outing. Then swap roles.", it: "Parli con la docente di tuo figlio o di tua figlia. Chiedi come va in classe e che cosa serve per la gita. Poi scambiatevi i ruoli." },
  "sick-call": { de: "Ruf in der Schule an und melde dein Kind krank. Dein Gegenüber fragt, seit wann, und sagt, was es verpasst. Tauscht danach die Rollen.", en: "Call the school and report your child sick. Your partner asks since when and says what they will miss. Then swap roles.", it: "Chiama la scuola e annuncia che tuo figlio o tua figlia non sta bene. L’altra persona chiede da quando e dice che cosa perderà. Poi scambiatevi i ruoli." },
};

export const IT_CH_CHECKPOINTS: Readonly<Record<string, Texts>> = {
  arrivare: {
    de: "Du kaufst in einem Laden ein. Das Gegenüber erwähnt eine «azione», fragt nach Kundenkarte und Sack und nennt den Betrag. Frag einmal nach und bezahle.",
    en: "You are shopping. The other person mentions an «azione», asks about a customer card and a bag and says the total. Ask once to hear it again, and pay.", it: "Fai la spesa. L’altra persona parla di un’«azione», chiede della carta cliente e di un sacchetto e dice il totale. Chiedi una volta di ripetere e paga.",
  },
  lavoro: {
    de: "In einer Sitzung wird eine Aufgabe verteilt. Übernimm sie, einigt euch auf eine Frist und bitte um eine Erklärung, wenn etwas unklar ist.",
    en: "At a meeting a task is handed out. Take it on, agree on a deadline and ask for an explanation when something is unclear.", it: "In una riunione si distribuisce un compito. Prendilo, accordatevi su una scadenza e chiedi una spiegazione quando qualcosa non è chiaro.",
  },
  salute: {
    de: "Die Praxis ruft an, um deinen Termin zu verschieben. Sag, dass du seit gestern Fieber hast, frag nach dem neuen Tag und wiederhole, wann du kommst.",
    en: "The practice calls to move your appointment. Say you have had a temperature since yesterday, ask for the new day and repeat back when you will come.", it: "Lo studio chiama per spostare il tuo appuntamento. Di’ che hai la febbre da ieri, chiedi il nuovo giorno e ripeti quando vieni.",
  },
  "comune-casa": {
    de: "Du meldest dich in der Gemeinde an. Beantworte die Fragen zu Adresse, Familie und Arbeit und frag nach einem Wort im Formular, das du nicht kennst.",
    en: "You are registering at the Comune. Answer the questions about your address, family and work, and ask about a word on the form you do not know.", it: "Ti annunci al Comune. Rispondi alle domande su indirizzo, famiglia e lavoro e chiedi di una parola del modulo che non conosci.",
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

/** The text with its French and Russian, where the course has written them. */
function translated<T extends Texts>(words: T): T {
  const fr = words.fr ?? IT_CH_GUIDED_FR[words.en];
  const ru = words.ru ?? IT_CH_GUIDED_RU[words.en];
  return { ...words, ...(fr ? { fr } : {}), ...(ru ? { ru } : {}) };
}

const translatedAll = (texts: Readonly<Record<string, Texts>>): Record<string, Texts> =>
  Object.fromEntries(Object.entries(texts).map(([id, words]) => [id, translated(words)]));

export const IT_CH_GUIDED: Guided = {
  paths: IT_CH_PATHS.map((path) => ({ ...path, title: translated(path.title), lessons: path.lessons.filter((id) => SCENES.has(id) && IT_CH_LESSONS[id]) })),
  rolePlays: translatedAll(IT_CH_ROLE_PLAYS),
  lessons: Object.fromEntries(Object.entries(IT_CH_LESSONS).map(([id, lesson]) => [
    id,
    { ...translated(lesson), ...(lesson.why ? { why: translated(lesson.why) } : {}) },
  ])),
  checkpoints: translatedAll(IT_CH_CHECKPOINTS),
  conversationPrompt,
};

export const SWISS_ITALIAN_CONTENT: PackContent = {
  tag: SWISS_ITALIAN.tag,
  guided: IT_CH_GUIDED,
  // «What is meant?» on the care scenes, for the check before and after (`authored/it-ch/`).
  authored: SWISS_ITALIAN_AUTHORED,
  fields: IT_CH_FIELDS,
  debates: IT_CH_DEBATES,
};
