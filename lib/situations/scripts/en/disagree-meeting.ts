import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "disagree-meeting",
  [
    hear("B1", "So, we'll show the new coffee machine at the trade show in March. Everyone on board?", "Also, wir zeigen die neue Kaffeemaschine an der Messe im März. Sind alle dabei?"),
    say("B2", "Can I push back on that? I don't think we're ready.", "Darf ich da widersprechen? Ich glaube, wir sind noch nicht so weit."),
    hear("B2", "We've been at it for a year. What's still missing?", "Wir sind seit einem Jahr dran. Was fehlt denn noch?"),
    say("B2", "Two things. One machine in ten still leaks, and the manual only exists in German.", "Zwei Dinge. Jede zehnte Maschine tropft noch, und die Anleitung gibt es erst auf Deutsch."),
    hear("B2", "With all due respect, nobody at a trade show reads the manual.", "Bei allem Respekt, an einer Messe liest niemand die Anleitung."),
    say("B2", "True, but they will remember a puddle on the floor.", "Stimmt, aber eine Pfütze am Boden bleibt in Erinnerung."),
    hear("B2", "If we wait until fall, the competition gets there first. Is that what you want?", "Wenn wir bis im Herbst warten, ist die Konkurrenz schneller. Willst du das?"),
    say("B2", "No, so let's meet in the middle. We invite ten good customers in March and go public in June.", "Nein, also treffen wir uns in der Mitte. Im März laden wir zehn gute Kunden ein, und im Juni zeigen wir sie allen."),
    hear("B2", "That might actually work. Can you get me a guest list by Monday?", "Das könnte sogar gehen. Bekomme ich bis Montag eine Gästeliste von dir?"),
    say("B2", "Let me get back to you on that. I need to check with sales first.", "Da melde ich mich noch bei dir. Ich muss zuerst beim Verkauf nachfragen."),
    hear("B1", "OK. And while we're at it, what color should the booth be?", "Gut. Und wenn wir schon dabei sind: Welche Farbe soll der Stand haben?"),
    say("B2", "Can we park that? We only have five minutes left.", "Können wir das vertagen? Wir haben nur noch fünf Minuten."),
    hear("B1", "You're right. So, customers in March and the public in June. Any objections?", "Du hast recht. Also: Kunden im März, alle anderen im Juni. Hat jemand etwas dagegen?"),
    say("B1", "None from me. I'll put it in the minutes like that.", "Von mir aus nicht. Ich schreibe es so ins Protokoll."),
  ],
  [
    { id: "missing", heard: 2, right: 3, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "missing", means: "noch fehlen" } },
    { id: "guest-list", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "yes-no", listen: { word: "guest list", means: "Gästeliste" } },
    { id: "color", heard: 10, right: 11, wrong: [3, 5, 13], lesson: "word", listen: { word: "while we're at it", means: "wenn wir schon dabei sind" } },
    { id: "what-you-want", heard: 6, right: 7, wrong: [3, 13, ["negotiation", 11]], lesson: "yes-no", listen: { word: "gets there first", means: "schneller sein, zuvorkommen" } },
  ],
);
