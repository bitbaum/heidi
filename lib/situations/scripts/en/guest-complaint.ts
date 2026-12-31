import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "guest-complaint",
  [
    hear("B1", "I can't sleep! There's a party right above my room, and I have to get up at five.", "Ich kann nicht schlafen! Über meinem Zimmer ist eine Party, und ich muss um fünf aufstehen."),
    say("A2", "I'm very sorry. That's the last thing you need. Which room are you in?", "Das tut mir sehr leid. Das ist das Letzte, was Sie brauchen. In welchem Zimmer sind Sie?"),
    hear("A2", "Two oh six. I knocked on their door, and they just laughed. What are you going to do?", "Zweihundertsechs. Ich habe bei ihnen geklopft, und sie haben nur gelacht. Was machen Sie jetzt?"),
    say("B1", "I'll go up right now and stop the music. You shouldn't have to do that yourself.", "Ich gehe sofort hinauf und stelle die Musik ab. Das sollten Sie nicht selbst machen müssen."),
    hear("B1", "And if it starts again in an hour?", "Und wenn es in einer Stunde wieder losgeht?"),
    say("B1", "There's another option. I have a quiet room at the back, but it's smaller than yours.", "Es gibt noch eine andere Möglichkeit. Ich habe ein ruhiges Zimmer nach hinten, aber es ist kleiner als Ihres."),
    hear("A2", "How much smaller? And would it cost extra?", "Wie viel kleiner? Und kostet das extra?"),
    say("A2", "It has a single bed and a shower, but no bath. And no, you'd pay less.", "Es hat ein Einzelbett und eine Dusche, aber kein Bad. Und nein, Sie würden weniger bezahlen."),
    hear("B1", "All my things are unpacked. I really don't feel like carrying bags now.", "Ich habe alles ausgepackt. Ich mag jetzt wirklich keine Koffer schleppen."),
    say("B1", "I'll carry them for you. Or I talk to the people upstairs first, and we see. It's up to you.", "Ich trage sie Ihnen. Oder ich rede zuerst mit den Leuten oben, und wir schauen weiter. Entscheiden Sie."),
    hear("A2", "No, I'll take the other room. I just want to sleep.", "Nein, ich nehme das andere Zimmer. Ich will nur noch schlafen."),
    say("A2", "Of course. Here's the key for one twelve. Should I wake you up at five?", "Natürlich. Hier ist der Schlüssel für das Zimmer 112. Soll ich Sie um fünf wecken?"),
    hear("A2", "Ten to five, please. Is there any coffee at that hour?", "Um zehn vor fünf, bitte. Gibt es um diese Zeit schon Kaffee?"),
    say("A2", "Breakfast isn't open yet, but I'll make you a coffee and a sandwich to go.", "Das Frühstück ist noch nicht offen, aber ich mache Ihnen einen Kaffee und ein Sandwich zum Mitnehmen."),
    hear("A2", "That's kind of you. Good night, or what's left of it!", "Das ist lieb von Ihnen. Gute Nacht, oder was davon noch übrig ist!"),
  ],
  [
    { id: "going-to-do", heard: 2, right: 3, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "going to do", means: "tun werden, vorhaben" } },
    { id: "starts-again", heard: 4, right: 5, wrong: [1, 7, 13], lesson: "word", listen: { word: "starts again", means: "fängt wieder an" } },
    { id: "extra", heard: 6, right: 7, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "cost extra", means: "extra kosten" } },
    { id: "coffee", heard: 12, right: 13, wrong: [1, 5, 7], lesson: "yes-no", listen: { word: "at that hour", means: "um diese Zeit" } },
  ],
);
