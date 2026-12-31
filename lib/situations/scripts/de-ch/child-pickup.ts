import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "child-pickup",
  [
    say("A2", "Guten Tag, Frau Rossi, hier ist die Kita. Lia hat 38,5 Grad Fieber.", "Hello, Ms Rossi, this is the daycare centre. Lia has a temperature of 38.5."),
    hear("A2", "Oh nein! Wie geht es ihr?", "Oh no! How is she?"),
    say("A2", "Sie liegt auf dem Sofa und ist sehr müde. Können Sie sie abholen?", "She's lying on the sofa and is very tired. Can you pick her up?"),
    hear("B1", "Ich komme hier erst um zwei weg. Mein Nachbar könnte sie holen, Herr Keller. Geht das?", "I can't get away from here until two. My neighbour could fetch her, Mr Keller. Is that all right?"),
    say("B1", "Wenn Sie es erlauben, ja. Er steht aber nicht auf unserer Liste. Wie ist sein Vorname?", "If you allow it, yes. But he isn't on our list. What's his first name?"),
    hear("A2", "Jonas. Lia kennt ihn gut. Brauchen Sie noch etwas?", "Jonas. Lia knows him well. Do you need anything else?"),
    say("B1", "Schreiben Sie mir bitte noch eine kurze Nachricht, dass er sie mitnehmen darf.", "Please send me a short message saying that he may take her home."),
    hear("A2", "Mache ich sofort. Er ist in einer Viertelstunde da.", "I'll do that right away. He'll be there in a quarter of an hour."),
    say("A2", "Gut. Ich packe ihre Sachen und rufe Sie an, wenn sie weg ist.", "Good. I'll pack her things and call you when she has left."),
    hear("A2", "Guten Tag, ich bin Jonas Keller. Ich möchte Lia abholen.", "Hello, I'm Jonas Keller. I'd like to pick up Lia."),
    say("A2", "Guten Tag, Herr Keller. Zeigen Sie mir bitte zuerst Ihren Ausweis.", "Hello, Mr Keller. Please show me your ID first."),
    hear("B1", "Muss das sein? Frau Rossi hat doch schon mit Ihnen gesprochen.", "Do I have to? Ms Rossi has already spoken to you, hasn't she?"),
    say("B1", "Ja, das machen wir bei allen, die zum ersten Mal kommen. Es ist zum Schutz der Kinder.", "Yes, we do that with everybody who comes for the first time. It's to protect the children."),
    hear("A2", "Das verstehe ich. Hier, bitte. Wo ist sie?", "I understand. Here you are. Where is she?"),
    say("A2", "Danke, der Name stimmt. Sie zieht gerade die Schuhe an, und ihr Hase ist schon im Rucksack.", "Thank you, the name is right. She's just putting on her shoes, and her rabbit is already in the backpack."),
  ],
  [
    { id: "wie-geht-es", heard: 1, right: 2, wrong: [6, 12, 10], lesson: "question-word", listen: { word: "Wie geht es", means: "how is she" } },
    { id: "nachbar", heard: 3, right: 4, wrong: [2, 14, 10], lesson: "yes-no", listen: { word: "Geht das", means: "is that all right" } },
    { id: "brauchen-etwas", heard: 5, right: 6, wrong: [2, 14, ["parents-talk", 8]], lesson: "yes-no", listen: { word: "Brauchen", means: "need" } },
    { id: "muss-das-sein", heard: 11, right: 12, wrong: [2, 8, 14], lesson: "yes-no", listen: { word: "Muss das sein", means: "is that necessary" } },
  ],
);
