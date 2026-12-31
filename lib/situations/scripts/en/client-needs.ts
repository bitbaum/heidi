import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-needs",
  [
    hear("B1", "We need a new website. Ours looks ten years old.", "Wir brauchen eine neue Website. Unsere sieht aus wie vor zehn Jahren."),
    say("B1", "What should the new one do for you that the old one doesn't?", "Was soll die neue können, was die alte nicht kann?"),
    hear("B1", "To be honest, I haven't really thought about that.", "Ehrlich gesagt, habe ich mir das noch gar nicht überlegt."),
    say("B1", "No problem. Who looks at it, and what are they hoping to find?", "Kein Problem, das klären wir. Wer schaut sie an, und was suchen diese Leute?"),
    hear("B1", "Parents, mostly. They call to ask if we have a spot at the daycare.", "Vor allem Eltern. Sie rufen an und fragen, ob in der Kita ein Platz frei ist."),
    say("B1", "How many calls like that do you get in a week?", "Wie viele solche Anrufe bekommen Sie in der Woche?"),
    hear("B1", "Around thirty. My team can hardly get anything else done.", "Etwa dreissig. Mein Team kommt kaum noch zu etwas anderem."),
    say("B2", "So what you're really after is a waiting list that parents can check themselves. Is that right?", "Sie suchen also eigentlich eine Warteliste, die Eltern selbst einsehen können. Stimmt das?"),
    hear("B1", "Yes! Nobody's ever put it like that. What would something like that cost?", "Genau! So hat das noch niemand gesagt. Was würde so etwas kosten?"),
    say("B2", "That depends on how far we take it. Do you have a rough budget in mind?", "Das hängt vom Umfang ab. Haben Sie ein ungefähres Budget im Kopf?"),
    hear("B1", "Fifteen thousand at most, and it has to be live by August. Is that doable?", "Höchstens fünfzehntausend, und im August muss sie laufen. Ist das machbar?"),
    say("B2", "The list and a simple site, yes. Signing up online would have to wait until next year.", "Die Liste und eine einfache Website, ja. Die Anmeldung online müsste bis nächstes Jahr warten."),
    hear("B1", "I can live with that. So what happens next?", "Damit kann ich leben. Und wie geht es jetzt weiter?"),
    say("B1", "I'll send you a quote by Friday: the list, a simple site, ready in August. If you're happy with it, we start the week after.", "Sie bekommen bis Freitag eine Offerte: Liste, einfache Website, fertig im August. Wenn sie Ihnen passt, fangen wir in der Woche darauf an."),
  ],
  [
    { id: "cost", heard: 8, right: 9, wrong: [1, 3, 5], lesson: "word", listen: { word: "cost", means: "kosten" } },
    { id: "doable", heard: 10, right: 11, wrong: [1, 5, 3], lesson: "yes-no", listen: { word: "doable", means: "machbar" } },
    { id: "new-website", heard: 0, right: 1, wrong: [5, 11, ["difficult-feedback", 8]], lesson: "word", listen: { word: "looks ten years old", means: "wie vor zehn Jahren aussehen" } },
  ],
);
