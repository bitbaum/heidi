import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "citizenship-interview",
  [
    hear("B1", "Willkommen bei der Einbürgerungskommission. Warum möchten Sie den Schweizer Pass?", "Welcome to the citizenship committee. Why would you like a Swiss passport?"),
    say("B1", "Ich lebe seit zwölf Jahren hier, und meine Kinder sind hier geboren. Ich möchte nicht nur hier wohnen, sondern auch mitbestimmen.", "I've lived here for twelve years, and my children were born here. I don't just want to live here, I want to have a say too."),
    hear("B1", "Worüber würden Sie denn gern abstimmen?", "What would you like to vote on, then?"),
    say("B1", "Zum Beispiel über das neue Schulhaus. Meine Tochter geht in die dritte Klasse, und ihr Schulzimmer ist viel zu klein.", "For example on the new school building. My daughter is in the third year, and her classroom is much too small."),
    hear("B1", "Sind Sie in einem Verein, oder machen Sie sonst etwas in der Gemeinde?", "Are you in a club, or do you do anything else in the community?"),
    say("B1", "Ja, im Turnverein. Und am Dorffest stehe ich jedes Jahr am Grill.", "Yes, the gymnastics club. And at the village fair I'm at the grill every year."),
    hear("B1", "Und wie kommen Sie mit den Nachbarn aus?", "And how do you get on with your neighbours?"),
    say("B1", "Gut. Frau Ammann giesst unsere Pflanzen, wenn wir weg sind, und ich trage ihr die Einkäufe hinauf.", "Well. Ms Ammann waters our plants when we're away, and I carry her shopping upstairs."),
    hear("B1", "Gab es auch einmal Streit im Haus?", "Has there ever been an argument in the building?"),
    say("B1", "Einmal, wegen der Waschküche. Wir haben zusammen einen neuen Plan gemacht, und seither klappt es.", "Once, about the laundry room. We drew up a new schedule together, and it's worked since then."),
    hear("B1", "Jetzt zur Politik: Wer entscheidet bei uns über das Budget der Gemeinde?", "Now to politics: who decides on the municipality's budget here?"),
    say("B1", "Die Gemeindeversammlung. Im Dezember habe ich als Gast zugehört, das war spannend.", "The municipal assembly. In December I listened as a visitor; it was fascinating."),
    hear("B1", "Und wie viele Mitglieder hat unser Gemeinderat?", "And how many members does our municipal council have?"),
    say("B1", "Das weiss ich leider nicht sicher. Ich glaube, es sind fünf, aber ich schaue es zu Hause nach.", "I'm afraid I'm not sure. I think it's five, but I'll look it up at home."),
    hear("B1", "Fünf stimmt. Danke für das offene Gespräch. Wir schreiben Ihnen in den nächsten Wochen.", "Five is right. Thank you for talking so openly. We'll write to you in the next few weeks."),
  ],
  [
    { id: "abstimmen", heard: 2, right: 3, wrong: [5, 9, 7], lesson: "question-word", listen: { word: "abstimmen", means: "vote" } },
    { id: "verein", heard: 4, right: 5, wrong: [3, 9, 13], lesson: "yes-no", listen: { word: "Verein", means: "club" } },
    { id: "streit", heard: 8, right: 9, wrong: [11, 3, 5], lesson: "yes-no", listen: { word: "Streit", means: "argument" } },
    { id: "budget", heard: 10, right: 11, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "Wer", means: "who" } },
  ],
);
