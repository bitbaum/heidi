import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-deviation",
  [
    say("B1", "It's me, from the scale room. Three samples in a row are over the limit.", "Ich bin es, aus dem Wägeraum. Drei Proben hintereinander liegen über dem Grenzwert."),
    hear("B1", "Which ones, and since when?", "Welche, und seit wann?"),
    say("B1", "Numbers 14, 15 and 16. It started at two thirty, and they're all about two grams too heavy.", "Die Nummern 14, 15 und 16. Es hat um halb drei angefangen, und alle sind etwa zwei Gramm zu schwer."),
    hear("B2", "Could it be the scale? Has it been checked?", "Könnte es an der Waage liegen? Wurde sie geprüft?"),
    say("B2", "Yes, with the test weight, just now. It's exact, so I doubt that it's the scale.", "Ja, gerade eben mit dem Prüfgewicht. Sie stimmt genau, ich glaube also nicht, dass es an ihr liegt."),
    hear("B2", "So what's your guess?", "Und was vermutest du?"),
    say("B2", "The filling machine was restarted at two fifteen. That's a fact. That it's the reason is only a guess.", "Die Abfüllmaschine wurde um Viertel nach zwei neu gestartet. Das ist sicher. Dass es daran liegt, ist nur eine Vermutung."),
    hear("B1", "Good, keep the two apart in the report. Has any of it gone to the warehouse yet?", "Gut, trenn das auch im Bericht. Ist schon etwas davon im Lager?"),
    say("B1", "One pallet. I called them right away, and they've set it aside with a red label.", "Eine Palette. Ich habe sofort angerufen, und sie haben sie mit einem roten Etikett zur Seite gestellt."),
    hear("B1", "Good. And what about the machine?", "Gut. Und was ist mit der Maschine?"),
    say("B1", "It's stopped, and everything since two o'clock is blocked. Can I restart it if the next sample is fine?", "Sie steht, und alles seit zwei Uhr ist gesperrt. Darf ich sie wieder starten, wenn die nächste Probe stimmt?"),
    hear("B2", "No, nothing starts until quality has signed off on it. Who else knows?", "Nein, es läuft nichts, bis die Qualitätssicherung unterschrieben hat. Wer weiss sonst noch davon?"),
    say("B1", "Only you and the warehouse. Should I call quality, or will you do it?", "Nur du und das Lager. Soll ich die Qualitätssicherung anrufen, oder machst du das?"),
    hear("B1", "I'll do it. You write down the times while they're fresh in your mind.", "Ich mache das. Schreib du die Zeiten auf, solange du sie noch im Kopf hast."),
    say("A2", "I'm on it. You'll have the report by three fifteen.", "Bin dabei. Du hast den Bericht um Viertel nach drei."),
  ],
  [
    { id: "which", heard: 1, right: 2, wrong: [4, 8, 12], lesson: "question-word", listen: { word: "since when", means: "seit wann" } },
    { id: "checked", heard: 3, right: 4, wrong: [2, 8, 12], lesson: "yes-no", listen: { word: "checked", means: "geprüft" } },
    { id: "warehouse", heard: 7, right: 8, wrong: [2, 4, 14], lesson: "word", listen: { word: "warehouse", means: "Lager" } },
    { id: "who-knows", heard: 11, right: 12, wrong: [4, 6, 14], lesson: "question-word", listen: { word: "Who else", means: "wer sonst noch" } },
  ],
);
