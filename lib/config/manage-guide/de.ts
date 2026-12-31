import type { GuideSet } from "@bitbaum/sitekit/guide";

/** The walkthrough of the back office in German. What it is and how it is kept: `index.ts`. */
export const GUIDES: GuideSet = {
  helper: {
    problem: "Wo anfangen, wenn man so etwas noch nie gemacht hat?",
    steps: [
      {
        path: "/manage",
        spot: "next",
        shots: ["next", "next", "next-open"],
        task: "Sehen, was als Nächstes kommt",
        text: "Hier steht dein nächster Schritt, immer nur einer. Zuerst wählst du einen Ort, danach kommen die Schritte von selbst. Dieser Knopf öffnet alles, was du brauchst.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "step",
        shots: ["step-what", "step-how", "step-how"],
        task: "Einen Schritt machen",
        text: "So sieht ein Schritt aus: was zu tun ist, warum und wie lange es dauert. Dann geht es der Reihe nach, in einfachen Worten. Mach ihn, wann es dir passt.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "words",
        shots: ["words", "words-means", "words-send"],
        task: "Fertige Worte senden",
        text: "Du musst dir nichts ausdenken, die Nachricht ist geschrieben. Ist sie in einer anderen Sprache, kannst du nachsehen, was darin steht. Senden tust du sie, von deinem Handy.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "after",
        shots: ["after-note", "after-note", "after-done"],
        task: "Erzählen, wie es war",
        text: "Tipp auf das Mikrofon und sag einfach, was die Leute geantwortet haben. Davon hängt ab, was wir als Nächstes bauen. Dann drück auf «Erledigt», und der nächste Schritt erscheint.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "answers",
        shots: ["answers", "answers", "stuck"],
        task: "Wissen, was du antwortest",
        text: "Die Leute fragen, was es kostet und ob man etwas herunterladen muss. Tipp auf eine Frage, und du siehst eine ehrliche Antwort. Und wenn etwas unklar ist, schreib uns einfach.",
      },
    ],
  },
};
