import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-advice",
  [
    say("A2", "Hello! Are you just looking, or can I show you something?", "Guten Tag! Schauen Sie sich nur um, oder darf ich Ihnen etwas zeigen?"),
    hear("A2", "I need a coffee machine. That big silver one looks great.", "Ich brauche eine Kaffeemaschine. Die grosse silberne dort gefällt mir."),
    say("A2", "It's a nice one. How many cups do you drink a day?", "Die ist schön. Wie viele Tassen trinken Sie am Tag?"),
    hear("A2", "Two. One in the morning and one after lunch.", "Zwei. Eine am Morgen und eine nach dem Mittagessen."),
    say("A2", "And at home, does anybody else drink coffee?", "Und trinkt bei Ihnen zu Hause sonst noch jemand Kaffee?"),
    hear("A2", "No, my husband only drinks tea. Is the big one really worth 890 francs?", "Nein, mein Mann trinkt nur Tee. Ist die grosse wirklich 890 Franken wert?"),
    say("B1", "If you make six cups at a time, yes. For two cups a day, you don't really need it.", "Wenn Sie sechs Tassen aufs Mal machen, ja. Für zwei Tassen am Tag brauchen Sie sie eigentlich nicht."),
    hear("A2", "So which one would you take?", "Und welche würden Sie nehmen?"),
    say("B1", "This small one, for 149. The coffee tastes just as good, but you have to grind the beans yourself.", "Diese kleine für 149. Der Kaffee schmeckt genauso gut, aber die Bohnen müssen Sie selbst mahlen."),
    hear("B1", "I don't mind that. And how much work is it to clean?", "Das stört mich nicht. Und wie aufwendig ist das Putzen?"),
    say("A2", "It takes a minute. You rinse this part under the faucet, and that's it.", "Eine Minute. Sie spülen diesen Teil unter dem Hahn ab, mehr ist es nicht."),
    hear("B1", "My sister has the big one, and she loves it. What does it do better?", "Meine Schwester hat die grosse und ist begeistert. Was kann die denn besser?"),
    say("B1", "It grinds the beans, and it makes milk foam. If you often have guests, that's worth it. You don't have to decide today.", "Sie mahlt die Bohnen und macht Milchschaum. Wenn Sie oft Gäste haben, lohnt sich das. Sie müssen sich nicht heute entscheiden."),
    hear("A2", "You've convinced me. I'll take the small one. Can I bring it back if it doesn't work?", "Sie haben mich überzeugt. Ich nehme die kleine. Kann ich sie zurückbringen, wenn sie nicht funktioniert?"),
    say("A2", "Of course, within thirty days. Just keep the receipt.", "Natürlich, innert dreissig Tagen. Behalten Sie einfach die Quittung."),
  ],
  [
    { id: "worth", heard: 5, right: 6, wrong: [2, 4, 14], lesson: "word", listen: { word: "worth", means: "wert" } },
    { id: "which-take", heard: 7, right: 8, wrong: [4, 10, 14], lesson: "question-word", listen: { word: "which one", means: "welche davon" } },
    { id: "clean-it", heard: 9, right: 10, wrong: [2, 8, 14], lesson: "word", listen: { word: "clean", means: "putzen" } },
    { id: "bring-back", heard: 13, right: 14, wrong: [2, 4, 10], lesson: "yes-no", listen: { word: "bring it back", means: "sie zurückbringen" } },
  ],
);
