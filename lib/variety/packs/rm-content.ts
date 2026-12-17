import type { PackContent } from "../content.ts";
import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import { ROMANSH } from "./rm.ts";
import { RM_FIELDS } from "./zero-interest-fields.ts";
import { RM_SITUATIONS } from "../../situations/packs/rm-first-steps.ts";

/**
 * What the Romansh course teaches beyond its pack (scaffold, `building`):
 * one guided path, «Bainvegni» (welcome), through the five first-steps
 * scenes (`situations/packs/rm-first-steps.ts`), in the order a newcomer
 * meets them: hello, the shop, the way and the bus, the doctor's desk, the
 * municipal office.
 *
 * A lesson's goal names a task, in German and English like every course's
 * goals, never a Romansh sentence: the Romansh is in the scenes, where each
 * line names its source. No role plays, checkpoints, reading or questions
 * yet: they are written for a course, and nobody has written them for this
 * one. The path lists only scenes the course has; a test holds that.
 */
type Lesson = { focus: LessonFocus; de: string; en: string };

const LESSONS: Readonly<Record<string, Lesson>> = {
  "rm-greetings": {
    focus: "understand",
    de: "Jemanden begrüssen, den eigenen Namen sagen und sagen, woher man kommt",
    en: "Greet someone, say your name and where you are from",
  },
  "rm-shop": {
    focus: "respond",
    de: "Im Laden etwas verlangen, den Preis verstehen und bezahlen",
    en: "Ask for something in a shop, follow the price and pay",
  },
  "rm-way": {
    focus: "understand",
    de: "Nach dem Weg fragen, die Antwort verstehen und fragen, wann der Bus fährt",
    en: "Ask the way, follow the answer and ask when the bus leaves",
  },
  "rm-doctor": {
    focus: "respond",
    de: "Am Empfang den Namen nennen und sagen, was einem fehlt",
    en: "Give your name at the desk and say what is wrong",
  },
  "rm-commune": {
    focus: "understand",
    de: "Sich auf der Gemeinde anmelden: die Fragen und Bitten am Schalter verstehen",
    en: "Register at the municipal office: follow the questions and requests at the desk",
  },
};

const SCENES = new Set(RM_SITUATIONS.flatMap((pack) => pack.situations.map((s) => s.id)));

export const ROMANSH_PATHS: readonly LearningPath[] = [
  {
    id: "bainvegni",
    title: { de: "Bainvegni – die ersten Schritte", en: "Bainvegni – first steps" },
    course: "rm",
    reasons: ["everyday", "moving", "family"],
    interests: ["everyday"],
    lessons: Object.keys(LESSONS).filter((id) => SCENES.has(id)),
  },
];

export const ROMANSH_CONTENT: PackContent = {
  tag: ROMANSH.tag,
  fields: RM_FIELDS,
  guided: {
    paths: ROMANSH_PATHS,
    rolePlays: {},
    lessons: LESSONS,
    checkpoints: {},
    conversationPrompt: () => undefined,
  },
};
