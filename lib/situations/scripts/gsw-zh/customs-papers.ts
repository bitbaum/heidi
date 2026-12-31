import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "customs-papers",
  [
    hear("A2", "Hoi, da isch de Goran. Ich stah z Chiasso am Zoll und chume nöd wiiter.", "Hallo, hier ist Goran. Ich stehe in Chiasso am Zoll und komme nicht weiter."),
    say("A2", "Hoi Goran. Was fehlt dene gnau?", "Hallo Goran. Was fehlt denen genau?"),
    hear("B1", "S Gwicht stimmt nöd. Uf de Rächnig staht achthundert Kilo, uf de Waag sind s tuusig.", "Das Gewicht stimmt nicht. Auf der Rechnung steht achthundert Kilo, auf der Waage sind es tausend."),
    say("B1", "Bruuched si e ganz nöi Rächnig, oder langet en Zädel mit em richtige Gwicht?", "Brauchen sie eine ganz neue Rechnung, oder reicht ein Zettel mit dem richtigen Gewicht?"),
    hear("B1", "E nöi, mit Stämpel. Per Mail langet, hät d Frau am Schalter gseit.", "Eine neue, mit Stempel. Per Mail reicht, hat die Frau am Schalter gesagt."),
    say("A2", "Und bis wänn isch de Schalter offe?", "Und bis wann ist der Schalter offen?"),
    hear("A2", "Bis am sächsi. Und jetzt isch zwänzg ab füfi!", "Bis sechs. Und jetzt ist zwanzig nach fünf!"),
    say("B1", "Z Bologna isch s Büro scho zue. Ich lüt em Chef uf s Handy aa, die Nummere han ich.", "In Bologna ist das Büro schon zu. Ich rufe den Chef auf dem Handy an, diese Nummer habe ich."),
    hear("B1", "Und wänn er nöd abnimmt? Ich ha Chäs glade!", "Und wenn er nicht abnimmt? Ich habe Käse geladen!"),
    say("B1", "Dänn blibsch über Nacht, und ich suech dir es Zimmer. Laufft d Chüelig, wänn de Motor ab isch?", "Dann bleibst du über Nacht, und ich suche dir ein Zimmer. Läuft die Kühlung, wenn der Motor aus ist?"),
    hear("A2", "Ja, das isch kei Problem. Wänn ghör ich vo dir?", "Ja, das ist kein Problem. Wann höre ich von dir?"),
    say("A2", "Am halbi sächsi, au wänn ich no nüt weiss. Schick mir jetzt es Foto vo de Rächnig.", "Um halb sechs, auch wenn ich noch nichts weiss. Schick mir jetzt ein Foto der Rechnung."),
    hear("A2", "Isch scho underwägs. Söll ich am Schalter öppis säge?", "Ist schon unterwegs. Soll ich am Schalter etwas sagen?"),
    say("B1", "Ja, frag, öb si es paar Minute länger offe händ, wänn d Rächnig erscht am sächsi chunt.", "Ja, frag, ob sie ein paar Minuten länger offen haben, wenn die Rechnung erst um sechs kommt."),
    hear("A2", "Mach ich. Si hät nett uusgseh, das chunt scho guet.", "Mach ich. Sie hat nett ausgesehen, das kommt schon gut."),
  ],
  [
    { id: "no-answer", heard: 8, right: 9, wrong: [5, 3, 13], lesson: "question-word", listen: { word: "nöd abnimmt", means: "nicht abnimmt" } },
    { id: "hear-from-you", heard: 10, right: 11, wrong: [5, 3, 13], lesson: "question-word", listen: { word: "Wänn", means: "Wann" } },
    { id: "at-counter", heard: 12, right: 13, wrong: [5, 7, 9], lesson: "yes-no", listen: { word: "öppis säge", means: "etwas sagen" } },
  ],
);
