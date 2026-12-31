import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-pain",
  [
    say("A2", "Vous êtes toute pâle, Madame Grandjean. Qu'est-ce qui ne va pas ?", "You're very pale, Mrs Grandjean. What's wrong?"),
    hear("A2", "Ça va aller. Vous avez déjà tellement de travail, non ?", "I'll be fine. You've got so much work already, haven't you?"),
    say("A2", "Pour vous, j'ai le temps. Vous avez mal quelque part ?", "I have time for you. Does it hurt somewhere?"),
    hear("A2", "Un peu au ventre. C'est comme ça depuis minuit.", "My stomach, a little. It's been like that since midnight."),
    say("A2", "Montrez-moi avec un doigt : où exactement ?", "Show me with one finger: where exactly?"),
    hear("B1", "Là, en bas à droite. Vous n'allez quand même pas déranger le médecin pour ça ?", "There, low down on the right. You're not going to bother the doctor for that, are you?"),
    say("B1", "Si, c'est justement son travail. Et c'est fort comment ? Zéro, ce n'est rien, dix, c'est insupportable.", "Yes, that's exactly what he's there for. And how strong is it? Zero is nothing, ten is unbearable."),
    hear("B1", "Quatre… Non, sept, si je suis honnête. Je peux boire un thé, pour que ça passe ?", "Four… No, seven, if I'm honest. Can I drink some tea to make it go away?"),
    say("B1", "Attendez encore un peu, je demande d'abord à l'infirmière. Et quand vous bougez, c'est pire ?", "Wait a little longer, I'll ask the nurse first. And when you move, is it worse?"),
    hear("B1", "Oui, et quand je tousse aussi. Couchée sur le côté, ça va. C'est grave, vous croyez ?", "Yes, and when I cough too. Lying on my side is all right. Is it serious, do you think?"),
    say("B1", "Je ne peux pas vous le dire, alors je préfère qu'on regarde tout de suite. Vous avez bien fait de m'en parler.", "I can't tell you, so I'd rather we had a look right away. You were right to tell me about it."),
    hear("A2", "Vous me laissez seule longtemps ?", "Will you leave me alone for long?"),
    say("A2", "Cinq minutes, et je reviens avec l'infirmière. La sonnette est là, dans votre main.", "Five minutes, and I'll be back with the nurse. The bell is there, in your hand."),
    hear("A2", "Merci. Je n'osais pas sonner, cette nuit.", "Thank you. I didn't dare ring last night."),
  ],
  [
    { id: "deranger-le-medecin", heard: 5, right: 6, wrong: [0, 2, 4], lesson: "yes-no", listen: { word: "déranger", means: "to bother" } },
    { id: "un-the", heard: 7, right: 8, wrong: [2, 4, 6], lesson: "yes-no", listen: { word: "thé", means: "tea" } },
    { id: "c-est-grave", heard: 9, right: 10, wrong: [0, 2, 4], lesson: "yes-no", listen: { word: "grave", means: "serious" } },
    { id: "seule-longtemps", heard: 11, right: 12, wrong: [0, 4, 6], lesson: "yes-no", listen: { word: "longtemps", means: "for long" } },
  ],
);
