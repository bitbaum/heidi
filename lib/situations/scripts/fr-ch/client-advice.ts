import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-advice",
  [
    hear("B1", "Ma tante m'a laissé soixante mille francs. Sur le compte, ça ne rapporte rien, mais j'ai peur de tout perdre.", "My aunt left me sixty thousand francs. It earns nothing in the account, but I'm afraid of losing everything."),
    say("B1", "C'est une peur normale. Cet argent, vous en aurez besoin pour quoi, et quand ?", "That's a normal fear. What will you need this money for, and when?"),
    hear("B1", "Dans huit ans, ma fille commencera ses études. Et ma voiture ne passera pas l'hiver.", "In eight years my daughter will start university. And my car won't last the winter."),
    say("B1", "Alors on garde dix mille francs sur le compte pour la voiture. On parle seulement du reste.", "Then we keep ten thousand francs in the account for the car. We're only talking about the rest."),
    hear("B1", "D'accord. Et avec le reste, je pourrais perdre combien ?", "All right. And with the rest, how much could I lose?"),
    say("B2", "Dans une mauvaise année, peut-être dix mille francs sur cinquante mille. Vous dormiriez comment, avec ça ?", "In a bad year, perhaps ten thousand francs out of fifty thousand. How would you sleep with that?"),
    hear("B1", "Mal ! Cinq mille, à la rigueur.", "Badly! Five thousand, at a stretch."),
    say("B2", "Voilà une réponse utile. Il y a donc deux possibilités : tout dans un fonds prudent, avec peu d'actions, ou seulement la moitié, et le reste sur un compte bloqué.", "That's a useful answer. So there are two options: everything in a cautious fund with few shares, or only half of it, and the rest in a fixed account."),
    hear("B1", "Et la banque, elle gagne combien là-dessus ?", "And how much does the bank make on that?"),
    say("B1", "Le fonds coûte un pour cent par année, donc cinq cents francs sur cinquante mille. Le compte bloqué ne coûte rien.", "The fund costs one per cent a year, so five hundred francs on fifty thousand. The fixed account costs nothing."),
    hear("B1", "C'est clair. Mais je ne signe rien aujourd'hui, j'en parle d'abord à mon mari.", "That's clear. But I'm not signing anything today, I'll talk to my husband first."),
    say("B1", "Vous faites bien. Emportez ces deux pages : tout y est, les frais aussi.", "You're right to. Take these two pages with you: everything's in there, the fees too."),
    hear("A2", "On pourrait revenir à deux, un soir ?", "Could the two of us come back one evening?"),
    say("A2", "Jeudi prochain, à dix-sept heures trente ? Et notez toutes vos questions d'ici là, même les plus simples.", "Next Thursday at half past five? And write down all your questions by then, even the simplest ones."),
  ],
  [
    { id: "perdre-combien", heard: 4, right: 5, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "perdre", means: "lose" } },
    { id: "la-banque-gagne", heard: 8, right: 9, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "gagne", means: "makes (money)" } },
    { id: "revenir-a-deux", heard: 12, right: 13, wrong: [3, 7, 9], lesson: "yes-no", listen: { word: "revenir", means: "come back" } },
  ],
);
