import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "delivery-late",
  [
    hear("B1", "Schreinerei Kälin, schon wieder ich! Wo bleibt mein Holz? Drei Leute stehen hier herum.", "Kälin joinery, me again! Where's my wood? Three people are standing around here."),
    say("B1", "Guten Tag, Frau Kälin. Der Lastwagen steht bei Härkingen im Stau. Vor halb drei ist er nicht bei Ihnen.", "Hello, Ms Kälin. The lorry is stuck in traffic near Härkingen. It won't be with you before half past two."),
    hear("B1", "Halb drei? Heute Morgen hat es noch zehn Uhr geheissen!", "Half past two? This morning it was still ten o'clock!"),
    say("B1", "Ich weiss, und niemand hat Sie angerufen. Das war nicht richtig von uns.", "I know, and nobody called you. That wasn't right of us."),
    hear("B1", "Kommt denn wenigstens alles?", "Is everything coming, at least?"),
    say("B1", "Leider nein. Die Eichenplatten sind dabei, die Leisten liegen noch bei uns. Die bringen wir morgen um sieben.", "I'm afraid not. The oak boards are on it; the battens are still here with us. We'll bring them tomorrow at seven."),
    hear("B1", "Und was machen meine Leute bis dahin?", "And what do my people do until then?"),
    say("B1", "Können Sie mit den Platten anfangen? Dann sage ich dem Fahrer, dass er sie zuerst ablädt.", "Can you start with the boards? Then I'll tell the driver to unload them first."),
    hear("B1", "Ja, aber ohne Leisten wird heute nichts fertig. Können Sie mir nicht wenigstens zehn Stück schicken?", "Yes, but without battens nothing will get finished today. Can't you at least send me ten?"),
    say("B1", "Zehn Stück gehen in unseren kleinen Lieferwagen. Er wäre um ein Uhr bei Ihnen.", "Ten will fit in our small van. It would be with you at one o'clock."),
    hear("A2", "Kostet mich das etwas?", "Does that cost me anything?"),
    say("A2", "Nein, diese Fahrt zahlen wir.", "No, we'll pay for that trip."),
    hear("B1", "Gut. Und wenn der Stau noch länger dauert?", "Good. And if the traffic jam goes on even longer?"),
    say("B1", "Dann melde ich mich, bevor Sie mich anrufen müssen. Spätestens um zwei hören Sie von mir.", "Then I'll get in touch before you have to call me. You'll hear from me by two at the latest."),
    hear("A2", "In Ordnung. Dann mache ich jetzt allen einen Kaffee.", "All right. Then I'll make everybody a coffee now."),
  ],
  [
    { id: "kommt-alles", heard: 4, right: 5, wrong: [13, ["customs-papers", 1], ["customs-papers", 11]], lesson: "yes-no", listen: { word: "alles", means: "everything" } },
    { id: "meine-leute", heard: 6, right: 7, wrong: [11, 5, ["customs-papers", 7]], lesson: "question-word", listen: { word: "bis dahin", means: "until then" } },
    { id: "kostet-etwas", heard: 10, right: 11, wrong: [7, 1, 13], lesson: "yes-no", listen: { word: "Kostet", means: "costs" } },
    { id: "stau-laenger", heard: 12, right: 13, wrong: [11, 5, 7], lesson: "question-word", listen: { word: "länger dauert", means: "goes on longer" } },
  ],
);
