import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-warehouse",
  [
    hear("A2", "Grüezi, min Name isch Kunz. Händ Sie de Stapleruuswiis debii?", "Guten Tag, mein Name ist Kunz. Haben Sie den Staplerausweis dabei?"),
    say("A2", "Ja, da isch er. Ich fahre sit vier Jahr Stapler.", "Ja, hier ist er. Ich fahre seit vier Jahren Stapler."),
    hear("A2", "Mir händ da Gmües und Milch. Im Chüelruum isch es zwei Grad. Macht Ihne das öppis us?", "Wir haben hier Gemüse und Milch. Im Kühlraum ist es zwei Grad. Macht Ihnen das etwas aus?"),
    say("A2", "Nei, mit warme Chleider gaht das. Wie lang isch mer am Stuck dinne?", "Nein, mit warmen Kleidern geht das. Wie lange ist man am Stück drin?"),
    hear("A2", "Höchschtens e Stund, dänn git s öppis Warms z trinke. D Früeschicht fangt am füfi aa.", "Höchstens eine Stunde, dann gibt es etwas Warmes zu trinken. Die Frühschicht fängt um fünf an."),
    say("A2", "Früe isch guet. Nur am Zischtig chan ich nöd spaat, da hol ich mini Tochter ab.", "Früh ist gut. Nur am Dienstag kann ich nicht spät, da hole ich meine Tochter ab."),
    hear("A2", "Das schriib ich mir uf. Schaffed Sie lieber elei oder im Team?", "Das schreibe ich mir auf. Arbeiten Sie lieber allein oder im Team?"),
    say("B1", "Im Team. Bim letschte Job händ mir zu zweit en Lastwage i zwänzg Minute usglade.", "Im Team. Beim letzten Job haben wir zu zweit einen Lastwagen in zwanzig Minuten ausgeladen."),
    hear("B1", "Es isch zäh vor vieri, am vieri isch Fiirabig, und jetzt chunt no Milch. Was mached Sie?", "Es ist zehn vor vier, um vier ist Feierabend, und jetzt kommt noch Milch. Was machen Sie?"),
    say("B1", "D Milch cha nöd warte, die mues grad in Chüelruum. De Räscht mach ich mit de Spaatschicht zäme.", "Die Milch kann nicht warten, die muss gleich in den Kühlraum. Den Rest mache ich mit der Spätschicht zusammen."),
    hear("A2", "Guet. Und wänn Ihne e Palette umgheit?", "Gut. Und wenn Ihnen eine Palette umfällt?"),
    say("A2", "Dänn säg ich s grad und hilf bim Ufrume. Das cha jedem passiere.", "Dann sage ich es gleich und helfe beim Aufräumen. Das kann jedem passieren."),
    hear("A2", "Stimmt, mir letscht Wuche au. Ab wänn sind Sie frei?", "Stimmt, mir letzte Woche auch. Ab wann sind Sie frei?"),
    say("A2", "Ab em erschte Oktober. Wänn chunt ame de Schichtplan?", "Ab dem ersten Oktober. Wann kommt jeweils der Schichtplan?"),
    hear("A2", "Jede zweite Donnschtig, uf s Handy. Also dänn, willkomme bi eus!", "Jeden zweiten Donnerstag, aufs Handy. Also dann, willkommen bei uns!"),
  ],
  [
    { id: "licence", heard: 0, right: 1, wrong: [5, 9, 13], lesson: "yes-no", listen: { word: "Stapleruuswiis", means: "Staplerausweis" } },
    { id: "cold-room", heard: 2, right: 3, wrong: [7, 11, 13], lesson: "yes-no", listen: { word: "zwei Grad", means: "zwei Grad" } },
    { id: "late-milk", heard: 8, right: 9, wrong: [1, 13, 3], lesson: "question-word", listen: { word: "no Milch", means: "noch Milch" } },
    { id: "free-from", heard: 12, right: 13, wrong: [7, 3, 11], lesson: "question-word", listen: { word: "Ab wänn", means: "Ab wann" } },
  ],
);
