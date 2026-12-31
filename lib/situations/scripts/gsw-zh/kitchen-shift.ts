import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "kitchen-shift",
  [
    hear("A2", "Guet, bisch da! Am vieri fahrt min Zug. Häsch öppis zum Schriibe?", "Gut, dass du da bist! Um vier fährt mein Zug. Hast du etwas zum Schreiben?"),
    say("A2", "Ja, da. Was isch scho fertig?", "Ja, hier. Was ist schon fertig?"),
    hear("A2", "D Suppe und de Salat. De Fisch liit im Chüelschrank, achtzäh Stuck. Dä mues hüt no ewäg.", "Die Suppe und der Salat. Der Fisch liegt im Kühlschrank, achtzehn Stück. Der muss heute noch weg."),
    say("A2", "Achtzäh. Wie vill Lüüt chömed hüt am Aabig?", "Achtzehn. Wie viele Leute kommen heute Abend?"),
    hear("A2", "Sächsedrissg. Am sibni chunt de gross Tisch, vierzäh Lüüt vo ere Firma. Häsch s?", "Sechsunddreissig. Um sieben kommt der grosse Tisch, vierzehn Leute von einer Firma. Hast du es?"),
    say("A2", "Ja. Hät dört öpper en Allergie?", "Ja. Hat dort jemand eine Allergie?"),
    hear("A2", "Guet, fragsch du! Eini dörf kei Nüss ha. De Zädel hanget a de Tür.", "Gut, dass du fragst! Eine darf keine Nüsse haben. Der Zettel hängt an der Tür."),
    say("B1", "Zum Dessert git s aber Nusstorte. Was überchunt dänn si?", "Zum Dessert gibt es aber Nusstorte. Was bekommt dann sie?"),
    hear("B1", "Mach ere en Fruchtsalat, mit eme suubere Mässer und uf eme suubere Brätt. Nüt, wo bi de Torte gsi isch!", "Mach ihr einen Fruchtsalat, mit einem sauberen Messer und auf einem sauberen Brett. Nichts, was bei der Torte war!"),
    say("A2", "Isch guet. Was fehlt susch no?", "Ist gut. Was fehlt sonst noch?"),
    hear("A2", "De Rahm! Es hät nur no en halbe Liter. Wer gaht go chaufe?", "Der Rahm! Es hat nur noch einen halben Liter. Wer geht einkaufen?"),
    say("A2", "De Amir, er fangt am füfi aa. Ich schriib em grad.", "Amir, er fängt um fünf an. Ich schreibe ihm gleich."),
    hear("A2", "Super. Säg mer s no emal churz, dänn gang ich.", "Super. Sag es mir noch einmal kurz, dann gehe ich."),
    say("B1", "Zerscht de Fisch, am sibni vierzäh Lüüt, eini ohni Nüss, und de Amir bringt Rahm.", "Zuerst der Fisch, um sieben vierzehn Leute, eine ohne Nüsse, und Amir bringt Rahm."),
    hear("A2", "Perfekt. Ich bi ewäg, en guete Aabig!", "Perfekt. Ich bin weg, einen guten Abend!"),
  ],
  [
    { id: "write", heard: 0, right: 1, wrong: [7, 11, 3], lesson: "yes-no", listen: { word: "zum Schriibe", means: "zum Schreiben" } },
    { id: "cream", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "Wer", means: "wer" } },
    { id: "repeat", heard: 12, right: 13, wrong: [7, 11, 3], lesson: "request", listen: { word: "no emal churz", means: "noch einmal kurz" } },
  ],
);
