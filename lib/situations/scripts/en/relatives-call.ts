import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "relatives-call",
  [
    hear("B1", "This is Claudia Meier. I hear my mother had a fall yesterday! How is she?", "Hier ist Claudia Meier. Ich höre, meine Mutter ist gestern gestürzt! Wie geht es ihr?"),
    say("B1", "Hello, Ms. Meier. I was with her ten minutes ago. She's sitting in the garden with the newspaper.", "Guten Tag, Frau Meier. Ich war vor zehn Minuten bei ihr. Sie sitzt mit der Zeitung im Garten."),
    hear("B1", "So she can walk? My cousin said she slipped in the bathroom.", "Sie kann also gehen? Mein Cousin hat gesagt, sie sei im Bad ausgerutscht."),
    say("B1", "Yes, she did slip. But this morning she walked to breakfast with me and ate two rolls.", "Ja, ausgerutscht ist sie. Aber heute Morgen ging sie mit mir zum Frühstück und ass zwei Brötchen."),
    hear("B1", "Is she in pain? Please be honest with me.", "Hat sie Schmerzen? Seien Sie bitte ehrlich zu mir."),
    say("B1", "She told me her arm is a little sore. The nurse has looked at it and can tell you more.", "Sie hat mir gesagt, der Arm tue ein wenig weh. Die Pflegefachfrau hat ihn angeschaut und kann Ihnen mehr sagen."),
    hear("B2", "Did they give her something stronger? Those pills always make her so tired.", "Hat man ihr etwas Stärkeres gegeben? Von diesen Tabletten wird sie immer so müde."),
    say("B1", "I'm not allowed to say anything about her medication. That's a question for the nurse.", "Zu ihren Medikamenten darf ich nichts sagen. Das ist eine Frage für die Pflegefachfrau."),
    hear("B2", "Nobody ever tells me anything! Why didn't you call me last night?", "Mir sagt nie jemand etwas! Warum haben Sie mich gestern Abend nicht angerufen?"),
    say("B2", "I'd be upset too. I don't know the reason, so I'll pass your question on exactly as you asked it.", "Ich wäre auch verärgert. Den Grund kenne ich nicht, darum gebe ich Ihre Frage genau so weiter."),
    hear("B1", "And when can I speak to this nurse?", "Und wann kann ich mit dieser Pflegefachfrau sprechen?"),
    say("B1", "She'll call you back between two and three today. Which number is best for you?", "Sie ruft Sie heute zwischen zwei und drei zurück. Unter welcher Nummer erreicht man Sie am besten?"),
    hear("A2", "My cell. And please tell my mother I'm coming on Saturday.", "Auf dem Handy. Und sagen Sie meiner Mutter bitte, dass ich am Samstag komme."),
    say("A2", "I'll go and tell her right now. She'll be so happy.", "Ich gehe gleich zu ihr und sage es ihr. Sie wird sich sehr freuen."),
    hear("A2", "Thank you. And thank you for telling me about the garden.", "Danke. Und danke, dass Sie mir vom Garten erzählt haben."),
  ],
  [
    { id: "in-pain", heard: 4, right: 5, wrong: [7, 11, 13], lesson: "yes-no", listen: { word: "in pain", means: "Schmerzen haben" } },
    { id: "stronger", heard: 6, right: 7, wrong: [1, 3, 13], lesson: "yes-no", listen: { word: "stronger", means: "stärker" } },
    { id: "why-not-call", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "Why", means: "warum" } },
    { id: "speak-nurse", heard: 10, right: 11, wrong: [3, 5, 9], lesson: "question-word", listen: { word: "when", means: "wann" } },
  ],
);
