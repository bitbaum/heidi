import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lab",
  [
    hear("B1", "Vous pesez un produit. Qu'est-ce que vous écrivez, et quand ?", "You weigh a product. What do you write down, and when?"),
    say("B1", "Le poids exact, l'heure, le numéro du lot et mes initiales. Tout de suite, jamais de mémoire à la fin de la journée.", "The exact weight, the time, the batch number and my initials. Straight away, never from memory at the end of the day."),
    hear("B1", "Vous avez rempli la mauvaise ligne. Vous faites quoi ?", "You've filled in the wrong line. What do you do?"),
    say("B1", "Je tire un seul trait, pour qu'on puisse encore lire l'ancien chiffre. J'écris le bon à côté, avec la date et ma signature.", "I draw a single line through it, so the old figure can still be read. I write the right one next to it, with the date and my signature."),
    hear("B1", "Et vous avez déjà eu une erreur plus grave ?", "And have you ever had a more serious mistake?"),
    say("B1", "Oui. J'ai oublié de noter une température. Je l'ai dit dans l'heure, et on a refait une mesure au lieu de jeter tout le lot.", "Yes. I forgot to write down a temperature. I said so within the hour, and we repeated one measurement instead of throwing away the whole batch."),
    hear("B1", "C'est ce qu'on veut entendre. La production tourne jour et nuit. Vous pouvez travailler la nuit ?", "That's what we want to hear. Production runs day and night. Can you work nights?"),
    say("B1", "Oui, si je connais le planning un mois à l'avance. Je dois organiser la garde de ma fille.", "Yes, if I know the schedule a month in advance. I have to arrange childcare for my daughter."),
    hear("B1", "Il sort six semaines avant. Et en zone propre, pas de bague, pas de montre, pas de maquillage. Ça vous dérange ?", "It comes out six weeks ahead. And in the clean area, no rings, no watch, no make-up. Does that bother you?"),
    say("A2", "Non, j'ai l'habitude. Et la formation, elle se passe comment ?", "No, I'm used to it. And how does the training work?"),
    hear("B1", "Quatre semaines avec une collègue expérimentée. Et vous ne signez que ce que vous avez fait vous-même.", "Four weeks with an experienced colleague. And you only sign for what you've done yourself."),
    say("A2", "Ça me convient. Je pourrais voir la salle de production aujourd'hui ?", "That suits me. Could I see the production room today?"),
    hear("A2", "À travers la vitre, oui. Venez, c'est juste à côté.", "Through the window, yes. Come on, it's right next door."),
  ],
  [
    { id: "vous-ecrivez-quoi", heard: 0, right: 1, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "écrivez", means: "write down" } },
    { id: "mauvaise-ligne", heard: 2, right: 3, wrong: [7, 9, 11], lesson: "question-word", listen: { word: "mauvaise", means: "wrong" } },
    { id: "travailler-la-nuit", heard: 6, right: 7, wrong: [1, 3, 5], lesson: "yes-no", listen: { word: "la nuit", means: "at night" } },
    { id: "ca-vous-derange", heard: 8, right: 9, wrong: [1, 3, 5], lesson: "yes-no", listen: { word: "dérange", means: "bothers" } },
  ],
);
