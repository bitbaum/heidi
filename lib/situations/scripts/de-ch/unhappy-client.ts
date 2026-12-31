import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unhappy-client",
  [
    hear("B1", "Wenger, Hotel Alpenrose. Jetzt reicht es mir! Die Betten kamen vier Tage zu spät.", "Wenger, Hotel Alpenrose. I've had enough! The beds came four days late."),
    say("A2", "Das ist wirklich ärgerlich, Herr Wenger. Erzählen Sie mir bitte alles der Reihe nach.", "That really is annoying, Mr Wenger. Please tell me everything from the beginning."),
    hear("B1", "Bei zwei Betten fehlt der Lattenrost! Am Samstag kommen Gäste, und ich kann die Zimmer nicht vermieten.", "Two of the beds have no slatted base! Guests are coming on Saturday, and I can't let the rooms."),
    say("B1", "Ich verstehe Ihren Ärger, und es tut mir leid. Um welche Zimmer geht es?", "I understand why you're angry, and I'm sorry. Which rooms is it about?"),
    hear("B1", "Um die 11 und die 12. Wer ist eigentlich schuld daran?", "Number 11 and number 12. Whose fault is it, anyway?"),
    say("B2", "Das kläre ich noch mit der Spedition. Zuerst möchte ich, dass Sie am Samstag alle Zimmer haben.", "I still have to clear that up with the carrier. First I want you to have all your rooms on Saturday."),
    hear("B1", "Und wie wollen Sie das schaffen?", "And how do you intend to manage that?"),
    say("B1", "Zwei Lattenroste haben wir an Lager. Unser Fahrer bringt sie Ihnen am Donnerstag vor dem Mittag.", "We have two slatted bases in stock. Our driver will bring them to you on Thursday before noon."),
    hear("B1", "So etwas habe ich letzte Woche auch gehört. Warum soll ich Ihnen glauben?", "I heard something like that last week too. Why should I believe you?"),
    say("B1", "Sie bekommen in zehn Minuten ein Mail mit der Uhrzeit und meiner direkten Nummer.", "In ten minutes you'll get an email with the time and my direct number."),
    hear("B2", "Und der Preis? Nach so einer Lieferung zahle ich sicher nicht alles.", "And the price? After a delivery like that I'm certainly not paying the full amount."),
    say("B2", "Die Lieferkosten von 180 Franken streiche ich Ihnen. Über mehr muss ich zuerst mit meiner Chefin reden.", "I'll take off the 180 francs for delivery. For anything more I have to speak to my boss first."),
    hear("B1", "Na gut. Aber wenn am Donnerstag nichts kommt, bestelle ich bei einer anderen Firma.", "All right. But if nothing comes on Thursday, I'll order from another company."),
    say("B1", "Das verstehe ich. Ich rufe Sie am Donnerstag um zwei an und frage, ob alles passt.", "I understand. I'll call you on Thursday at two and ask whether everything is right."),
  ],
  [
    { id: "schuld", heard: 4, right: 5, wrong: [7, 13, 11], lesson: "question-word", listen: { word: "schuld", means: "at fault" } },
    { id: "wie-schaffen", heard: 6, right: 7, wrong: [11, 3, ["interview-trade", 14]], lesson: "question-word", listen: { word: "schaffen", means: "manage" } },
    { id: "glauben", heard: 8, right: 9, wrong: [11, 5, ["disagree-meeting", 9]], lesson: "question-word", listen: { word: "glauben", means: "believe" } },
    { id: "preis", heard: 10, right: 11, wrong: [13, 7, ["interview-office", 5]], lesson: "question-word", listen: { word: "Preis", means: "price" } },
  ],
);
