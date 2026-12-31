import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-care",
  [
    hear("B1", "I see you've worked with people with dementia. What was a normal morning like?", "Ich sehe, Sie haben mit Demenzkranken gearbeitet. Wie sah ein normaler Morgen aus?"),
    say("B1", "I looked after eight residents. I helped them wash and get dressed, without rushing anyone.", "Ich habe acht Bewohnerinnen betreut. Ich half ihnen beim Waschen und Anziehen, ohne jemanden zu hetzen."),
    hear("B1", "Say a resident pushes her plate away and won't eat. What do you do?", "Nehmen wir an, eine Bewohnerin schiebt den Teller weg und will nicht essen. Was tun Sie?"),
    say("B1", "I don't force her. I sit with her, try again later and write it down.", "Ich zwinge sie nicht. Ich setze mich zu ihr, versuche es später noch einmal und schreibe es auf."),
    hear("B1", "And if she refuses two days in a row?", "Und wenn sie zwei Tage hintereinander ablehnt?"),
    say("B1", "Then I'd tell the nurse on duty. She may be in pain, or her dentures may hurt.", "Dann sage ich es der Pflegefachfrau im Dienst. Vielleicht hat die Bewohnerin Schmerzen, oder das Gebiss drückt."),
    hear("B1", "Your diploma is from Porto. Has it been recognized here yet?", "Ihr Diplom ist aus Porto. Ist es hier schon anerkannt?"),
    say("B1", "Not yet. I sent in the papers in May, and they're waiting for one more certificate.", "Noch nicht. Ich habe die Unterlagen im Mai eingereicht, ein Zeugnis fehlt noch."),
    hear("B1", "You could start as a nursing assistant and move up once it's through. How would you feel about that?", "Sie könnten als Pflegehilfe anfangen und aufsteigen, sobald das durch ist. Was halten Sie davon?"),
    say("B1", "That would work for me, as long as the next step is in the contract.", "Das geht für mich, wenn der nächste Schritt im Vertrag steht."),
    hear("B1", "I can do that. We have four night shifts a month. Are nights a problem?", "Das kann ich machen. Wir haben vier Nachtschichten im Monat. Sind die Nächte ein Problem?"),
    say("A2", "No, but I can't do Wednesday nights. I'm alone with my daughter then.", "Nein, nur am Mittwoch geht es nicht. Dann bin ich mit meiner Tochter allein."),
    hear("B1", "We'll plan around that. I'd like you to see the unit before you decide.", "Das planen wir ein. Sehen Sie sich die Abteilung an, bevor Sie sich entscheiden."),
    say("A2", "Yes, please. Could I come for a trial day and meet the team?", "Ja, gern. Könnte ich zum Schnuppern kommen und das Team kennenlernen?"),
    hear("B1", "How about a week from Friday, seven to four? Bring comfortable shoes.", "Wie wäre es mit Freitag in einer Woche, sieben bis vier? Bringen Sie bequeme Schuhe mit."),
  ],
  [
    { id: "wont-eat", heard: 2, right: 3, wrong: [1, 7, 9], lesson: "question-word", listen: { word: "won't eat", means: "nicht essen will" } },
    { id: "two-days", heard: 4, right: 5, wrong: [1, 9, 11], lesson: "word", listen: { word: "two days in a row", means: "zwei Tage hintereinander" } },
    { id: "recognized", heard: 6, right: 7, wrong: [1, 3, 11], lesson: "yes-no", listen: { word: "recognized", means: "anerkannt" } },
    { id: "nights", heard: 10, right: 11, wrong: [1, 3, 5], lesson: "yes-no", listen: { word: "nights", means: "Nächte" } },
  ],
);
