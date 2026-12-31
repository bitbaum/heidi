import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shift-handover",
  [
    say("B1", "Zuerst das Wichtigste: Herr Loosli in Zimmer vier ist heute unsicher auf den Beinen.", "The most important thing first: Mr Loosli in room four is unsteady on his feet today."),
    hear("B1", "Seit wann denn? Ich hatte gestern frei.", "Since when? I was off yesterday."),
    say("B1", "Seit heute Morgen. Beim Aufstehen hat er sich an mir festgehalten. Gestürzt ist er nicht.", "Since this morning. When he got up, he held on to me. He didn't fall."),
    hear("A2", "Hat er genug getrunken?", "Has he drunk enough?"),
    say("A2", "Nein, erst zwei Gläser. Den Tee lässt er stehen, aber Apfelsaft trinkt er.", "No, only two glasses so far. He leaves his tea, but he does drink apple juice."),
    hear("B1", "Weiss die Pflegefachfrau davon?", "Does the registered nurse know about it?"),
    say("B1", "Ja, seit elf Uhr. Sie möchte, dass er nur mit uns zusammen aufsteht.", "Yes, since eleven. She wants him to get up only with one of us."),
    hear("B1", "Gut, ich lege ihm die Glocke hin. Und wie geht es in Zimmer sechs?", "Good, I'll put the bell next to him. And how are things in room six?"),
    say("B1", "Frau Inauen wartet seit dem Mittag auf einen Anruf von ihrem Sohn. Sie fragt alle zehn Minuten.", "Ms Inauen has been waiting since noon for a call from her son. She asks every ten minutes."),
    hear("B1", "Ruft er heute sicher noch an?", "Is he sure to call today?"),
    say("B1", "Das weiss ich nicht. Vielleicht faltet sie gern mit dir die Wäsche, das hat gestern geholfen.", "I don't know. Perhaps she'd like to fold the laundry with you; that helped yesterday."),
    hear("A2", "Gute Idee. Ist sonst noch etwas offen?", "Good idea. Is anything else still open?"),
    say("B1", "Ja, die Lieferung von der Apotheke. Sie sollte bis fünf Uhr kommen.", "Yes, the delivery from the pharmacy. It should come by five."),
    hear("A2", "Ich kümmere mich darum. Steht alles im Bericht?", "I'll see to it. Is everything in the report?"),
    say("A2", "Fast. Den Apfelsaft trage ich noch ein, bevor ich gehe.", "Almost. I'll add the apple juice before I go."),
  ],
  [
    { id: "getrunken", heard: 3, right: 4, wrong: [8, 0, 2], lesson: "yes-no", listen: { word: "getrunken", means: "drunk" } },
    { id: "weiss-davon", heard: 5, right: 6, wrong: [8, 2, 0], lesson: "yes-no", listen: { word: "Weiss", means: "knows" } },
    { id: "zimmer-sechs", heard: 7, right: 8, wrong: [2, 4, 6], lesson: "question-word", listen: { word: "Zimmer sechs", means: "room six" } },
    { id: "noch-offen", heard: 11, right: 12, wrong: [2, 6, 4], lesson: "yes-no", listen: { word: "offen", means: "still open" } },
  ],
);
