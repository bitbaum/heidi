import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "disagree-meeting",
  [
    hear("B1", "Donc on est tous d'accord : on présente le vélo cargo au salon, le douze mars.", "So we all agree: we present the cargo bike at the trade fair on the twelfth of March."),
    say("B1", "Moi, je vois ça autrement. Mars, c'est trop tôt.", "I see it differently. March is too early."),
    hear("B1", "Ah bon ? Qu'est-ce qui te gêne ?", "Really? What's bothering you?"),
    say("B2", "Deux choses. Les freins ne sont testés qu'à moitié, et le mode d'emploi n'existe qu'en allemand.", "Two things. The brakes are only half tested, and the manual only exists in German."),
    hear("B1", "Mais si on rate le salon, on perd une année entière.", "But if we miss the fair, we lose a whole year."),
    say("B2", "C'est vrai, et ça m'ennuie aussi. Mais un vélo qui freine mal devant la presse, ça coûte plus cher.", "That's true, and it bothers me too. But a bike that brakes badly in front of the press costs more."),
    hear("B2", "Et nos concurrents seront tous là. On aura l'air de quoi, sans rien à montrer ?", "And our competitors will all be there. What will we look like with nothing to show?"),
    say("B2", "On pourrait montrer le prototype sur le stand, mais sans essai et sans date de vente.", "We could show the prototype on the stand, but with no test rides and no sales date."),
    hear("B1", "Les gens voudront monter dessus. Qu'est-ce qu'on leur dit ?", "People will want to get on it. What do we tell them?"),
    say("B1", "Qu'ils sont invités à l'essayer en mai, au bord du lac. On prend leur adresse sur place.", "That they're invited to try it in May, by the lake. We take their address there and then."),
    hear("B1", "Pas mal. Et qui finit les tests d'ici là ?", "Not bad. And who finishes the tests by then?"),
    say("B1", "Karim, à l'atelier, s'il a deux semaines de plus. Je lui ai posé la question, il est d'accord.", "Karim, in the workshop, if he has two more weeks. I've asked him, he's fine with it."),
    hear("B1", "Quelqu'un est contre ? Personne ? Alors on fait comme ça.", "Is anybody against it? Nobody? Then that's what we'll do."),
    say("A2", "Merci à tous. Je l'écris dans le procès-verbal.", "Thanks, everybody. I'll put it in the minutes."),
    hear("A2", "Très bien. On refait le point le premier février.", "Very good. We'll take stock again on the first of February."),
  ],
  [
    { id: "ce-qui-te-gene", heard: 2, right: 3, wrong: [9, 13, 11], lesson: "question-word", listen: { word: "te gêne", means: "is bothering you" } },
    { id: "l-air-de-quoi", heard: 6, right: 7, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "montrer", means: "show" } },
    { id: "on-leur-dit", heard: 8, right: 9, wrong: [3, 11, 1], lesson: "question-word", listen: { word: "on leur dit", means: "we tell them" } },
    { id: "qui-finit", heard: 10, right: 11, wrong: [1, 7, 9], lesson: "question-word", listen: { word: "qui", means: "who" } },
  ],
);
