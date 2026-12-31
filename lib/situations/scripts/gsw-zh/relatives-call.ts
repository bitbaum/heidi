import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "relatives-call",
  [
    hear("B1", "Grüezi, da isch d Tochter vo de Frau Hofer. Isch mini Mueter geschter umgheit?", "Guten Tag, hier ist die Tochter von Frau Hofer. Ist meine Mutter gestern gestürzt?"),
    say("B1", "Grüezi. Ja, im Bad. D Pflegefachfrau isch grad cho und hät si aagluegt.", "Guten Tag. Ja, im Bad. Die Pflegefachfrau ist gleich gekommen und hat sie angeschaut."),
    hear("A2", "Und wie gaht s ere hüt?", "Und wie geht es ihr heute?"),
    say("B1", "Si hät zwei Weggli gesse und nachher mit de andere Charte gspilt. Glachet hät si au.", "Sie hat zwei Weggli gegessen und danach mit den anderen Karten gespielt. Gelacht hat sie auch."),
    hear("B1", "Und worum lütet mir niemer aa? Ich ha s vo de Nachberin müesse ghöre!", "Und warum ruft mich niemand an? Ich musste es von der Nachbarin hören!"),
    say("B1", "Das verstah ich guet, das hett nöd sölle passiere. Ich säg s hüt no de Leiterin.", "Das verstehe ich gut, das hätte nicht passieren sollen. Ich sage es heute noch der Leiterin."),
    hear("B1", "Überchunt si jetzt anderi Medikamänt?", "Bekommt sie jetzt andere Medikamente?"),
    say("B1", "Über d Medikamänt dörf ich nüt säge. Das erchläärt Ihne d Frau Amstad, eusi Pflegefachfrau.", "Über die Medikamente darf ich nichts sagen. Das erklärt Ihnen Frau Amstad, unsere Pflegefachfrau."),
    hear("B1", "Dänn gänd Sie mir si doch grad!", "Dann geben Sie sie mir doch gleich!"),
    say("B1", "Si isch grad bi eme Bewohner. Dörf si Ihne am drüü zrugglüte?", "Sie ist gerade bei einem Bewohner. Darf sie Sie um drei zurückrufen?"),
    hear("A2", "Am drüü schaff ich. Gaht s au am halbi füfi?", "Um drei arbeite ich. Geht es auch um halb fünf?"),
    say("A2", "Ja, ich schriib s uf. Stimmt die Nummere, wo ich da gseh?", "Ja, ich schreibe es auf. Stimmt die Nummer, die ich hier sehe?"),
    hear("A2", "Ja, das isch mis Handy. Chönd Sie em Mami en Gruess säge?", "Ja, das ist mein Handy. Können Sie Mama einen Gruss sagen?"),
    say("A2", "Säged Sie s ere doch sälber, si hockt grad da. Ich gib si Ihne.", "Sagen Sie es ihr doch selbst, sie sitzt gerade hier. Ich gebe sie Ihnen."),
    hear("A2", "Oh, das wär schön! Merci vilmal für alles.", "Oh, das wäre schön! Vielen Dank für alles."),
  ],
  [
    { id: "today", heard: 2, right: 3, wrong: [5, 7, 11], lesson: "question-word", listen: { word: "hüt", means: "heute" } },
    { id: "nobody-called", heard: 4, right: 5, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "niemer", means: "niemand" } },
    { id: "medication", heard: 6, right: 7, wrong: [3, 11, 13], lesson: "yes-no", listen: { word: "Medikamänt", means: "Medikamente" } },
    { id: "half-past-four", heard: 10, right: 11, wrong: [7, 5, 3], lesson: "yes-no", listen: { word: "halbi füfi", means: "halb fünf" } },
  ],
);
