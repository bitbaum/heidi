import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-needs",
  [
    say("B1", "Schön, dass Sie da sind, Frau Amstutz. Was möchten Sie verändern?", "Good to see you, Ms Amstutz. What would you like to change?"),
    hear("B1", "Wir brauchen eine neue Website. Unsere sieht uralt aus.", "We need a new website. Ours looks ancient."),
    say("B1", "Was sollen die Leute dort machen können?", "What should people be able to do there?"),
    hear("B1", "Hm. Wir geben Kochkurse, und alle melden sich per Telefon an. Das kostet uns jeden Tag eine Stunde.", "Hm. We run cookery courses, and everybody signs up by phone. It costs us an hour every day."),
    say("B1", "Dann geht es also vor allem um die Anmeldung. Sind die Kurse denn voll?", "So it's mainly about signing up. Are the courses full, then?"),
    hear("B1", "Am Wochenende schon. Unter der Woche bleiben oft fünf Plätze leer.", "At weekends, yes. During the week five places often stay empty."),
    say("B1", "Und wie erfahren die Leute von den freien Plätzen?", "And how do people find out about the free places?"),
    hear("B1", "Eigentlich gar nicht. Das ist wohl das wahre Problem.", "They don't, really. I suppose that's the real problem."),
    say("B1", "Darf ich nach dem Budget fragen? Mit welchem Betrag rechnen Sie?", "May I ask about the budget? What sort of amount do you have in mind?"),
    hear("B1", "Höchstens 8000 Franken. Die letzte Firma wollte das Dreifache.", "8,000 francs at most. The last company wanted three times that."),
    say("B1", "Dafür bekommen Sie einen Kalender mit Anmeldung. Neue Fotos sind dann aber nicht dabei.", "For that you get a calendar with online sign-up. But new photos aren't included."),
    hear("B1", "Die mache ich selbst. Wie geht es jetzt weiter?", "I'll take those myself. What happens next?"),
    say("B1", "Ich fasse zusammen: Kalender, Anmeldung, höchstens 8000 Franken, fertig im Mai. Die Offerte haben Sie bis Freitag.", "Let me sum up: calendar, sign-up, 8,000 francs at most, finished in May. You'll have the quote by Friday."),
    hear("A2", "Genau so. Endlich fragt jemand zuerst nach unseren Kursen!", "Exactly. At last somebody asks about our courses first!"),
  ],
  [
    { id: "wie-weiter", heard: 11, right: 12, wrong: [6, 0, ["interview-tech", 9]], lesson: "question-word", listen: { word: "weiter", means: "next" } },
    { id: "uralt", heard: 1, right: 2, wrong: [10, 6, ["interview-hospitality", 10]], lesson: "request", listen: { word: "Website", means: "website" } },
    { id: "kochkurse", heard: 3, right: 4, wrong: [0, ["interview-tech", 1], ["interview-care", 3]], lesson: "request", listen: { word: "melden sich", means: "sign up" } },
  ],
);
