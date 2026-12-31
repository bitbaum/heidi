import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "difficult-feedback",
  [
    say("B1", "Häsch zäh Minute? Ich wett öppis aaspräche, wo mich stresst.", "Hast du zehn Minuten? Ich möchte etwas ansprechen, das mich stresst."),
    hear("A2", "Klar. Was isch los?", "Klar. Was ist los?"),
    say("B1", "Di letschte drüü Bricht vo dir sind erscht am Mäntig cho statt am Friitig.", "Die letzten drei Berichte von dir sind erst am Montag gekommen statt am Freitag."),
    hear("B1", "Ja, sorry. Isch das so schlimm?", "Ja, sorry. Ist das so schlimm?"),
    say("B2", "Für mich scho. Ich mach d Abrächnig dänn am Mäntig am Aabig und verpasse s Znacht mit de Chind.", "Für mich schon. Ich mache die Abrechnung dann am Montagabend und verpasse das Nachtessen mit den Kindern."),
    hear("B1", "Das han ich nöd gwüsst. Worum häsch nüt gseit?", "Das habe ich nicht gewusst. Warum hast du nichts gesagt?"),
    say("B1", "Ich ha tänkt, es hört vo sälber uf. Das hett ich früener sölle säge.", "Ich habe gedacht, es hört von selbst auf. Das hätte ich früher sagen sollen."),
    hear("B2", "Weisch, sit de Sven nüme da isch, han ich sini Chunde au no. Ich chume eifach nüme nache.", "Weisst du, seit Sven nicht mehr da ist, habe ich auch noch seine Kunden. Ich komme einfach nicht mehr nach."),
    say("B1", "Das isch z vill für öpper elei. Weiss das d Chefin?", "Das ist zu viel für jemanden allein. Weiss das die Chefin?"),
    hear("B1", "Nei. Ich wett nöd, dass si meint, ich schaffi s nöd.", "Nein. Ich möchte nicht, dass sie meint, ich schaffe es nicht."),
    say("B2", "Gömmer zäme zu ere. Und was chasch du mir bis am Friitig sicher schicke?", "Gehen wir zusammen zu ihr. Und was kannst du mir bis Freitag sicher schicken?"),
    hear("B1", "D Tabelle sicher, de Bricht erscht am Mäntig. Langet dir das?", "Die Tabelle sicher, den Bericht erst am Montag. Reicht dir das?"),
    say("B1", "Ja, mit de Tabelle chan ich schaffe. Und wänn s chlämmt, schriibsch mer am Donnschtig.", "Ja, mit der Tabelle kann ich arbeiten. Und wenn es klemmt, schreibst du mir am Donnerstag."),
    hear("A2", "Abgmacht. Guet, häsch du s gseit.", "Abgemacht. Gut, dass du es gesagt hast."),
  ],
  [
    { id: "whats-up", heard: 1, right: 2, wrong: [12, 8, ["at-work", 7]], lesson: "question-word", listen: { word: "Was isch los", means: "Was ist los" } },
    { id: "so-bad", heard: 3, right: 4, wrong: [10, 12, 0], lesson: "yes-no", listen: { word: "schlimm", means: "schlimm" } },
    { id: "why-silent", heard: 5, right: 6, wrong: [12, 10, 2], lesson: "question-word", listen: { word: "Worum", means: "Warum" } },
    { id: "enough", heard: 11, right: 12, wrong: [6, 2, 0], lesson: "yes-no", listen: { word: "Langet", means: "Reicht" } },
  ],
);
