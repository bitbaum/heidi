import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-refusal",
  [
    hear("B1", "Ich brauche zwei Wochen mehr für mein Gesuch. Am Telefon hat es geheissen, das sei kein Problem!", "I need two more weeks for my application. On the phone I was told that was no problem!"),
    say("B1", "Ich sage es Ihnen gleich offen: Die Frist war gestern, und ich darf sie nicht mehr verlängern.", "I'll tell you frankly straight away: the deadline was yesterday, and I'm no longer allowed to extend it."),
    hear("B1", "Das kann doch nicht wahr sein! Wer kann es dann?", "That can't be true! Who can, then?"),
    say("B1", "Hier im Haus leider niemand, auch meine Chefin nicht.", "Nobody in this building, I'm afraid, not even my boss."),
    hear("B1", "Ihr Kollege hat am Montag aber etwas ganz anderes gesagt.", "But your colleague said something quite different on Monday."),
    say("B2", "Das glaube ich Ihnen. Am Montag lief die Frist noch, da wäre es möglich gewesen. Heute ist es zu spät.", "I believe you. On Monday the deadline hadn't passed yet; it would have been possible then. Today it's too late."),
    hear("B1", "Und jetzt? Kann ich gar nichts mehr machen?", "And now? Is there nothing more I can do?"),
    say("B2", "Doch. Schreiben Sie uns, warum Sie zu spät sind, und legen Sie das Gesuch bei.", "Yes, you can. Write to us why you're late, and enclose the application."),
    hear("B1", "Ich war eine Woche krank. Hilft mir das?", "I was ill for a week. Does that help me?"),
    say("B2", "Das kann ein guter Grund sein. Legen Sie das Arztzeugnis dazu. Entscheiden wird die Kommission, nicht ich.", "That may be a good reason. Add the doctor's certificate. The committee will decide, not me."),
    hear("B1", "Ich schreibe nicht gut Deutsch. Wer hilft mir dabei?", "I don't write German well. Who can help me with it?"),
    say("B1", "Unser Schreibdienst im zweiten Stock. Er ist heute von 14 bis 17 Uhr offen und kostet nichts.", "Our writing service on the second floor. It's open from 2 to 5 pm today and costs nothing."),
    hear("A2", "Und wo gebe ich den Brief ab?", "And where do I hand in the letter?"),
    say("B1", "Bei mir, bis Freitagmittag. Sie bekommen eine Kopie mit Stempel, dann haben Sie etwas in der Hand.", "To me, by noon on Friday. You'll get a stamped copy, so you'll have something to show for it."),
    hear("B1", "Na gut. Entschuldigen Sie, dass ich laut geworden bin.", "All right. I'm sorry I raised my voice."),
  ],
  [
    { id: "wer-kann", heard: 2, right: 3, wrong: [9, 7, ["counter-request", 7]], lesson: "question-word", listen: { word: "Wer", means: "who" } },
    { id: "gar-nichts", heard: 6, right: 7, wrong: [11, ["counter-request", 11], ["counter-request", 9]], lesson: "yes-no", listen: { word: "gar nichts", means: "nothing at all" } },
    { id: "wer-hilft", heard: 10, right: 11, wrong: [9, 5, 7], lesson: "question-word", listen: { word: "Wer", means: "who" } },
    { id: "wo-abgeben", heard: 12, right: 13, wrong: [9, 7, 5], lesson: "question-word", listen: { word: "wo", means: "where" } },
  ],
);
