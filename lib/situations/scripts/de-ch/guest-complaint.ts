import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "guest-complaint",
  [
    hear("B1", "Entschuldigung, über mir wird gefeiert. Es ist elf, und ich muss um fünf aufstehen!", "Excuse me, there's a party going on above me. It's eleven, and I have to get up at five!"),
    say("A2", "Das tut mir sehr leid. In welchem Zimmer sind Sie?", "I'm very sorry about that. Which room are you in?"),
    hear("A2", "Im 214. Was können Sie tun?", "In 214. What can you do?"),
    say("B1", "Ich gehe sofort hinauf und bitte um Ruhe. Oder Sie bekommen gleich ein anderes Zimmer.", "I'll go up right away and ask them to be quiet. Or you can have another room straight away."),
    hear("A2", "Was für ein Zimmer wäre das?", "What kind of room would that be?"),
    say("B1", "Es liegt im vierten Stock auf der Gartenseite und ist ganz ruhig. Es ist aber kleiner als Ihres.", "It's on the fourth floor, on the garden side, and very quiet. But it's smaller than yours."),
    hear("A2", "Muss ich dafür mehr bezahlen?", "Do I have to pay more for it?"),
    say("A2", "Nein, sicher nicht. Das Frühstück schenke ich Ihnen auch.", "No, certainly not. And breakfast is on the house."),
    hear("A2", "Um halb sechs bin ich aber schon weg.", "But by half past five I'll be gone."),
    say("A2", "Dann stelle ich Ihnen ein Sandwich und einen Kaffee an die Réception.", "Then I'll leave you a sandwich and a coffee at the front desk."),
    hear("A2", "Das ist nett. Ich nehme das kleine Zimmer. Hilft mir jemand mit dem Koffer?", "That's kind. I'll take the small room. Can somebody help me with my suitcase?"),
    say("A2", "Ja, den trage ich. Hier ist schon Ihr neuer Schlüssel.", "Yes, I'll carry it. Here's your new key already."),
    hear("A2", "Können Sie mich um fünf wecken?", "Can you wake me at five?"),
    say("B1", "Natürlich, um fünf klingelt Ihr Telefon. Und in zehn Minuten frage ich kurz nach, ob alles gut ist.", "Of course, your phone will ring at five. And in ten minutes I'll check briefly that everything is all right."),
    hear("A2", "Danke. Endlich kann ich schlafen.", "Thank you. At last I can sleep."),
  ],
  [
    { id: "was-fuer-zimmer", heard: 4, right: 5, wrong: [9, 7, 11], lesson: "question-word", listen: { word: "Was für ein", means: "what kind of" } },
    { id: "mehr-bezahlen", heard: 6, right: 7, wrong: [5, 1, ["counter-request", 7]], lesson: "yes-no", listen: { word: "mehr bezahlen", means: "pay more" } },
    { id: "koffer", heard: 10, right: 11, wrong: [5, 9, 1], lesson: "yes-no", listen: { word: "Koffer", means: "suitcase" } },
    { id: "wecken", heard: 12, right: 13, wrong: [5, 1, ["counter-request", 9]], lesson: "request", listen: { word: "wecken", means: "wake" } },
  ],
);
