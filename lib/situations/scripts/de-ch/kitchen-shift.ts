import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "kitchen-shift",
  [
    say("A2", "Hallo Nino, ich übernehme. Was ist schon fertig?", "Hi Nino, I'm taking over. What's ready so far?"),
    hear("A2", "Die Suppe und der Salat. Der Braten ist bis halb sechs im Ofen.", "The soup and the salad. The roast is in the oven until half past five."),
    say("A2", "Halb sechs, gut. Wie viele Gäste kommen?", "Half past five, OK. How many guests are coming?"),
    hear("A2", "Zwanzig um sieben, alle zusammen. Und Tisch vier schon um sechs.", "Twenty at seven, all together. And table four at six already."),
    say("A1", "Hat jemand eine Allergie?", "Does anybody have an allergy?"),
    hear("A2", "Ja, eine Frau am grossen Tisch darf keine Nüsse essen. Hast du das aufgeschrieben?", "Yes, a woman at the big table can't eat nuts. Have you written that down?"),
    say("A2", "Ja, jetzt. Wo sitzt sie, und in welchem Essen sind Nüsse?", "Yes, now I have. Where is she sitting, and which dish has nuts in it?"),
    hear("B1", "Sie sitzt am Fenster. Nüsse sind nur im Dessert, und ihres steht separat, mit einem roten Punkt.", "She's by the window. There are nuts only in the dessert, and hers is kept separately, with a red dot."),
    say("A2", "Roter Punkt, ohne Nüsse. Ich sage es auch dem Service. Fehlt noch etwas?", "Red dot, no nuts. I'll tell the waiting staff too. Is anything missing?"),
    hear("A2", "Der Rahm! Wir haben nur noch einen Liter. Kannst du welchen holen?", "Cream! We only have one litre left. Can you go and get some?"),
    say("A2", "Nein, dann ist niemand in der Küche. Kann Samira ihn mitbringen?", "No, then there'd be nobody in the kitchen. Can Samira bring it?"),
    hear("A2", "Gute Idee, sie kommt um halb fünf. Ich schreibe ihr: fünf Liter.", "Good idea, she's coming at half past four. I'll text her: five litres."),
    say("A2", "Danke. Und was muss um sieben zuerst raus?", "Thanks. And what has to go out first at seven?"),
    hear("A2", "Zuerst die Suppe, dann der Salat. Hast du alles?", "The soup first, then the salad. Have you got everything?"),
    say("B1", "Ich glaube schon: Braten halb sechs, Tisch vier um sechs, zwanzig um sieben, eine ohne Nüsse. Schönen Feierabend!", "I think so: roast half past five, table four at six, twenty at seven, one without nuts. Enjoy your evening!"),
  ],
  [
    { id: "aufgeschrieben", heard: 5, right: 6, wrong: [12, 2, ["shift-handover", 8]], lesson: "yes-no", listen: { word: "aufgeschrieben", means: "written down" } },
    { id: "rahm", heard: 9, right: 10, wrong: [4, 2, 8], lesson: "request", listen: { word: "holen", means: "fetch" } },
    { id: "hast-du-alles", heard: 13, right: 14, wrong: [10, 2, 12], lesson: "yes-no", listen: { word: "alles", means: "everything" } },
  ],
);
