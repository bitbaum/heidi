import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-safety",
  [
    hear("A2", "Bonjour, moi, c'est Carole, la contremaîtresse. Casque, gilet, chaussures : tu as tout ?", "Hello, I'm Carole, the forewoman. Helmet, vest, boots: have you got everything?"),
    say("A2", "Bonjour Carole. Oui, tout est là. Je commence où ?", "Hello Carole. Yes, it's all here. Where do I start?"),
    hear("B1", "D'abord, les règles. Tu ne montes sur l'échafaudage que s'il y a une fiche verte, en bas.", "First, the rules. You only go up on the scaffolding if there's a green card at the bottom."),
    say("A2", "Une fiche verte, d'accord. Et si elle est rouge ?", "A green card, OK. And if it's red?"),
    hear("B1", "Alors personne ne monte, même pas moi. Et si tu entends la sirène, tu vas au point de rassemblement. Tout est clair ?", "Then nobody goes up, not even me. And if you hear the siren, you go to the assembly point. Is that all clear?"),
    say("A2", "Pas tout. « Rassemblement », qu'est-ce que ça veut dire ?", "Not everything. “Assembly”, what does that mean?"),
    hear("A2", "C'est là où tout le monde se retrouve. Tu vois le panneau vert, à l'entrée ?", "It's where everybody meets. Can you see the green sign, by the entrance?"),
    say("A2", "Oui, à côté du portail. Et derrière la barrière rouge, on peut passer ?", "Yes, next to the gate. And can we walk behind the red barrier?"),
    hear("A2", "Non, jamais. Là, c'est la grue qui travaille. Autre chose ?", "No, never. That's where the crane is working. Anything else?"),
    say("B1", "Oui, regarde : au deuxième étage, côté rue, il manque une planche.", "Yes, look: on the second floor, on the street side, there's a board missing."),
    hear("B1", "Mince, c'est vrai. Hier soir, elle y était encore. J'appelle les monteurs.", "Damn, you're right. It was still there last night. I'll call the scaffolders."),
    say("A2", "Et moi, qu'est-ce que je fais en attendant ?", "And what do I do in the meantime?"),
    hear("B1", "Tu restes en bas, et tu ne laisses monter personne. Si quelqu'un veut passer quand même, tu dis quoi ?", "You stay down here and don't let anybody up. If somebody wants to go up anyway, what do you say?"),
    say("A2", "Que c'est fermé, et qu'il doit d'abord te parler.", "That it's closed, and that he has to talk to you first."),
    hear("A2", "Parfait. Toi, tu as l'œil !", "Perfect. You've got a good eye!"),
  ],
  [
    { id: "tout-est-clair", heard: 4, right: 5, wrong: [7, 11, 13], lesson: "yes-no", listen: { word: "clair", means: "clear" } },
    { id: "le-panneau-vert", heard: 6, right: 7, wrong: [3, 11, 13], lesson: "yes-no", listen: { word: "panneau", means: "sign" } },
    { id: "tu-dis-quoi", heard: 12, right: 13, wrong: [3, 7, 11], lesson: "question-word", listen: { word: "dis", means: "say" } },
  ],
);
