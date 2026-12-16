import type { CourseInterface } from "../../../i18n/course-interface.ts";
import { fromZero } from "./from-zero.ts";

/**
 * The Romansh course's own interface words (`i18n/course-interface.ts`).
 *
 * `verified` says what is true of the lines: every word was looked up in the
 * Pledari Grond and each line names its entry (`rm-first-steps.ts`). No voice
 * and no writing lessons: the course has neither (`capabilities.tts: false`,
 * no written conventions), so their words are not replaced. The chat's two
 * example messages are lines of the greeting scene (`rm-greetings`, lines 10
 * and 8), each with its Pledari Grond entry there.
 */
const WELCOME = "Bainvegni a Cuira!";
const ASKED = "Discurris Vus rumantsch?";

export const RM_INTERFACE: CourseInterface = fromZero(
  {
    tagline: "Comprendre le romanche, puis participer.",
    headline: "Comprendre le romanche. Puis écrire comme quelqu'un d'ici.",
    eyebrow: "Romanche · dès le premier mot",
  },
  {
    en: {
      footer: { place: "Graubünden, Switzerland" },
      situations: { verified: "Every word of every line was looked up in the Pledari Grond, the dictionary of Rumantsch Grischun, and each line names its entry." },
      chat: { examples: [{ kind: "dialect", text: WELCOME }, { kind: "compose", text: "Tell them I am running ten minutes late — friendly." }, { kind: "dialect", text: ASKED }] },
    },
    de: {
      footer: { place: "Graubünden, Schweiz" },
      situations: { verified: "Jedes Wort jedes Satzes wurde im Pledari Grond nachgeschlagen, dem Wörterbuch des Rumantsch Grischun, und jeder Satz nennt seinen Eintrag." },
      chat: { examples: [{ kind: "dialect", text: WELCOME }, { kind: "compose", text: "Sag ihnen, dass ich zehn Minuten später komme — freundlich." }, { kind: "dialect", text: ASKED }] },
    },
    gsw: {
      footer: { place: "Graubünde, Schwiiz" },
      situations: { verified: "Jedes Wort vo jedem Satz isch im Pledari Grond naagluegt worde, im Wörterbuech vom Rumantsch Grischun, und jede Satz seit, wo s staht." },
      chat: { examples: [{ kind: "dialect", text: WELCOME }, { kind: "compose", text: "Säg ihne, dass i zäh Minute spööter chum — fründlich." }, { kind: "dialect", text: ASKED }] },
    },
    fr: {
      footer: { place: "Grisons, Suisse" },
      situations: { verified: "Chaque mot de chaque phrase a été vérifié dans le Pledari Grond, le dictionnaire du rumantsch grischun, et chaque phrase cite son entrée." },
      chat: { examples: [{ kind: "dialect", text: WELCOME }, { kind: "compose", text: "Dis-leur que j'arrive dix minutes en retard — gentiment." }, { kind: "dialect", text: ASKED }] },
    },
    it: {
      footer: { place: "Grigioni, Svizzera" },
      situations: { verified: "Ogni parola di ogni frase è stata cercata nel Pledari Grond, il dizionario del rumantsch grischun, e ogni frase ne cita la voce." },
      chat: { examples: [{ kind: "dialect", text: WELCOME }, { kind: "compose", text: "Di' loro che arrivo dieci minuti più tardi — gentilmente." }, { kind: "dialect", text: ASKED }] },
    },
    rm: {
      footer: { place: "Grischun, Svizra" },
      situations: { verified: "Mintga pled da mintga frasa è vegnì tschertgà en il Pledari Grond, il dicziunari dal rumantsch grischun, e mintga frasa numna sia endataziun." },
      chat: { examples: [{ kind: "dialect", text: WELCOME }, { kind: "compose", text: "Di ad els che jau arriv diesch minutas pli tard — amiaivlamain." }, { kind: "dialect", text: ASKED }] },
    },
    ru: {
      footer: { place: "Граубюнден, Швейцария" },
      situations: { verified: "Каждое слово каждой фразы проверено по Pledari Grond, словарю rumantsch grischun, и у каждой фразы указана словарная статья." },
      chat: { examples: [{ kind: "dialect", text: WELCOME }, { kind: "compose", text: "Скажи им, что я опоздаю на десять минут — по-дружески." }, { kind: "dialect", text: ASKED }] },
    },
  },
);
