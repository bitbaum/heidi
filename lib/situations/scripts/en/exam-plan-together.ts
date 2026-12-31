import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-plan-together",
  [
    hear("A2", "We're planning an outing for our class. I'd go to the lake. What do you think?", "Wir planen einen Ausflug für unsere Klasse. Ich würde an den See gehen. Was meinst du?"),
    say("A2", "The lake is nice, but it's always full of people. How about the mountains?", "Der See ist schön, aber es hat immer so viele Leute. Wie wäre es mit den Bergen?"),
    hear("A2", "Isn't that too expensive for a big group?", "Ist das nicht zu teuer für eine grosse Gruppe?"),
    say("B1", "Not if we walk up instead of taking the cable car. It's only an hour.", "Nicht, wenn wir hinauflaufen, statt die Bahn zu nehmen. Es ist nur eine Stunde."),
    hear("B1", "But I was looking forward to swimming. What can we do about that?", "Aber ich habe mich aufs Schwimmen gefreut. Was machen wir da?"),
    say("B1", "Then let's find a lake up in the mountains. That way we both get what we want.", "Dann suchen wir doch einen Bergsee. So bekommen wir beide, was wir wollen."),
    hear("A2", "Great idea! And which day is better, Saturday or Sunday?", "Super Idee! Und welcher Tag ist besser, Samstag oder Sonntag?"),
    say("A2", "Saturday doesn't work for me, because I have to work. Is Sunday OK for you?", "Am Samstag geht es bei mir nicht, da muss ich arbeiten. Geht der Sonntag für dich?"),
    hear("A2", "Yes, that's fine. Should we eat at the restaurant up there?", "Ja, das passt. Wollen wir oben im Restaurant essen?"),
    say("A2", "I'd prefer a picnic. Everybody can bring something from their country.", "Ein Picknick wäre mir lieber. Alle können etwas aus ihrem Land mitbringen."),
    hear("B1", "I like that. And what if it rains?", "Das gefällt mir gut. Und wenn es regnet?"),
    say("B1", "Then we'll go a week later. I'll write to everybody on Friday evening.", "Dann gehen wir eine Woche später. Ich schreibe am Freitagabend allen."),
    hear("A2", "Good. What else do we have to do?", "Gut. Was müssen wir sonst noch machen?"),
    say("A2", "I'll look up the trains. Can you make a list for the food?", "Ich schaue die Züge nach. Kannst du eine Liste fürs Essen machen?"),
    hear("A2", "Sure. So it's Sunday, the mountain lake and a picnic. I can't wait!", "Klar. Also Sonntag, Bergsee und Picknick. Ich freue mich!"),
  ],
  [
    { id: "expensive", heard: 2, right: 3, wrong: [7, 9, 13], lesson: "yes-no", listen: { word: "expensive", means: "teuer" } },
    { id: "which-day", heard: 6, right: 7, wrong: [3, 9, 13], lesson: "question-word", listen: { word: "which day", means: "welcher Tag" } },
    { id: "restaurant", heard: 8, right: 9, wrong: [3, 7, 13], lesson: "word", listen: { word: "eat", means: "essen" } },
    { id: "rains", heard: 10, right: 11, wrong: [3, 9, 13], lesson: "word", listen: { word: "rains", means: "es regnet" } },
  ],
);
