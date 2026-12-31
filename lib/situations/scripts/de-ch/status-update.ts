import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "status-update",
  [
    hear("A2", "Hast du kurz Zeit? Wie weit seid ihr mit dem neuen Laden?", "Do you have a minute? How far along are you with the new shop?"),
    say("B1", "Der Boden und das Licht sind fertig. Aber die Eröffnung am Freitag schaffen wir nicht.", "The floor and the lighting are done. But we won't manage the opening on Friday."),
    hear("A2", "Wie bitte? Woran liegt es denn?", "Pardon? What's the reason?"),
    say("B1", "Die Regale stehen noch am Zoll in Basel. Der Lieferant hat es mir erst heute Morgen gesagt.", "The shelves are still at customs in Basel. The supplier only told me this morning."),
    hear("B1", "Und seit wann weisst du, dass es knapp wird?", "And since when have you known it would be tight?"),
    say("B1", "Seit letzter Woche. Ich hätte es dir früher sagen sollen, das war mein Fehler.", "Since last week. I should have told you earlier; that was my mistake."),
    hear("B1", "Ja, das nächste Mal bitte sofort. Was schlägst du jetzt vor?", "Yes, straight away next time, please. What do you suggest now?"),
    say("B1", "Wir eröffnen eine Woche später, am Freitag, 12. März. So haben wir zwei Tage Reserve.", "We open a week later, on Friday, 12 March. That gives us two days in reserve."),
    hear("B1", "Und wenn die Regale dann immer noch nicht da sind?", "And if the shelves still aren't here by then?"),
    say("B1", "Dann mieten wir welche für 900 Franken. Die Offerte habe ich schon.", "Then we'll rent some for 900 francs. I already have the quote."),
    hear("B1", "Gut. Aber die Einladungen sind schon draussen, oder?", "Good. But the invitations have already gone out, haven't they?"),
    say("B1", "Leider ja. Das Mail mit dem neuen Datum geht noch heute an alle 200 Gäste.", "I'm afraid so. The email with the new date is going out to all 200 guests today."),
    hear("A2", "In Ordnung. Halt mich auf dem Laufenden.", "All right. Keep me posted."),
    say("A2", "Mache ich. Am Montag um neun rufe ich dich an, auch wenn es nichts Neues gibt.", "I will. I'll call you on Monday at nine, even if there's no news."),
  ],
  [
    { id: "woran", heard: 2, right: 3, wrong: [13, ["interview-office", 1], ["interview-lead", 7]], lesson: "question-word", listen: { word: "Woran", means: "what's the reason" } },
    { id: "seit-wann", heard: 4, right: 5, wrong: [11, 9, ["interview-hospitality", 2]], lesson: "question-word", listen: { word: "seit wann", means: "since when" } },
    { id: "vorschlag", heard: 6, right: 7, wrong: [3, 5, ["interview-office", 9]], lesson: "question-word", listen: { word: "schlägst", means: "suggest" } },
  ],
);
