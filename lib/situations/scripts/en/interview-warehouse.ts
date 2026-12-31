import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-warehouse",
  [
    hear("A2", "This is the cold room. It's four degrees in here. Would that bother you?", "Das ist der Kühlraum. Hier sind es vier Grad. Würde Sie das stören?"),
    say("A2", "Not with a good jacket. I worked outside all last winter.", "Mit einer guten Jacke nicht. Letzten Winter habe ich immer draussen gearbeitet."),
    hear("A2", "And which machines can you drive?", "Und welche Geräte können Sie fahren?"),
    say("A2", "The forklift and the pallet jack. I got my forklift license five years ago.", "Den Stapler und den Hubwagen. Den Staplerausweis habe ich seit fünf Jahren."),
    hear("A2", "We have two shifts, five to two and two to eleven. Which one is better for you?", "Wir haben zwei Schichten, fünf bis zwei und zwei bis elf. Welche passt Ihnen besser?"),
    say("A2", "Both are OK. I just can't work late on Tuesdays, because I have a German class.", "Beide gehen. Nur am Dienstag kann ich nicht spät arbeiten, weil ich dann Deutschkurs habe."),
    hear("A2", "No problem. Now, it's ten to two, and a truck full of milk pulls in. What do you do?", "Kein Problem. Nun ist es zehn vor zwei, und ein Lastwagen voll Milch fährt vor. Was machen Sie?"),
    say("B1", "I start unloading, because milk can't wait. Then I show the late shift what's left.", "Ich fange an abzuladen, denn Milch kann nicht warten. Dann zeige ich der Spätschicht, was noch fehlt."),
    hear("B1", "Tell me about a day when your team worked really well together.", "Erzählen Sie mir von einem Tag, an dem Ihr Team richtig gut zusammengearbeitet hat."),
    say("B1", "Just before Easter, two people were sick. We switched jobs every hour, so nobody had to lift all day.", "Kurz vor Ostern waren zwei krank. Wir haben jede Stunde die Arbeit getauscht, damit niemand den ganzen Tag heben musste."),
    hear("A2", "I like that. Do you have any questions about the job?", "Das gefällt mir. Haben Sie Fragen zur Arbeit?"),
    say("A2", "Yes. When do I get the shift schedule?", "Ja. Wann bekomme ich den Schichtplan?"),
    hear("A2", "On the fifteenth, for the whole month after that. And when could you start?", "Am Fünfzehnten, für den ganzen Monat danach. Und wann könnten Sie loslegen?"),
    say("A1", "Next Monday. I don't have a job right now.", "Nächsten Montag. Im Moment habe ich keine Arbeit."),
    hear("A2", "Monday at five it is. I'll find you a really warm jacket.", "Also Montag um fünf. Ich suche Ihnen eine richtig warme Jacke."),
  ],
  [
    { id: "drive", heard: 2, right: 3, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "drive", means: "fahren" } },
    { id: "which-shift", heard: 4, right: 5, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "shifts", means: "Schichten" } },
    { id: "milk", heard: 6, right: 7, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "pulls in", means: "vorfahren, ankommen" } },
    { id: "start", heard: 12, right: 13, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "when", means: "wann" } },
  ],
);
