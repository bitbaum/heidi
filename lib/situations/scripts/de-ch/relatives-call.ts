import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "relatives-call",
  [
    hear("B1", "Hier ist Egli. Meine Mutter ist gestern ausgerutscht, und niemand sagt mir etwas!", "This is Ms Egli. My mother slipped yesterday, and nobody is telling me anything!"),
    say("B1", "Guten Tag, Frau Egli. Ich verstehe, dass Sie sich Sorgen machen. Ich komme gerade von Ihrer Mutter.", "Hello, Ms Egli. I understand that you're worried. I've just come from your mother."),
    hear("B1", "Und? Wie geht es ihr heute?", "And? How is she today?"),
    say("B1", "Sie hat gut gefrühstückt und danach im Garten die Zeitung gelesen. Über Schmerzen hat sie bei mir nicht geklagt.", "She ate a good breakfast and then read the paper in the garden. She didn't complain to me of any pain."),
    hear("B1", "Kann sie denn normal gehen?", "Can she walk normally, though?"),
    say("B1", "Sie geht mit dem Rollator, etwas langsamer als sonst. Das habe ich auch so aufgeschrieben.", "She walks with her walking frame, a little more slowly than usual. I've written that down too."),
    hear("B1", "Bekommt sie jetzt andere Medikamente?", "Is she being given different medication now?"),
    say("B1", "Dazu darf ich Ihnen nichts sagen. Das bespricht unsere Pflegefachfrau mit Ihnen, Frau Sutter.", "I'm not allowed to tell you anything about that. Our nurse, Ms Sutter, will discuss it with you."),
    hear("A2", "Dann geben Sie sie mir bitte!", "Then put me through to her, please!"),
    say("B1", "Sie ist gerade bei einem Bewohner. Wann kann sie Sie zurückrufen?", "She's with a resident at the moment. When can she call you back?"),
    hear("B1", "Ab vier Uhr. Und wenn sie es vergisst?", "From four o'clock. And if she forgets?"),
    say("B1", "Ich schreibe es ihr auf und sage es ihr auch selbst. Sie hören bis halb fünf von ihr.", "I'll write it down for her and tell her myself as well. You'll hear from her by half past four."),
    hear("A2", "Danke. Darf ich heute noch vorbeikommen?", "Thank you. May I still come by today?"),
    say("A2", "Ja, gern, bis acht Uhr ist offen. Ihre Mutter hat heute Morgen von Ihnen erzählt.", "Yes, of course, we're open until eight. Your mother was talking about you this morning."),
    hear("A2", "Das ist schön zu hören. Dann bringe ich ihr Blumen mit.", "That's lovely to hear. Then I'll bring her some flowers."),
  ],
  [
    { id: "normal-gehen", heard: 4, right: 5, wrong: [9, 11, 13], lesson: "yes-no", listen: { word: "gehen", means: "walk" } },
    { id: "medikamente", heard: 6, right: 7, wrong: [5, 11, 13], lesson: "yes-no", listen: { word: "Medikamente", means: "medication" } },
    { id: "vergisst", heard: 10, right: 11, wrong: [5, 7, 3], lesson: "question-word", listen: { word: "vergisst", means: "forgets" } },
    { id: "vorbeikommen", heard: 12, right: 13, wrong: [5, 3, 11], lesson: "request", listen: { word: "vorbeikommen", means: "come by" } },
  ],
);
