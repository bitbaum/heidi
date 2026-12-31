import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-pain",
  [
    hear("A2", "Nei nei, es gaht scho. Sie händ sicher anders z tue.", "Nein, nein, es geht schon. Sie haben sicher anderes zu tun."),
    say("A2", "Für das bin ich da, Frau Berisha. Zeiged Sie mir, wo s weh tuet?", "Dafür bin ich da, Frau Berisha. Zeigen Sie mir, wo es weh tut?"),
    hear("A2", "Da une im Buuch, meh uf de rächte Siite.", "Hier unten im Bauch, mehr auf der rechten Seite."),
    say("A2", "Hät das hüt aagfange oder scho geschter?", "Hat das heute angefangen oder schon gestern?"),
    hear("A2", "I de Nacht, öppe am drüü. Sithär schlaf ich nüme.", "In der Nacht, etwa um drei. Seither schlafe ich nicht mehr."),
    say("A2", "Vo null bis zäh, wie starch isch es jetzt?", "Von null bis zehn, wie stark ist es jetzt?"),
    hear("A2", "Wänn ich ligge, vier. Wänn ich huschte, sicher acht.", "Wenn ich liege, vier. Wenn ich huste, sicher acht."),
    say("B1", "Blibt s immer gliich, oder chunt und gaht s?", "Bleibt es immer gleich, oder kommt und geht es?"),
    hear("B1", "Zerscht isch es cho und gange, jetzt blibt s. Isch das schlimm?", "Zuerst ist es gekommen und gegangen, jetzt bleibt es. Ist das schlimm?"),
    say("B1", "Das chan ich Ihne nöd säge. Drum hol ich jetzt d Ärztin und verzell ere alles gnau.", "Das kann ich Ihnen nicht sagen. Darum hole ich jetzt die Ärztin und erzähle ihr alles genau."),
    hear("A2", "Wäge mir? Dörf ich vorher no öppis trinke?", "Wegen mir? Darf ich vorher noch etwas trinken?"),
    say("B1", "Bitte warted Sie demit, bis d Ärztin da gsi isch. Ich frag si grad.", "Bitte warten Sie damit, bis die Ärztin da war. Ich frage sie gleich."),
    hear("A2", "Isch guet. Sind Sie lang ewäg?", "Ist gut. Sind Sie lange weg?"),
    say("A2", "Füf Minute. Da isch d Glogge, lüted Sie, wänn s stärcher wird.", "Fünf Minuten. Hier ist die Glocke, läuten Sie, wenn es stärker wird."),
    hear("A2", "Merci. Ich ha tänkt, ich stör nur.", "Danke. Ich habe gedacht, ich störe nur."),
  ],
  [
    { id: "is-it-bad", heard: 8, right: 9, wrong: [5, 11, 13], lesson: "yes-no", listen: { word: "schlimm", means: "schlimm" } },
    { id: "drink", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "öppis trinke", means: "etwas trinken" } },
    { id: "away-long", heard: 12, right: 13, wrong: [3, 5, 1], lesson: "yes-no", listen: { word: "lang ewäg", means: "lange weg" } },
  ],
);
