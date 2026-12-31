import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-tech",
  [
    hear("B1", "Tell me about your last project. Pretend I'm not technical.", "Erzählen Sie mir von Ihrem letzten Projekt. Tun Sie so, als wäre ich nicht vom Fach."),
    say("B1", "Doctors' offices were losing hours on the phone. We built a page where patients book for themselves.", "Arztpraxen verloren Stunden am Telefon. Wir haben eine Seite gebaut, auf der die Patienten selbst buchen."),
    hear("B1", "What was your part in it?", "Was war dabei Ihre Aufgabe?"),
    say("B2", "I owned the calendar. My job was to make sure two people could never get the same slot.", "Ich war für den Kalender zuständig. Nie durften zwei Leute denselben Termin bekommen."),
    hear("B2", "Why build that yourselves instead of buying something off the shelf?", "Warum haben Sie das selbst gebaut, statt etwas Fertiges zu kaufen?"),
    say("B2", "We tried two products first. Neither could handle three languages and shared rooms.", "Wir haben zuerst zwei Produkte getestet. Keines kam mit drei Sprachen und geteilten Räumen zurecht."),
    hear("B1", "What went wrong along the way?", "Was ging unterwegs schief?"),
    say("B2", "On the first day, every reminder went out twice. I'd skipped a test to save time.", "Am ersten Tag gingen alle Erinnerungen doppelt raus. Ich hatte einen Test ausgelassen, um Zeit zu sparen."),
    hear("B1", "Ouch. How did you handle it?", "Autsch. Wie sind Sie damit umgegangen?"),
    say("B2", "I switched them off within ten minutes, called the offices and wrote the missing test that evening.", "Ich habe sie nach zehn Minuten abgestellt, die Praxen angerufen und am selben Abend den Test nachgeholt."),
    hear("B2", "Say a colleague leaves twenty comments on your code. How do you take that?", "Angenommen, jemand aus dem Team schreibt zwanzig Kommentare zu Ihrem Code. Wie nehmen Sie das auf?"),
    say("B2", "The first five sting a bit. Then I fix what's right and talk the rest through in person.", "Die ersten fünf tun ein wenig weh. Dann ändere ich, was berechtigt ist, und bespreche den Rest persönlich."),
    hear("B1", "I like that. What would you like to know about us?", "Das gefällt mir. Was möchten Sie über uns wissen?"),
    say("B1", "When something breaks at three in the morning, who gets the call?", "Wenn um drei Uhr nachts etwas ausfällt, wer wird dann angerufen?"),
    hear("B2", "We take turns, one week in six, and you get the time back.", "Wir wechseln uns ab, jede sechste Woche, und Sie können die Zeit kompensieren."),
  ],
  [
    { id: "your-part", heard: 2, right: 3, wrong: [5, 11, 9], lesson: "question-word", listen: { word: "your part", means: "Ihre Aufgabe" } },
    { id: "off-the-shelf", heard: 4, right: 5, wrong: [7, 9, 11], lesson: "question-word", listen: { word: "off the shelf", means: "fertig, ab Stange" } },
    { id: "went-wrong", heard: 6, right: 7, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "went wrong", means: "schiefgehen" } },
    { id: "comments", heard: 10, right: 11, wrong: [3, 5, 1], lesson: "question-word", listen: { word: "take that", means: "das aufnehmen" } },
  ],
);
