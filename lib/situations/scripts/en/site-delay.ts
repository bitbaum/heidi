import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-delay",
  [
    say("B1", "Hi Reto, bad news. The windows aren't here. They were supposed to come at eight.", "Hallo Reto, schlechte Nachrichten. Die Fenster sind nicht da. Sie hätten um acht kommen sollen."),
    hear("B1", "It's ten o'clock! Why am I only hearing about this now?", "Es ist zehn Uhr! Warum erfahre ich das erst jetzt?"),
    say("B1", "I wanted to know more first. Their truck broke down, and they have to send another one.", "Ich wollte zuerst mehr wissen. Ihr Lastwagen hatte eine Panne, und sie müssen einen anderen schicken."),
    hear("B1", "And when is that one coming?", "Und wann kommt der?"),
    say("A2", "Tomorrow at seven. It won't work today.", "Morgen um sieben. Heute geht es nicht mehr."),
    hear("B1", "Great. And they say it's going to rain this afternoon. What about the holes in the walls?", "Na toll. Und am Nachmittag soll es regnen. Was ist mit den Löchern in der Wand?"),
    say("A2", "We're covering them with plastic. We'll be done by noon.", "Wir decken sie mit Plastik ab. Bis zum Mittag sind wir fertig."),
    hear("B1", "And after that? I can't pay four people to drink coffee.", "Und danach? Ich kann nicht vier Leute fürs Kaffeetrinken bezahlen."),
    say("B1", "We could do the walls in the basement. The material's there, and it's dry.", "Wir könnten die Wände im Keller machen. Das Material ist da, und es ist trocken."),
    hear("B1", "Good idea. Do you need anything for that?", "Gute Idee. Brauchst du dafür etwas?"),
    say("A2", "Just the big drill from the other site. Can somebody bring it over?", "Nur die grosse Bohrmaschine von der anderen Baustelle. Kann sie jemand herbringen?"),
    hear("B1", "I'll bring it at one. But the painters are coming on Friday. Will you be done by then?", "Ich bringe sie um eins. Aber am Freitag kommen die Maler. Seid ihr bis dann fertig?"),
    say("B1", "With the south side, yes. With the north side, not before Monday.", "Mit der Südseite ja. Mit der Nordseite nicht vor Montag."),
    hear("B1", "Then they'll have to start on the south side. Who's going to tell them?", "Dann müssen sie auf der Südseite anfangen. Wer sagt es ihnen?"),
    say("A2", "I will. I'll call them now, and then I'll text you what they say.", "Ich. Ich rufe sie jetzt an und schreibe dir dann, was sie sagen."),
  ],
  [
    { id: "that-one", heard: 3, right: 4, wrong: [8, 10, 14], lesson: "question-word", listen: { word: "when", means: "wann" } },
    { id: "need-anything", heard: 9, right: 10, wrong: [4, 12, 14], lesson: "yes-no", listen: { word: "need", means: "brauchen" } },
    { id: "painters", heard: 11, right: 12, wrong: [2, 8, 10], lesson: "yes-no", listen: { word: "done", means: "fertig" } },
    { id: "tell-painters", heard: 13, right: 14, wrong: [4, 8, 10], lesson: "question-word", listen: { word: "Who", means: "wer" } },
  ],
);
