import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-warehouse",
  [
    hear("A2", "Welche Geräte dürfen Sie im Lager fahren?", "Which machines are you allowed to drive in a warehouse?"),
    say("A2", "Den Stapler und den Hubwagen. Den Ausweis habe ich seit drei Jahren, hier ist er.", "The forklift and the pallet truck. I've had the licence for three years; here it is."),
    hear("A2", "Im Kühllager ist es zwei Grad kalt. Ist das ein Problem für Sie?", "In the cold store it's two degrees. Is that a problem for you?"),
    say("A2", "Nein, mit warmen Kleidern geht das. Wie lange ist man am Stück drin?", "No, with warm clothes that's fine. How long is one in there at a stretch?"),
    hear("A2", "Höchstens zwei Stunden, dann wärmen Sie sich auf. Welche Schichten können Sie machen?", "Two hours at most, then you warm up. Which shifts can you do?"),
    say("A2", "Früh immer. Spät auch, nur nicht am Dienstag. Da hole ich meine Tochter vom Schwimmen ab.", "Early ones any time. Late ones too, just not on Tuesdays. That's when I pick up my daughter from swimming."),
    hear("B1", "Es ist Viertel vor zehn, um zehn ist Schluss. Da kommt noch ein Lastwagen mit 18 Paletten. Was machen Sie?", "It's a quarter to ten, and we finish at ten. Then a lorry arrives with 18 pallets. What do you do?"),
    say("B1", "Kühlware darf nicht draussen stehen. Ich frage, wer noch bleiben kann, und wir laden zusammen ab.", "Chilled goods can't stand outside. I ask who can stay on, and we unload together."),
    hear("B1", "Und wenn jemand nach Hause muss?", "And if somebody has to go home?"),
    say("B1", "Dann geht er. Im Winter hat ein Kollege eine Schicht für mich gemacht, und im Mai habe ich eine für ihn gemacht.", "Then he goes. In winter a colleague did a shift for me, and in May I did one for him."),
    hear("A2", "So soll es sein. Wann können Sie anfangen?", "That's how it should be. When can you start?"),
    say("A2", "In zwei Wochen, am 15. Und wann bekomme ich den Schichtplan?", "In two weeks, on the 15th. And when do I get the shift schedule?"),
    hear("A2", "Immer am 20. für den nächsten Monat. Welche Grösse haben Sie bei Jacken?", "Always on the 20th for the following month. What size jacket do you take?"),
    say("A1", "L, bitte. Und bei den Handschuhen Grösse 9.", "L, please. And size 9 for the gloves."),
    hear("A2", "Das liegt am 15. für Sie bereit. Seien Sie bitte um Viertel vor sechs hier.", "It'll be ready for you on the 15th. Please be here at a quarter to six."),
  ],
  [
    { id: "geraete", heard: 0, right: 1, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "Geräte", means: "machines" } },
    { id: "welche-schichten", heard: 4, right: 5, wrong: [1, 7, 13], lesson: "question-word", listen: { word: "Schichten", means: "shifts" } },
    { id: "lastwagen", heard: 6, right: 7, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "Lastwagen", means: "lorry" } },
    { id: "wann-anfangen", heard: 10, right: 11, wrong: [9, 3, 1], lesson: "question-word", listen: { word: "Wann", means: "when" } },
  ],
);
