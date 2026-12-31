import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-hospitality",
  [
    hear("A2", "Hello, I'm Beat Zumstein, the front office manager. Which languages do you speak?", "Guten Tag, ich bin Beat Zumstein und leite die Réception. Welche Sprachen sprechen Sie?"),
    say("A1", "Portuguese, English and some German. I understand more than I can say.", "Portugiesisch, Englisch und etwas Deutsch. Ich verstehe mehr, als ich sagen kann."),
    hear("A2", "Where have you worked with guests before?", "Wo haben Sie schon mit Gästen gearbeitet?"),
    say("A2", "Two summers in a cafe by the lake. I took orders and worked the register.", "Zwei Sommer in einem Café am See. Ich habe Bestellungen aufgenommen und kassiert."),
    hear("A2", "We're busiest on the weekend. Can you work Saturdays and Sundays?", "Am Wochenende haben wir am meisten zu tun. Können Sie samstags und sonntags arbeiten?"),
    say("A2", "Yes, but I'd like one Sunday off a month.", "Ja, aber einen Sonntag im Monat hätte ich gern frei."),
    hear("A2", "We can do that. Now, a guest says his room smells of smoke. What do you tell him?", "Das geht. Jetzt sagt ein Gast, sein Zimmer rieche nach Rauch. Was sagen Sie ihm?"),
    say("A2", "I'm so sorry about that, sir. I'll find you another room right now.", "Das tut mir sehr leid. Ich suche Ihnen sofort ein anderes Zimmer."),
    hear("B1", "And what if we're fully booked that night?", "Und wenn wir an diesem Abend ausgebucht sind?"),
    say("B1", "Then I'd offer him a drink at the bar while we air the room, and check with you.", "Dann biete ich ihm etwas an der Bar an, während wir lüften, und frage bei Ihnen nach."),
    hear("A2", "Exactly right. The early shift starts at six thirty. Can you get here by then?", "Genau richtig. Die Frühschicht beginnt um halb sieben. Kommen Sie bis dann hierher?"),
    say("A2", "Yes, there's a bus at six. And how do you share the tips?", "Ja, um sechs fährt ein Bus. Und wie teilen Sie das Trinkgeld auf?"),
    hear("A2", "It all goes into one pot, and we split it at the end of the month.", "Alles kommt in einen Topf, und Ende Monat teilen wir es auf."),
    say("A2", "That sounds fair. When can I come for a trial shift?", "Das finde ich fair. Wann kann ich zur Probe arbeiten?"),
    hear("A2", "This Saturday, two to eight. You'll be paid, and you can eat with us.", "Diesen Samstag, zwei bis acht. Sie werden bezahlt und können mit uns essen."),
  ],
  [
    { id: "languages", heard: 0, right: 1, wrong: [3, 5, 9], lesson: "question-word", listen: { word: "languages", means: "Sprachen" } },
    { id: "before", heard: 2, right: 3, wrong: [1, 5, 11], lesson: "question-word", listen: { word: "worked with guests", means: "mit Gästen gearbeitet" } },
    { id: "weekends", heard: 4, right: 5, wrong: [1, 3, 7], lesson: "yes-no", listen: { word: "weekend", means: "Wochenende" } },
    { id: "smoke", heard: 6, right: 7, wrong: [1, 5, 11], lesson: "question-word", listen: { word: "smells of smoke", means: "nach Rauch riechen" } },
  ],
);
