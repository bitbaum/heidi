import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "child-pickup",
  [
    say("A2", "Hello, Ms. Lang, this is Mia's kindergarten. She has a fever, and she wants to go home.", "Guten Tag, Frau Lang, hier ist der Kindergarten von Mia. Sie hat Fieber und möchte nach Hause."),
    hear("A2", "Oh no! I'm in a meeting until one. What is she doing right now?", "Oh nein! Ich bin bis eins in einer Sitzung. Was macht sie jetzt gerade?"),
    say("A2", "She's lying on the sofa with her rabbit. She's tired, but she's drinking her tea.", "Sie liegt mit ihrem Hasen auf dem Sofa. Sie ist müde, aber sie trinkt ihren Tee."),
    hear("B1", "I can't leave now. Could my neighbor come and get her?", "Ich kann jetzt nicht weg. Könnte mein Nachbar sie abholen?"),
    say("B1", "Yes, if you give me your OK. What's his full name?", "Ja, wenn Sie es mir erlauben. Wie heisst er mit Vor- und Nachnamen?"),
    hear("A2", "He may take her home, yes. Paulo Pereira. He has a gray beard.", "Er darf sie nach Hause bringen, ja. Paulo Pereira. Er hat einen grauen Bart."),
    say("A2", "Good. We've never met, so I'll ask him for his ID. Does Mia know him well?", "Gut. Wir kennen uns nicht, darum frage ich ihn nach dem Ausweis. Kennt Mia ihn gut?"),
    hear("A2", "Very well, she walks his dog. Could you text me when they leave?", "Sehr gut, sie geht mit seinem Hund spazieren. Könnten Sie mir schreiben, wenn die beiden gehen?"),
    say("A1", "Of course. I'll stay with her until he's here.", "Natürlich. Ich bleibe bei ihr, bis er da ist."),
    hear("A2", "Hello! I'm here for Mia. Can I take her? My car's right outside.", "Guten Tag! Ich komme wegen Mia. Kann ich sie mitnehmen? Mein Auto steht gleich draussen."),
    say("A2", "Hello! Her mother told me about you. May I see your ID first, please?", "Guten Tag! Ihre Mutter hat mir von Ihnen erzählt. Darf ich bitte zuerst Ihren Ausweis sehen?"),
    hear("B1", "It's in the car. Is that really necessary? Mia knows me!", "Der ist im Auto. Ist das wirklich nötig? Mia kennt mich doch!"),
    say("B1", "Yes, I'm afraid so. I don't know you yet, and we do this with everybody.", "Ja, leider schon. Ich kenne Sie noch nicht, und wir machen das bei allen so."),
    hear("A2", "That's a good rule, actually. One minute. Here you go.", "Das ist eigentlich eine gute Regel. Einen Moment. Hier, bitte."),
    say("A2", "Thank you, Mr. Pereira. Here's her jacket, and here's the rabbit. Get well soon, Mia!", "Danke, Herr Pereira. Hier ist ihre Jacke, und hier ist der Hase. Gute Besserung, Mia!"),
  ],
  [
    { id: "doing-now", heard: 1, right: 2, wrong: [4, 8, 12], lesson: "question-word", listen: { word: "doing", means: "machen, tun" } },
    { id: "neighbor", heard: 3, right: 4, wrong: [2, 10, 14], lesson: "word", listen: { word: "neighbor", means: "Nachbar" } },
    { id: "text-me", heard: 7, right: 8, wrong: [2, 6, 10], lesson: "request", listen: { word: "text me", means: "mir schreiben" } },
    { id: "necessary", heard: 11, right: 12, wrong: [2, 6, 14], lesson: "yes-no", listen: { word: "necessary", means: "nötig" } },
  ],
);
