import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shift-handover",
  [
    hear("A2", "Salut ! Hier, j'avais congé. Tu commences par qui ?", "Hi! I was off yesterday. Who are you starting with?"),
    say("B1", "Par Monsieur Genoud, à la quatre. Il n'a bu que deux verres depuis ce matin, et en se levant, il tenait mal sur ses jambes.", "With Mr Genoud in room four. He's only drunk two glasses since this morning, and when he got up he was unsteady on his legs."),
    hear("A2", "Il est tombé ?", "Did he fall?"),
    say("B1", "Non, je le tenais par le bras. Il s'est rassis, et cinq minutes après, il marchait normalement.", "No, I was holding his arm. He sat down again, and five minutes later he was walking normally."),
    hear("B1", "Et c'est à cause de la chaleur, tu crois ?", "And is it because of the heat, do you think?"),
    say("B1", "Je ne sais pas. J'ai seulement vu qu'il était pâle. L'infirmière est au courant, elle passe à seize heures.", "I don't know. I only saw that he was pale. The nurse knows about it, she's coming by at four."),
    hear("B1", "Et jusque-là, je fais attention à quoi ?", "And until then, what do I watch out for?"),
    say("B1", "Propose-lui souvent à boire, il aime le sirop de framboise. Et reste à côté de lui quand il se lève.", "Offer him something to drink often, he likes raspberry cordial. And stay next to him when he gets up."),
    hear("A2", "C'est noté. Et à la six, comment va Madame Vuille ?", "Got it. And in room six, how is Mrs Vuille?"),
    say("B1", "Elle est inquiète. Son fils devait téléphoner à midi, et il n'a pas appelé. Je lui ai laissé un message à deux heures.", "She's worried. Her son was supposed to phone at noon, and he hasn't called. I left him a message at two."),
    hear("B1", "Et s'il ne rappelle pas ?", "And if he doesn't call back?"),
    say("B1", "Essaie encore une fois vers quatre heures. En attendant, une partie de cartes, ça lui change les idées.", "Try again around four. In the meantime, a game of cards takes her mind off it."),
    hear("A2", "Bonne idée. Le reste est dans le dossier ?", "Good idea. Is the rest in the file?"),
    say("A2", "Oui, tout y est. Je te laisse les clés, bon après-midi !", "Yes, everything's in there. I'll leave you the keys, have a good afternoon!"),
  ],
  [
    { id: "il-est-tombe", heard: 2, right: 3, wrong: [7, 9, 13], lesson: "yes-no", listen: { word: "tombé", means: "fallen" } },
    { id: "attention-a-quoi", heard: 6, right: 7, wrong: [1, 3, 9], lesson: "question-word", listen: { word: "je fais attention", means: "pay attention" } },
    { id: "madame-vuille", heard: 8, right: 9, wrong: [3, 7, 11], lesson: "question-word", listen: { word: "comment", means: "how" } },
    { id: "s-il-ne-rappelle-pas", heard: 10, right: 11, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "rappelle", means: "call back" } },
  ],
);
