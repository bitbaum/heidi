import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lab",
  [
    hear("B1", "Sie lesen auf der Waage 4,98 Gramm ab. Was machen Sie als Nächstes?", "You read 4.98 grams on the scales. What do you do next?"),
    say("B1", "Ich schreibe den Wert sofort ins Protokoll, mit Uhrzeit und Kürzel. Nie zuerst auf einen Zettel.", "I write the value in the record at once, with the time and my initials. Never on a slip of paper first."),
    hear("B1", "Und wenn Sie sich verschreiben?", "And if you write down the wrong thing?"),
    say("B1", "Ich streiche die Zahl so durch, dass man sie noch lesen kann. Daneben schreibe ich den richtigen Wert, das Datum und den Grund.", "I cross the number out so that it can still be read. Next to it I write the right value, the date and the reason."),
    hear("B2", "Haben Sie schon einmal einen Fehler erst am nächsten Tag bemerkt?", "Have you ever noticed a mistake only the next day?"),
    say("B2", "Ja, in der Molkerei. Eine Probe von mir war falsch beschriftet. Ich habe es gemeldet, und wir haben alles neu gemessen.", "Yes, at the dairy. One of my samples was labelled wrongly. I reported it, and we measured everything again."),
    hear("B1", "Hatten Sie keine Angst, das zu sagen?", "Weren't you afraid to say so?"),
    say("B2", "Doch, ein wenig. Aber eine falsche Probe im Lager ist schlimmer als zehn peinliche Minuten.", "I was, a little. But a wrong sample in the warehouse is worse than ten embarrassing minutes."),
    hear("B1", "Bei uns tragen Sie eine Haube, einen Overall und zwei Paar Handschuhe. Kennen Sie das?", "Here you wear a hairnet, overalls and two pairs of gloves. Are you used to that?"),
    say("B1", "Haube und Stiefel, ja, Handschuhe nur ein Paar. Uhr und Schmuck lasse ich schon lange zu Hause.", "Hairnet and boots, yes, but only one pair of gloves. I've been leaving my watch and jewellery at home for a long time."),
    hear("B1", "Wir arbeiten in drei Schichten, auch in der Nacht. Geht das für Sie?", "We work in three shifts, at night too. Is that all right for you?"),
    say("B1", "Ja, wenn ich den Plan einen Monat vorher habe. Wie viele Nächte sind es am Stück?", "Yes, if I have the schedule a month ahead. How many nights in a row is it?"),
    hear("B1", "Höchstens vier. Danach haben Sie drei Tage frei.", "Four at most. After that you have three days off."),
    say("B1", "Das passt für mich. Und wie lange dauert die Einarbeitung?", "That suits me. And how long does the training period last?"),
    hear("B1", "Acht Wochen. Selbständig arbeiten Sie erst, wenn Ihre Ausbildnerin unterschrieben hat.", "Eight weeks. You only work independently once your trainer has signed."),
  ],
  [
    { id: "naechstes", heard: 0, right: 1, wrong: [13, 9, 5], lesson: "question-word", listen: { word: "als Nächstes", means: "as the next thing" } },
    { id: "verschreiben", heard: 2, right: 3, wrong: [11, 13, 9], lesson: "question-word", listen: { word: "verschreiben", means: "make a mistake in writing" } },
    { id: "angst", heard: 6, right: 7, wrong: [1, 13, 3], lesson: "yes-no", listen: { word: "Angst", means: "fear" } },
    { id: "schichten", heard: 10, right: 11, wrong: [3, 1, 9], lesson: "yes-no", listen: { word: "Schichten", means: "shifts" } },
  ],
);
