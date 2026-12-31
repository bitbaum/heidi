import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-safety",
  [
    hear("A2", "Salut ! Avant d'entrer : lunettes, blouse, gants. Tu as déjà tout ?", "Hi! Before you go in: goggles, lab coat, gloves. Have you got everything?"),
    say("A2", "Les gants, oui. Les lunettes, je les mets aussi pour cinq minutes ?", "The gloves, yes. Do I wear the goggles even for five minutes?"),
    hear("B1", "Même pour dix secondes. Ici, la douche oculaire, là-bas, les absorbants, et derrière, la sortie de secours.", "Even for ten seconds. Here's the eyewash, over there the absorbent pads, and behind that the emergency exit."),
    say("A2", "Attends, tu parles trop vite pour moi. La douche quoi ?", "Wait, you're talking too fast for me. The what wash?"),
    hear("B1", "Oculaire, pour les yeux. Si tu reçois une goutte, tu rinces tout de suite et longtemps, et quelqu'un appelle les secours.", "Eyewash, for your eyes. If you get a drop in them, you rinse right away and for a long time, and somebody calls for help."),
    say("A2", "D'accord : d'abord rincer. Et ma bouteille d'eau, je peux la garder ?", "OK: rinse first. And my water bottle, can I keep it with me?"),
    hear("A2", "Non, rien à boire et rien à manger ici. Même pas un chewing-gum.", "No, nothing to drink and nothing to eat in here. Not even chewing gum."),
    say("A2", "Attention, un flacon s'est renversé ! Ça coule sur la table.", "Watch out, a bottle has tipped over! It's running across the table."),
    hear("A2", "Ne touche à rien. Qu'est-ce que tu fais en premier ?", "Don't touch anything. What do you do first?"),
    say("B1", "Je recule et j'avertis les autres. Je n'essaie pas de nettoyer sans toi.", "I step back and warn the others. I don't try to clean it up without you."),
    hear("A2", "Très bien. Et sur l'étiquette, tu vois quel symbole ?", "Very good. And what symbol can you see on the label?"),
    say("B1", "Un losange rouge avec une flamme. Le nom, je n'arrive pas à le lire d'ici.", "A red diamond with a flame. I can't read the name from here."),
    hear("B1", "Alors on sort tous, et j'appelle la responsable de la sécurité. C'est elle qui décide avec quoi on nettoie.", "Then we all go out, and I'll call the safety officer. She decides what we clean it up with."),
    say("A2", "Compris. Et mes gants, je les jette où ?", "Got it. And where do I throw my gloves away?"),
    hear("A2", "Dans le bidon jaune, jamais à la poubelle. Bravo, pour un premier matin, tu as bien réagi !", "In the yellow drum, never in the bin. Well done, you reacted well for a first morning!"),
  ],
  [
    { id: "tu-as-tout", heard: 0, right: 1, wrong: [7, 9, 11], lesson: "yes-no", listen: { word: "lunettes", means: "goggles" } },
    { id: "en-premier", heard: 8, right: 9, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "en premier", means: "first of all" } },
    { id: "quel-symbole", heard: 10, right: 11, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "symbole", means: "symbol" } },
  ],
);
