import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "networking",
  [
    say("A2", "Exgüsi, isch da no Platz? Ich kenn da niemer.", "Entschuldigung, ist hier noch Platz? Ich kenne hier niemanden."),
    hear("A2", "Sicher, chömed Sie zu eus. Wie händ Sie de Vortrag gfunde?", "Sicher, kommen Sie zu uns. Wie haben Sie den Vortrag gefunden?"),
    say("B1", "De Aafang isch spannend gsi, aber am Schluss isch s mer z schnäll gange.", "Der Anfang war spannend, aber am Schluss ging es mir zu schnell."),
    hear("B1", "Mir au, ehrlich gseit. Und was mached Sie beruflich?", "Mir auch, ehrlich gesagt. Und was machen Sie beruflich?"),
    say("B1", "Ich plane Solaraalage uf Schuelhüüser. Grad sind s elf Dächer im Oberland. Und Sie?", "Ich plane Solaranlagen auf Schulhäusern. Im Moment sind es elf Dächer im Oberland. Und Sie?"),
    hear("B1", "Ich schaffe uf ere Gmeind. Mir sueched öppis für d Turnhalle. Mached Sie das au?", "Ich arbeite auf einer Gemeinde. Wir suchen etwas für die Turnhalle. Machen Sie das auch?"),
    say("B1", "Ja, Turnhalle gönd sogar bsunders guet, die händ vill Platz. Wie alt isch s Dach?", "Ja, Turnhallen gehen sogar besonders gut, die haben viel Platz. Wie alt ist das Dach?"),
    hear("B1", "Das müesst ich go frage. Händ Sie es Chärtli für mich?", "Das müsste ich fragen gehen. Haben Sie ein Kärtchen für mich?"),
    say("A2", "Leider kei meh. Dörf ich Ihne mini Nummere is Handy schriibe?", "Leider keine mehr. Darf ich Ihnen meine Nummer ins Handy schreiben?"),
    hear("A2", "Gärn, da. Und wie schriibt mer Ihre Name?", "Gern, hier. Und wie schreibt man Ihren Namen?"),
    say("A2", "Ich schriib en grad au ine. Söll ich Ihne am Mäntig es paar Bilder schicke?", "Ich schreibe ihn gleich auch hinein. Soll ich Ihnen am Montag ein paar Bilder schicken?"),
    hear("B1", "Das wär praktisch, am Mittwuch händ mir nämlich Sitzig.", "Das wäre praktisch, am Mittwoch haben wir nämlich Sitzung."),
    say("B1", "Dänn händ Sie si rächtziitig. Ich gang no schnäll go Hoi säge, dört äne staht min Chef.", "Dann haben Sie sie rechtzeitig. Ich gehe noch schnell Hallo sagen, dort drüben steht mein Chef."),
    hear("A2", "Merci für s Gspröch. Und nämed Sie no es Chüechli mit!", "Danke für das Gespräch. Und nehmen Sie noch ein Küchlein mit!"),
    say("A2", "Merci, gärn. En schöne Aabig no!", "Danke, gern. Einen schönen Abend noch!"),
  ],
  [
    { id: "the-talk", heard: 1, right: 2, wrong: [4, 8, 10], lesson: "question-word", listen: { word: "Vortrag", means: "Vortrag" } },
    { id: "your-job", heard: 3, right: 4, wrong: [2, 10, 8], lesson: "question-word", listen: { word: "beruflich", means: "beruflich" } },
    { id: "gym-too", heard: 5, right: 6, wrong: [10, 12, 2], lesson: "yes-no", listen: { word: "Turnhalle", means: "Turnhalle" } },
    { id: "card", heard: 7, right: 8, wrong: [4, 2, 12], lesson: "yes-no", listen: { word: "Chärtli", means: "Kärtchen" } },
  ],
);
