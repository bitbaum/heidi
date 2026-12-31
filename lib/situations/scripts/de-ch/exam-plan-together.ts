import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-plan-together",
  [
    say("A2", "Wir planen also einen Ausflug für unseren Deutschkurs. Wohin möchtest du?", "So we're planning an outing for our German class. Where would you like to go?"),
    hear("A2", "Ich bin für den See. Da können wir baden und grillieren. Was meinst du?", "I'm for the lake. We can swim and have a barbecue there. What do you think?"),
    say("B1", "Nicht alle können schwimmen. Ich würde lieber in die Berge fahren, dort ist es im Juni nicht so heiss.", "Not everybody can swim. I'd rather go to the mountains; it's not so hot there in June."),
    hear("A2", "Aber Olga hat Probleme mit dem Knie. Sie kann nicht lange wandern.", "But Olga has trouble with her knee. She can't hike for long."),
    say("B1", "Stimmt. Wie wäre es mit einem Berg mit Seilbahn und einem kleinen See oben?", "That's true. How about a mountain with a cable car and a small lake at the top?"),
    hear("A2", "Super, dann sind alle zufrieden! An welchem Tag?", "Great, then everybody is happy! On which day?"),
    say("A2", "Ich schlage Samstag vor. Da haben die meisten frei.", "I suggest Saturday. Most people are off then."),
    hear("A2", "Am Samstag arbeite ich leider. Geht auch der Sonntag?", "I'm working on Saturday, I'm afraid. Would Sunday be all right too?"),
    say("A2", "Ja, gut. Treffen wir uns um neun am Bahnhof?", "Yes, fine. Shall we meet at nine at the station?"),
    hear("A2", "Einverstanden. Essen wir im Restaurant oder machen wir ein Picknick?", "Agreed. Shall we eat in a restaurant or have a picnic?"),
    say("A2", "Ein Picknick ist billiger. Alle bringen etwas aus ihrem Land mit.", "A picnic is cheaper. Everybody brings something from their country."),
    hear("A2", "Schöne Idee! Wer macht was?", "Lovely idea! Who does what?"),
    say("A2", "Ich schaue, was die Billette kosten. Schreibst du allen eine Nachricht?", "I'll look up what the tickets cost. Will you write everybody a message?"),
    hear("A2", "Ja, mache ich. Und wenn es regnet?", "Yes, I'll do that. And if it rains?"),
    say("A2", "Dann gehen wir eine Woche später.", "Then we'll go a week later."),
  ],
  [
    { id: "sonntag", heard: 7, right: 8, wrong: [10, 12, 4], lesson: "yes-no", listen: { word: "Sonntag", means: "Sunday" } },
    { id: "picknick", heard: 9, right: 10, wrong: [6, 4, 12], lesson: "question-word", listen: { word: "Picknick", means: "picnic" } },
    { id: "wer-was", heard: 11, right: 12, wrong: [14, 6, 2], lesson: "question-word", listen: { word: "Wer macht was", means: "who does what" } },
    { id: "regnet", heard: 13, right: 14, wrong: [10, 6, 12], lesson: "question-word", listen: { word: "regnet", means: "rains" } },
  ],
);
