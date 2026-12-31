import type { PackContent } from "../content.ts";
import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";
import { ROMANSH } from "./rm.ts";
import { ROMANSH_AUTHORED } from "./authored/rm/index.ts";
import { RM_FIELDS } from "./zero-interest-fields.ts";
import { RM_SITUATIONS } from "../../situations/packs/rm-first-steps.ts";

/**
 * What the Romansh course teaches beyond its pack: the guided path
 * «Bainvegni» (welcome) through the five first-steps scenes
 * (`situations/packs/rm-first-steps.ts`), in the order a newcomer meets
 * them: hello, the shop, the way and the bus, the doctor's desk, the
 * municipal office. Every other path is a shared one, over the course's lines
 * for the shared moments (`situations/scripts/rm/`).
 *
 * A lesson's goal and role play name a task, in every language the course is
 * explained in, never a Romansh sentence: the Romansh is in the scenes, where
 * each line names its source.
 */
const PATH = "bainvegni";

type Lesson = { focus: LessonFocus } & Texts;

const LESSONS: Readonly<Record<string, Lesson>> = {
  "rm-greetings": {
    focus: "understand",
    de: "Begrüsse jemanden, sag deinen Namen und woher du kommst.",
    en: "Greet someone, say your name and where you are from.",
    fr: "Salue quelqu’un, dis ton nom et d’où tu viens.",
    it: "Saluta qualcuno, di’ come ti chiami e da dove vieni.",
    ru: "Поздоровайся, назови своё имя и скажи, откуда ты.",
  },
  "rm-shop": {
    focus: "respond",
    de: "Verlange im Laden, was du brauchst, verstehe den Preis und bezahle.",
    en: "Ask for what you need in a shop, follow the price and pay.",
    fr: "Demande ce qu’il te faut au magasin, comprends le prix et paie.",
    it: "Chiedi in negozio quello che ti serve, capisci il prezzo e paga.",
    ru: "Попроси в магазине то, что тебе нужно, пойми цену и заплати.",
  },
  "rm-way": {
    focus: "understand",
    de: "Frag nach dem Weg, verstehe die Antwort und frag, wann der Bus fährt.",
    en: "Ask the way, follow the answer and ask when the bus leaves.",
    fr: "Demande ton chemin, comprends la réponse et demande quand part le bus.",
    it: "Chiedi la strada, capisci la risposta e chiedi quando parte il bus.",
    ru: "Спроси дорогу, пойми ответ и узнай, когда отходит автобус.",
  },
  "rm-doctor": {
    focus: "respond",
    de: "Nenn am Empfang deinen Namen und sag, was dir fehlt.",
    en: "Give your name at the desk and say what is wrong.",
    fr: "Donne ton nom à l’accueil et dis ce qui ne va pas.",
    it: "Di’ il tuo nome allo sportello e spiega che cosa hai.",
    ru: "Назови своё имя в регистратуре и скажи, что тебя беспокоит.",
  },
  "rm-commune": {
    focus: "understand",
    de: "Melde dich auf der Gemeinde an und verstehe die Fragen am Schalter.",
    en: "Register at the municipal office and follow the questions at the desk.",
    fr: "Annonce ton arrivée à la commune et comprends les questions au guichet.",
    it: "Annunciati in Comune e capisci le domande allo sportello.",
    ru: "Зарегистрируйся в коммуне и пойми вопросы сотрудника.",
  },
};

const ROLE_PLAYS: Readonly<Record<string, Texts>> = {
  "rm-greetings": {
    de: "Du lernst im Dorf eine Nachbarin kennen: Begrüsst euch, sagt eure Namen und woher ihr kommt.",
    en: "You meet a neighbor in the village: greet each other, say your names and where you are from.",
    fr: "Tu fais la connaissance d’une voisine au village : saluez-vous, dites vos noms et d’où vous venez.",
    it: "Conosci una vicina in paese: salutatevi, dite come vi chiamate e da dove venite.",
    ru: "Ты знакомишься с соседкой в деревне: поздоровайтесь, назовите имена и скажите, откуда вы.",
  },
  "rm-shop": {
    de: "Du kaufst im Dorfladen Brot, Käse und Äpfel, fragst nach dem Preis und willst bar bezahlen.",
    en: "You buy bread, cheese and apples in the village shop, ask the price and want to pay cash.",
    fr: "Tu achètes du pain, du fromage et des pommes au magasin du village, tu demandes le prix et tu veux payer comptant.",
    it: "Compri pane, formaggio e mele nel negozio del paese, chiedi il prezzo e vuoi pagare in contanti.",
    ru: "Ты покупаешь в деревенском магазине хлеб, сыр и яблоки, спрашиваешь цену и хочешь заплатить наличными.",
  },
  "rm-way": {
    de: "Du suchst den Bahnhof und den nächsten Bus: Frag nach dem Weg und bitte die Person, langsam zu sprechen.",
    en: "You are looking for the station and the next bus: ask the way and ask the person to speak slowly.",
    fr: "Tu cherches la gare et le prochain bus : demande ton chemin et prie la personne de parler lentement.",
    it: "Cerchi la stazione e il prossimo bus: chiedi la strada e prega la persona di parlare lentamente.",
    ru: "Ты ищешь вокзал и следующий автобус: спроси дорогу и попроси говорить помедленнее.",
  },
  "rm-doctor": {
    de: "Du kommst mit Kopfweh und Fieber in die Praxis: Melde dich am Empfang und sag, was dir fehlt.",
    en: "You arrive at the practice with a headache and a fever: check in at the desk and say what is wrong.",
    fr: "Tu arrives au cabinet avec un mal de tête et de la fièvre : présente-toi à l’accueil et dis ce qui ne va pas.",
    it: "Arrivi allo studio medico con mal di testa e febbre: presentati allo sportello e di’ che cosa hai.",
    ru: "Ты приходишь к врачу с головной болью и температурой: обратись в регистратуру и скажи, что тебя беспокоит.",
  },
  "rm-commune": {
    de: "Du bist neu in der Gemeinde und meldest dich am Schalter an: Zeig deinen Ausweis und füll das Formular aus.",
    en: "You are new in the commune and register at the desk: show your ID and fill in the form.",
    fr: "Tu arrives dans la commune et tu t’annonces au guichet : montre ta pièce d’identité et remplis le formulaire.",
    it: "Sei nel Comune da poco e ti annunci allo sportello: mostra il documento e compila il modulo.",
    ru: "Ты недавно в коммуне и регистрируешься у стойки: покажи документ и заполни бланк.",
  },
};

const CHECKPOINTS: Readonly<Record<string, Texts>> = {
  [PATH]: {
    de: "Dein erster Tag im Dorf: Frag nach dem Weg zur Gemeinde, melde dich dort an und kauf danach etwas im Laden.",
    en: "Your first day in the village: ask the way to the municipal office, register there and then buy something in the shop.",
    fr: "Ton premier jour au village : demande le chemin de la commune, annonce ton arrivée, puis achète quelque chose au magasin.",
    it: "Il tuo primo giorno in paese: chiedi la strada per il Comune, annunciati e poi compra qualcosa in negozio.",
    ru: "Твой первый день в деревне: спроси, как пройти в коммуну, зарегистрируйся там, а потом купи что-нибудь в магазине.",
  },
};

/** The chat prompt for a lesson's role play or the path's checkpoint, in one of the two languages it explains in. */
function conversationPrompt(lesson: unknown, checkpoint: unknown, language: "de" | "en"): string | undefined {
  const task =
    typeof checkpoint === "string" && Object.hasOwn(CHECKPOINTS, checkpoint)
      ? CHECKPOINTS[checkpoint]![language]
      : typeof lesson === "string" && Object.hasOwn(ROLE_PLAYS, lesson)
        ? ROLE_PLAYS[lesson]![language]
        : undefined;
  if (!task) return undefined;
  return language === "de"
    ? `Lass uns diese Situation auf Rumantsch Grischun üben: ${task} Beginne du, mit einfachen Sätzen und mit «Vus», wo das üblich ist, und warte nach jedem Beitrag auf mich.`
    : `Let's practise this situation in Rumantsch Grischun: ${task} You start, with simple sentences and with «Vus» where that is usual, and wait for me after each turn.`;
}

const SCENES = new Set(RM_SITUATIONS.flatMap((pack) => pack.situations.map((s) => s.id)));

export const ROMANSH_PATHS: readonly LearningPath[] = [
  {
    id: PATH,
    title: {
      de: "Bainvegni: die ersten Schritte",
      en: "Bainvegni: first steps",
      fr: "Bainvegni : premiers pas",
      it: "Bainvegni: primi passi",
      ru: "Bainvegni: первые шаги",
    },
    course: "rm",
    reasons: ["everyday", "moving", "family"],
    interests: ["everyday"],
    lessons: Object.keys(LESSONS).filter((id) => SCENES.has(id)),
  },
];

export const ROMANSH_CONTENT: PackContent = {
  tag: ROMANSH.tag,
  fields: RM_FIELDS,
  // «What is meant?» on the care conversations, for the check before and after (`authored/rm/`).
  authored: ROMANSH_AUTHORED,
  guided: { paths: ROMANSH_PATHS, rolePlays: ROLE_PLAYS, lessons: LESSONS, checkpoints: CHECKPOINTS, conversationPrompt },
};
