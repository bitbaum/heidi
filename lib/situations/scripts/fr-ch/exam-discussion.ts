import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-discussion",
  [
    hear("B2", "Le droit de travailler à la maison, pour tous ceux qui le peuvent : vous êtes pour ou contre ?", "The right to work from home for everybody who can: are you for or against it?"),
    say("B2", "Plutôt pour, et j'ai deux raisons : on perd moins de temps en route, et on est moins souvent dérangé.", "Mostly for, and I have two reasons: you lose less time travelling, and you're disturbed less often."),
    hear("B2", "Moins dérangé ? Moi, avec deux enfants dans la cuisine, je n'écris pas une ligne ! Vous y avez pensé ?", "Disturbed less? With two children in the kitchen I don't write a single line! Have you thought of that?"),
    say("B2", "Sur ce point, vous avez raison : tout le monde n'a pas une pièce calme. C'est pour ça que je parle d'un droit, pas d'une obligation.", "You're right on that point: not everybody has a quiet room. That's why I'm talking about a right, not an obligation."),
    hear("B2", "Et l'équipe ? Un nouveau collègue apprend en regardant les autres. À la maison, il regarde qui ?", "And the team? A new colleague learns by watching the others. Who does he watch at home?"),
    say("B2", "C'est vrai. Alors fixons deux jours communs au bureau. Mon équipe le fait depuis un an, et les nouveaux s'en sortent bien.", "That's true. So let's set two days when everybody is in the office. My team has been doing it for a year, and the new people manage well."),
    hear("B2", "Et la vendeuse, et le maçon ? Eux ne pourront jamais. Vous trouvez ça juste ?", "And the shop assistant, and the bricklayer? They never can. Do you think that's fair?"),
    say("B2", "Pas tout à fait, je l'admets. On pourrait leur offrir autre chose, par exemple plus de choix dans leurs horaires.", "Not entirely, I admit. They could be offered something else, for example more choice in their hours."),
    hear("B2", "Là, je vous suis. Et qui déciderait, en cas de désaccord ?", "I'm with you there. And who would decide if they disagreed?"),
    say("B2", "La direction. Mais si elle dit non, elle devrait expliquer pourquoi, par écrit.", "Management. But if they say no, they should explain why, in writing."),
    hear("B2", "D'accord. Alors, on peut dire qu'on est du même avis sur quoi ?", "All right. So what can we say we agree on?"),
    say("B2", "Sur deux choses : la maison, oui, mais pas toute la semaine, et un avantage pour ceux qui ne peuvent pas en profiter.", "On two things: working from home, yes, but not all week, and some benefit for those who can't do it."),
  ],
  [
    { id: "pour-ou-contre", heard: 0, right: 1, wrong: [5, 9, ["exam-short-talk", 5]], lesson: "question-word", listen: { word: "pour ou contre", means: "for or against" } },
    { id: "c-est-juste", heard: 6, right: 7, wrong: [5, 9, 11], lesson: "yes-no", listen: { word: "juste", means: "fair" } },
    { id: "qui-deciderait", heard: 8, right: 9, wrong: [1, 5, 7], lesson: "question-word", listen: { word: "déciderait", means: "would decide" } },
    { id: "du-meme-avis", heard: 10, right: 11, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "du même avis", means: "of the same opinion" } },
  ],
);
