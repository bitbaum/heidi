import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-needs",
  [
    hear("B1", "Voilà, il nous faudrait un nouveau site. Le nôtre a dix ans.", "Well, we need a new website. Ours is ten years old."),
    say("B1", "Avant de parler du site : qu'est-ce qui devrait changer pour vous, une fois qu'il est en ligne ?", "Before we talk about the website: what should change for you once it's online?"),
    hear("B1", "Bonne question. Franchement, je ne sais pas trop. On a une menuiserie, on fait des escaliers.", "Good question. To be honest, I'm not quite sure. We're a joinery, we make staircases."),
    say("B1", "Comment est-ce que les gens vous trouvent aujourd'hui ?", "How do people find you at the moment?"),
    hear("B1", "Par le bouche-à-oreille, et du travail, on en a. Ce qui nous manque, ce sont des apprentis.", "By word of mouth, and we have plenty of work. What we're short of is apprentices."),
    say("B1", "Si je comprends bien, le site doit surtout parler aux jeunes et à leurs parents ?", "If I understand correctly, the website should speak above all to young people and their parents?"),
    hear("B1", "Tiens, oui. Je n'y avais jamais pensé comme ça.", "Now that you say it, yes. I'd never thought of it like that."),
    say("B1", "Et quel budget est-ce que vous avez prévu ? Même un ordre de grandeur m'aide.", "And what budget do you have in mind? Even a rough figure helps me."),
    hear("B1", "C'est que… mon beau-frère nous le ferait pour cinq cents francs.", "The thing is… my brother-in-law would do it for five hundred francs."),
    say("B2", "Pour ce prix-là, vous aurez un site, mais pas d'apprentis. Pour moi, c'est entre six et huit mille francs.", "At that price you'll get a website, but no apprentices. I'd say between six and eight thousand francs."),
    hear("B1", "C'est une somme. On pourrait commencer plus petit ?", "That's a lot of money. Could we start smaller?"),
    say("B1", "Oui. D'abord une seule page sur l'apprentissage, avec un petit film dans l'atelier. Le reste après l'été.", "Yes. First a single page about the apprenticeship, with a short film in the workshop. The rest after the summer."),
    hear("B1", "Ça me plaît. Et la suite, ça se passe comment ?", "I like that. And what happens next?"),
    say("B1", "Je résume : une page, un film, trois mille francs au maximum, en ligne avant Pâques. Vous avez mon offre vendredi.", "To sum up: one page, one film, three thousand francs at most, online before Easter. You'll have my quote on Friday."),
    hear("B1", "Très bien. Et de quoi avez-vous besoin de notre part ?", "Very good. And what do you need from us?"),
    say("B1", "De votre logo, de quelques photos et d'une heure avec quelqu'un qui a fait son apprentissage chez vous.", "Your logo, a few photos and an hour with somebody who did their apprenticeship with you."),
  ],
  [
    { id: "plus-petit", heard: 10, right: 11, wrong: [1, 3, 15], lesson: "yes-no", listen: { word: "plus petit", means: "smaller" } },
    { id: "la-suite", heard: 12, right: 13, wrong: [1, 9, 3], lesson: "question-word", listen: { word: "la suite", means: "what comes next" } },
    { id: "de-notre-part", heard: 14, right: 15, wrong: [3, 9, ["negotiation", 11]], lesson: "question-word", listen: { word: "besoin", means: "need" } },
  ],
);
