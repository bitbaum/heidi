import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-short-talk",
  [
    hear("B1", "You have two to three minutes. What are you going to talk about?", "Sie haben zwei bis drei Minuten. Worüber sprechen Sie?"),
    say("B1", "About buses and trains. I'll start with a story, then I'll compare two countries and say what I think.", "Über Bus und Bahn. Ich beginne mit einer Geschichte, dann vergleiche ich zwei Länder und sage meine Meinung."),
    hear("B1", "Go ahead, please.", "Bitte, fangen Sie an."),
    say("B1", "In my first week here, I missed my train and thought the day was ruined. The next one came half an hour later.", "In meiner ersten Woche hier habe ich den Zug verpasst und dachte, der Tag sei gelaufen. Eine halbe Stunde später kam der nächste."),
    hear("B1", "And how is it in the other country you know?", "Und wie ist es in dem anderen Land, das Sie kennen?"),
    say("B2", "Where I grew up, the bus leaves when it's full. You wait longer, but you get to know people.", "Wo ich aufgewachsen bin, fährt der Bus, wenn er voll ist. Man wartet länger, lernt aber Leute kennen."),
    hear("B1", "What do you like about the trains here, and what don't you like?", "Was gefällt Ihnen an der Bahn hier und was nicht?"),
    say("B2", "I like that I can plan my day without a car. What I don't like is that a family has to think twice about the price.", "Mir gefällt, dass ich meinen Tag ohne Auto planen kann. Weniger gefällt mir, dass eine Familie wegen des Preises zweimal überlegen muss."),
    hear("B1", "Thank you. How often do you take the train yourself?", "Danke. Wie oft nehmen Sie selbst den Zug?"),
    say("B1", "Four days a week, to work. I read on the way, so it isn't lost time for me.", "An vier Tagen pro Woche, zur Arbeit. Unterwegs lese ich, darum ist es für mich keine verlorene Zeit."),
    hear("B2", "And if you were in charge for a day, what would you change first?", "Und wenn Sie einen Tag lang bestimmen könnten, was würden Sie als Erstes ändern?"),
    say("B2", "I didn't expect that question, so let me think for a second. I'd let everybody under eighteen travel for free.", "Mit dieser Frage habe ich nicht gerechnet, lassen Sie mich kurz nachdenken. Ich würde alle unter achtzehn gratis fahren lassen."),
    hear("B2", "But somebody has to pay for that. Who would it be?", "Aber jemand muss das bezahlen. Wer wäre das?"),
    say("B2", "All of us, through taxes. For me, that would be money well spent, because children who take the train will do so later too.", "Wir alle, über die Steuern. Für mich wäre das gut angelegtes Geld, denn wer als Kind Zug fährt, tut es auch später."),
    hear("B1", "Thank you very much. That's the end of this part.", "Vielen Dank. Dieser Teil ist damit zu Ende."),
  ],
  [
    { id: "topic", heard: 0, right: 1, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "talk about", means: "sprechen über" } },
    { id: "other-country", heard: 4, right: 5, wrong: [1, 9, 13], lesson: "question-word", listen: { word: "the other country", means: "das andere Land" } },
    { id: "how-often", heard: 8, right: 9, wrong: [1, 7, 11], lesson: "question-word", listen: { word: "How often", means: "wie oft" } },
    { id: "change-first", heard: 10, right: 11, wrong: [1, 5, 9], lesson: "word", listen: { word: "in charge", means: "das Sagen haben" } },
  ],
);
