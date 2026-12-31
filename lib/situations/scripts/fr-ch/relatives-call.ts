import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "relatives-call",
  [
    hear("B1", "On m'a dit que maman avait glissé hier ! Pourquoi est-ce que personne ne m'a appelée ?", "I've been told Mum slipped yesterday! Why didn't anybody call me?"),
    say("B1", "Vous auriez dû le savoir tout de suite, excusez-nous. Je viens de la voir : elle est au salon et elle joue aux cartes.", "You should have been told right away, we're sorry. I've just seen her: she's in the lounge, playing cards."),
    hear("B1", "Elle joue aux cartes ? Mais elle a mal, ou pas ?", "She's playing cards? But is she in pain or not?"),
    say("B1", "Ce matin, elle a marché à mon bras jusqu'à la salle à manger. Elle m'a dit que son genou tirait un peu.", "This morning she walked to the dining room on my arm. She told me her knee was a bit sore."),
    hear("B1", "Et le médecin, il l'a vue ? Qu'est-ce qu'il a dit ?", "And the doctor, has he seen her? What did he say?"),
    say("B1", "Oui, hier soir. Ce qu'il a constaté, c'est l'infirmière qui peut vous l'expliquer, pas moi.", "Yes, last night. What he found is something the nurse can explain to you, not me."),
    hear("B1", "Et ces nouveaux comprimés ? C'est peut-être à cause d'eux qu'elle a glissé !", "And these new pills? Maybe they're the reason she slipped!"),
    say("B1", "Sur les médicaments, je n'ai pas le droit de vous répondre. Mais je note votre question mot pour mot.", "I'm not allowed to answer you about the medication. But I'll write down your question word for word."),
    hear("B1", "Vous me cachez quelque chose ?", "Are you hiding something from me?"),
    say("B1", "Non. Je vous dis ce que j'ai vu, et je laisse le reste à quelqu'un qui le sait mieux que moi.", "No. I'm telling you what I've seen, and I leave the rest to somebody who knows better than I do."),
    hear("B1", "Alors, cette infirmière, elle me rappelle quand ?", "So when is this nurse going to call me back?"),
    say("A2", "Madame Tornay commence à quatorze heures. Elle vous rappelle avant quinze heures, sur ce numéro.", "Ms Tornay starts at two. She'll call you back before three, on this number."),
    hear("A2", "D'accord, j'attends. Et maman, je peux lui parler maintenant ?", "All right, I'll wait. And Mum, can I talk to her now?"),
    say("A2", "Bien sûr, je lui apporte le téléphone. Un peu de patience, elle est en train de gagner !", "Of course, I'll take her the phone. Be patient for a moment, she's winning!"),
    hear("A2", "Ça, c'est bien elle ! Merci, vraiment.", "That's just like her! Thank you, really."),
  ],
  [
    { id: "elle-a-mal", heard: 2, right: 3, wrong: [7, 11, 13], lesson: "yes-no", listen: { word: "mal", means: "pain" } },
    { id: "cachez", heard: 8, right: 9, wrong: [3, 11, 13], lesson: "yes-no", listen: { word: "cachez", means: "are hiding" } },
    { id: "rappelle-quand", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "quand", means: "when" } },
    { id: "parler-maintenant", heard: 12, right: 13, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "parler", means: "talk" } },
  ],
);
