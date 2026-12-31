import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unhappy-client",
  [
    hear("B1", "I'm calling about my order. It came a week late, and half of it is missing!", "Ich rufe wegen meiner Bestellung an. Sie kam eine Woche zu spät, und die Hälfte fehlt!"),
    say("B1", "I'm very sorry about that. Can you tell me exactly what arrived?", "Das tut mir wirklich leid. Können Sie mir genau sagen, was angekommen ist?"),
    hear("B1", "Twelve beds and no slats! My first guests arrive on Saturday.", "Zwölf Betten und keine Lattenroste! Am Samstag kommen meine ersten Gäste."),
    say("B1", "I can see how urgent this is. Do you have the order number there?", "Ich verstehe, wie dringend das ist. Haben Sie die Bestellnummer zur Hand?"),
    hear("B1", "Five oh eight one. And you're the fourth person I'm telling this to.", "Fünf, null, acht, eins. Und Sie sind schon die vierte Person, der ich das erzähle."),
    say("B2", "That shouldn't have happened. From now on, you'll deal with me and nobody else.", "Das hätte nicht passieren dürfen. Ab jetzt haben Sie nur noch mit mir zu tun."),
    hear("B2", "That's all well and good, but whose fault is it?", "Schön und gut, aber wer ist denn schuld?"),
    say("B2", "I don't know yet, and I will find out. But first I want to save your Saturday.", "Das weiss ich noch nicht, ich gehe der Sache nach. Zuerst möchte ich Ihren Samstag retten."),
    hear("B2", "I'm this close to going to another company. When will I get the slats?", "Ich bin kurz davor, zu einer anderen Firma zu gehen. Wann bekomme ich die Lattenroste?"),
    say("B1", "On Thursday before noon. They're in our warehouse in Olten, and I've just booked the driver.", "Am Donnerstag vor dem Mittag. Sie liegen in unserem Lager in Olten, und der Fahrer ist gerade gebucht."),
    hear("B1", "And who's going to put twelve beds together in a day and a half?", "Und wer baut zwölf Betten in anderthalb Tagen zusammen?"),
    say("B2", "We'll send two people to help, free of charge. And I'll take ten percent off your bill.", "Wir schicken Ihnen gratis zwei Leute. Und ich ziehe zehn Prozent von der Rechnung ab."),
    hear("B1", "Well, that's something. Can I count on that?", "Na ja, immerhin. Kann ich mich darauf verlassen?"),
    say("B1", "You can. I'll call you on Wednesday at four with the driver's name and the exact time.", "Ja, das können Sie. Ich rufe Sie am Mittwoch um vier an, mit dem Namen des Fahrers und der genauen Zeit."),
    hear("A2", "All right. I'll be waiting by the phone.", "In Ordnung. Ich warte am Telefon."),
  ],
  [
    { id: "fault", heard: 6, right: 7, wrong: [1, 3, 13], lesson: "word", listen: { word: "fault", means: "Schuld" } },
    { id: "get-slats", heard: 8, right: 9, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "When", means: "wann" } },
    { id: "who-builds", heard: 10, right: 11, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "together", means: "zusammen" } },
    { id: "count-on", heard: 12, right: 13, wrong: [1, 3, 9], lesson: "yes-no", listen: { word: "count on", means: "sich verlassen auf" } },
  ],
);
