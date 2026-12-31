import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "join-club",
  [
    say("A1", "Hi, is this volleyball practice? Can I join in?", "Hallo, ist das hier das Volleyballtraining? Kann ich mitmachen?"),
    hear("A1", "Of course! Have you played before?", "Natürlich! Hast du schon einmal gespielt?"),
    say("A2", "Only at school, and that was fifteen years ago.", "Nur in der Schule, und das ist fünfzehn Jahre her."),
    hear("A2", "No worries, half of us are rusty. What's your name?", "Kein Problem, die Hälfte von uns ist aus der Übung. Wie heisst du?"),
    say("A1", "I'm Robin. I moved to Aarau in August.", "Ich bin Robin. Ich wohne seit August in Aarau."),
    hear("A2", "Welcome, Robin! Did you bring gym shoes?", "Willkommen, Robin! Hast du Hallenschuhe dabei?"),
    say("A1", "Oh no, I only have these. Is that a problem?", "Oh nein, ich habe nur diese hier. Ist das schlimm?"),
    hear("A2", "They leave marks on the floor. We have some extra pairs, though. What size are you?", "Die machen Streifen auf den Boden. Wir haben aber Ersatzschuhe. Welche Grösse hast du?"),
    say("A1", "Forty-one. And how much does it cost to be a member?", "Einundvierzig. Und was kostet es, Mitglied zu sein?"),
    hear("A2", "You can come three times for free. After that it's 180 francs a year.", "Dreimal kannst du gratis kommen. Danach kostet es 180 Franken im Jahr."),
    say("A2", "That's fine. I can't come every Monday, though, because I work shifts.", "Das passt. Aber ich kann nicht jeden Montag kommen, weil ich Schicht arbeite."),
    hear("A2", "Just let us know in the group chat. Do you want me to add you?", "Sag es einfach im Gruppenchat. Soll ich dich hinzufügen?"),
    say("A1", "Yes, please. Here's my number.", "Ja, gern. Hier ist meine Nummer."),
    hear("A2", "Done. We always go for a beer afterward. Are you coming?", "Erledigt. Nachher gehen wir immer noch ein Bier trinken. Kommst du mit?"),
    say("A2", "I'd like that, but just for half an hour. I start at six tomorrow.", "Gern, aber nur eine halbe Stunde. Ich fange morgen um sechs an."),
  ],
  [
    { id: "played", heard: 1, right: 2, wrong: [4, 10, 12], lesson: "yes-no", listen: { word: "before", means: "schon einmal" } },
    { id: "size", heard: 7, right: 8, wrong: [2, 4, 12], lesson: "question-word", listen: { word: "size", means: "Grösse" } },
    { id: "add-you", heard: 11, right: 12, wrong: [2, 4, 8], lesson: "yes-no", listen: { word: "add", means: "hinzufügen" } },
    { id: "coming", heard: 13, right: 14, wrong: [2, 4, 8], lesson: "yes-no", listen: { word: "Are you coming", means: "kommst du mit" } },
  ],
);
