import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-refusal",
  [
    hear("B1", "I need two more weeks for this form. The deadline was yesterday.", "Ich brauche für dieses Formular noch zwei Wochen. Die Frist war gestern."),
    say("B2", "I'm sorry, I can't extend it anymore. Once the date has passed, I'm not allowed to change it.", "Es tut mir leid, ich kann sie nicht mehr verlängern. Wenn das Datum vorbei ist, darf ich nichts mehr ändern."),
    hear("B1", "That's ridiculous! Somebody here told me on the phone that it wouldn't be a problem!", "Das ist doch lächerlich! Am Telefon hat man mir hier gesagt, das sei kein Problem!"),
    say("B1", "I can see why you're angry. When did you call, and who did you speak to?", "Ich verstehe, dass Sie wütend sind. Wann haben Sie angerufen, und mit wem haben Sie gesprochen?"),
    hear("B1", "Last Thursday. With a man. I didn't get his name.", "Letzten Donnerstag. Mit einem Mann. Den Namen weiss ich nicht."),
    say("B2", "Write that down while you remember it, because it may help you. The deadline itself still stands.", "Schreiben Sie das auf, solange Sie es noch wissen, denn es kann Ihnen helfen. Die Frist selbst bleibt aber."),
    hear("B2", "You can't, or you don't want to? It's one single day!", "Können Sie nicht, oder wollen Sie nicht? Es ist ein einziger Tag!"),
    say("B2", "I can't. If I made an exception for you, I'd have to make one for everybody. But there is something you can do.", "Ich kann nicht. Wenn ich bei Ihnen eine Ausnahme mache, muss ich sie bei allen machen. Aber etwas können Sie tun."),
    hear("B1", "And what would that be?", "Und das wäre?"),
    say("B1", "Write to the head of the office today. Explain why you're late, and mention the phone call.", "Schreiben Sie noch heute an die Amtsleiterin. Erklären Sie, warum Sie zu spät sind, und erwähnen Sie das Telefongespräch."),
    hear("B2", "Another letter! Who's even going to read it?", "Schon wieder ein Brief! Wer liest den denn überhaupt?"),
    say("B1", "Ms. Aebi reads every one of them. You'll have her answer in writing within ten days.", "Frau Aebi liest jeden einzelnen. Sie haben ihre Antwort innert zehn Tagen schriftlich."),
    hear("B1", "I'm no good at letters like that. What do I write?", "Solche Briefe liegen mir nicht. Was schreibe ich da?"),
    say("B1", "Three sentences are enough. Sit down over there with this sheet, and I'll tell you what to put in.", "Drei Sätze genügen. Setzen Sie sich mit diesem Blatt dort hin, ich sage Ihnen, was hineingehört."),
    hear("A2", "OK. I'm sorry, I know it's not your fault.", "Gut. Entschuldigen Sie, ich weiss, Sie können nichts dafür."),
  ],
  [
    { id: "cant-wont", heard: 6, right: 7, wrong: [9, 11, 13], lesson: "either-or", listen: { word: "want to", means: "wollen" } },
    { id: "what-be", heard: 8, right: 9, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "what would that be", means: "was wäre das" } },
    { id: "who-reads", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "Who", means: "wer" } },
    { id: "letters", heard: 12, right: 13, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "no good at", means: "nicht gut in" } },
  ],
);
