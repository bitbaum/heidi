import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "kitchen-shift",
  [
    hear("A2", "You're here, great! I'm off in five minutes. The soup's done, and the salad is washed.", "Da bist du ja, super! Ich gehe in fünf Minuten. Die Suppe ist fertig, und der Salat ist gewaschen."),
    say("A1", "Hi, Livia! One second. What isn't ready yet?", "Hallo Livia! Einen Moment. Was ist noch nicht fertig?"),
    hear("A2", "The potatoes. They're peeled, but they're not cooked.", "Die Kartoffeln. Sie sind geschält, aber noch nicht gekocht."),
    say("A1", "OK, potatoes. How many people are coming tonight?", "Gut, Kartoffeln. Wie viele Leute kommen heute Abend?"),
    hear("A2", "Twenty, all at seven. It's a birthday.", "Zwanzig, alle um sieben. Es ist ein Geburtstag."),
    say("A2", "Does anybody have an allergy?", "Hat jemand eine Allergie?"),
    hear("A2", "Oh, right! One woman can't eat nuts. There are nuts in the cake, so she gets fruit.", "Ach ja! Eine Frau darf keine Nüsse essen. Im Kuchen hat es Nüsse, sie bekommt also Früchte."),
    say("A2", "No nuts, fruit for her. Is it only the cake, or is there something else?", "Keine Nüsse, Früchte für sie. Ist es nur der Kuchen, oder ist sonst noch etwas?", { skill: "clarify" }),
    hear("A2", "Only the cake. But use a clean knife and a clean board for her, OK?", "Nur der Kuchen. Aber nimm für sie ein sauberes Messer und ein sauberes Brett, ja?"),
    say("A1", "Yes, a clean knife and a clean board. Do the servers know?", "Ja, sauberes Messer, sauberes Brett. Weiss es der Service?"),
    hear("A2", "Not yet. Can you tell them?", "Noch nicht. Kannst du es ihnen sagen?"),
    say("A2", "Sure, I'll do that now. And is there enough cream?", "Klar, das mache ich gleich. Und hat es genug Rahm?"),
    hear("A2", "No, only half a liter. I can get some on my way home and bring it by six. Is that early enough?", "Nein, nur einen halben Liter. Ich kann auf dem Heimweg holen und bis sechs bringen. Ist das früh genug?"),
    say("A2", "Yes, six is fine. Three liters, please.", "Ja, sechs ist gut. Drei Liter, bitte."),
    hear("A1", "Three liters. And the soup goes out first, don't forget!", "Drei Liter. Und die Suppe geht zuerst raus, vergiss das nicht!"),
  ],
  [
    { id: "clean-knife", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "request", listen: { word: "board", means: "Brett" } },
    { id: "tell-them", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "request", listen: { word: "tell them", means: "es ihnen sagen" } },
    { id: "cream", heard: 12, right: 13, wrong: [1, 5, 7], lesson: "word", listen: { word: "early enough", means: "früh genug" } },
  ],
);
