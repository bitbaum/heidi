import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-short-talk",
  [
    hear("B1", "Sie haben etwa drei Minuten Zeit. Welches Thema haben Sie gewählt?", "You have about three minutes. Which topic have you chosen?"),
    say("B1", "Bus und Bahn. Zuerst erzähle ich ein Erlebnis, dann vergleiche ich zwei Länder, und am Schluss sage ich meine Meinung.", "Buses and trains. First I'll describe an experience, then I'll compare two countries, and at the end I'll give my opinion."),
    hear("B1", "Gut. Was haben Sie denn erlebt?", "Good. So what was your experience?"),
    say("B1", "In meiner ersten Woche hier ist mir ein Zug vor der Nase weggefahren, auf die Minute pünktlich. Eine halbe Stunde später kam schon der nächste.", "In my first week here a train left right under my nose, punctual to the minute. Half an hour later the next one was already there."),
    hear("B1", "Und wie ist das im anderen Land?", "And what is it like in the other country?"),
    say("B2", "In dem Dorf in Rumänien, aus dem ich komme, fährt der Bus nur zweimal am Tag. Ohne Auto findet man dort kaum Arbeit.", "In the village in Romania that I come from, the bus runs only twice a day. Without a car it's hard to find work there."),
    hear("B1", "Was gefällt Ihnen hier, und was gefällt Ihnen nicht?", "What do you like here, and what don't you like?"),
    say("B2", "Ich schätze, dass die Anschlüsse stimmen. Die Preise finde ich hoch: Für eine Familie ist ein Ausflug mit dem Zug schnell teuer.", "I appreciate that the connections work. I find the prices high: for a family a trip by train soon gets expensive."),
    hear("B1", "Danke, das war klar aufgebaut. Sollten Bus und Bahn gratis sein?", "Thank you, that was clearly structured. Should buses and trains be free?"),
    say("B2", "Ganz gratis nicht, denn jemand muss sie ja bezahlen. Aber für Kinder und Jugendliche wäre ich dafür.", "Not completely free, because somebody has to pay for them. But I'd be in favour of it for children and teenagers."),
    hear("B2", "Und würden Sie Autos in der Stadt verbieten?", "And would you ban cars in the city?"),
    say("B2", "Da muss ich kurz überlegen. Nein, ich glaube nicht: Wer nachts arbeitet, kommt sonst nicht nach Hause.", "I have to think about that for a moment. No, I don't think so: people who work at night couldn't get home otherwise."),
    hear("A2", "Haben Sie selbst ein Auto?", "Do you have a car yourself?"),
    say("B1", "Nein, ich habe ein Velo und ein Halbtaxabo. Damit komme ich überallhin.", "No, I have a bike and a half-fare card. They get me everywhere."),
    hear("B1", "Vielen Dank. Damit ist dieser Teil der Prüfung zu Ende.", "Thank you very much. That's the end of this part of the exam."),
  ],
  [
    { id: "anderes-land", heard: 4, right: 5, wrong: [9, 1, 13], lesson: "question-word", listen: { word: "im anderen Land", means: "in the other country" } },
    { id: "gratis", heard: 8, right: 9, wrong: [5, 3, 1], lesson: "yes-no", listen: { word: "gratis", means: "free of charge" } },
    { id: "verbieten", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "yes-no", listen: { word: "verbieten", means: "ban" } },
    { id: "selbst-auto", heard: 12, right: 13, wrong: [9, 3, 1], lesson: "yes-no", listen: { word: "Auto", means: "car" } },
  ],
);
