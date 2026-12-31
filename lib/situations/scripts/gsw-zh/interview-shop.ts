import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-shop",
  [
    hear("A2", "Sie wänd bi eus Schue verchaufe. Worum grad i dem Lade?", "Sie möchten bei uns Schuhe verkaufen. Warum gerade in diesem Laden?"),
    say("B1", "Mini Wanderschue sind vo da. De Verchäufer hät mir di tüürere usgredt, das hät mir gfalle.", "Meine Wanderschuhe sind von hier. Der Verkäufer hat mir die teureren ausgeredet, das hat mir gefallen."),
    hear("A2", "Das isch sicher de Urs gsi! Händ Sie scho emal a ere Kasse gschaffet?", "Das war sicher Urs! Haben Sie schon einmal an einer Kasse gearbeitet?"),
    say("A2", "Ja, drüü Jahr i ere Papeterie. Am Aabig han ich au d Abrächnig gmacht.", "Ja, drei Jahre in einer Papeterie. Am Abend habe ich auch die Abrechnung gemacht."),
    hear("B1", "Am Aabig fehled drissg Franke i de Kasse. Was mached Sie?", "Am Abend fehlen dreissig Franken in der Kasse. Was machen Sie?"),
    say("B1", "Ich zell no emal. Wänn s immer no nöd stimmt, schriib ich s uf und säg s Ihne. Sälber leg ich nüt dezue.", "Ich zähle noch einmal. Wenn es immer noch nicht stimmt, schreibe ich es auf und sage es Ihnen. Selbst lege ich nichts dazu."),
    hear("A2", "Guet eso. Ich bruuche öpper für zwei Samschtig im Monet. Gaht das bi Ihne?", "Gut so. Ich brauche jemanden für zwei Samstage im Monat. Geht das bei Ihnen?"),
    say("A2", "Zwei gönd guet, nur de erscht Samschtig im Monet nöd.", "Zwei gehen gut, nur der erste Samstag im Monat nicht."),
    hear("A2", "Das chönd mir plane. Und weli Täg i de Wuche?", "Das können wir planen. Und welche Tage unter der Woche?"),
    say("A2", "Am liebschte vom Mittwuch bis am Friitig. Wie lang isch d Pause am Mittag?", "Am liebsten von Mittwoch bis Freitag. Wie lange ist die Pause am Mittag?"),
    hear("A2", "E Stund. Mir sind zu viert, da isch immer öpper im Lade.", "Eine Stunde. Wir sind zu viert, da ist immer jemand im Laden."),
    say("B1", "Und wänn en Chund lut wird, wer hilft mir dänn?", "Und wenn ein Kunde laut wird, wer hilft mir dann?"),
    hear("B1", "Dänn holed Sie mich, da mues niemer elei dure. Chönd Sie am Friitig cho schnuppere?", "Dann holen Sie mich, da muss niemand allein durch. Können Sie am Freitag schnuppern kommen?"),
    say("A2", "Gärn. Wänn fang ich aa, und was leg ich aa?", "Gern. Wann fange ich an, und was ziehe ich an?"),
    hear("A2", "Am nüüni, i dunkle Hose. Und bequemi Schue händ Sie ja scho!", "Um neun, in dunklen Hosen. Und bequeme Schuhe haben Sie ja schon!"),
  ],
  [
    { id: "this-shop", heard: 0, right: 1, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "i dem Lade", means: "in diesem Laden" } },
    { id: "register", heard: 2, right: 3, wrong: [5, 7, 13], lesson: "yes-no", listen: { word: "Kasse", means: "Kasse" } },
    { id: "short", heard: 4, right: 5, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "fehled", means: "fehlen" } },
    { id: "weekdays", heard: 8, right: 9, wrong: [3, 5, 1], lesson: "question-word", listen: { word: "weli Täg", means: "welche Tage" } },
  ],
);
