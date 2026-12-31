import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "status-update",
  [
    hear("A2", "Tu as deux minutes ? Où en est le magasin de Vevey ?", "Do you have two minutes? Where are we with the shop in Vevey?"),
    say("B1", "La peinture et l'électricité sont finies. Mais les étagères ne sont pas arrivées.", "The painting and the electrics are done. But the shelves haven't arrived."),
    hear("B1", "Elles devaient être là lundi, non ?", "Weren't they supposed to be here on Monday?"),
    say("B1", "Oui. Le camion du fournisseur est en panne à Lyon. Je l'ai appris hier soir.", "Yes. The supplier's lorry has broken down in Lyon. I found out last night."),
    hear("B1", "Pourquoi tu ne m'as pas appelée tout de suite ?", "Why didn't you call me straight away?"),
    say("B1", "Je voulais d'abord une nouvelle date. J'aurais dû t'appeler quand même.", "I wanted a new date first. I should have called you anyway."),
    hear("B1", "Et l'ouverture de vendredi, on la tient ?", "And Friday's opening, can we still make it?"),
    say("B1", "Non, pas vendredi. La date réaliste, c'est mercredi prochain.", "No, not on Friday. The realistic date is next Wednesday."),
    hear("B1", "Mince. On a déjà invité soixante personnes. On fait quoi ?", "Ouch. We've already invited sixty people. What do we do?"),
    say("B1", "On garde l'apéro vendredi, au milieu des cartons, et on commence à vendre mercredi.", "We keep Friday's drinks, in among the boxes, and start selling on Wednesday."),
    hear("B1", "Pas bête. De quoi tu as besoin pour que mercredi soit sûr ?", "Not a bad idea. What do you need to make Wednesday certain?"),
    say("B1", "Deux personnes lundi pour monter les étagères. Et ton accord pour louer une camionnette, au cas où.", "Two people on Monday to put up the shelves. And your OK to hire a van, just in case."),
    hear("A2", "Tu as les deux. Qui prévient les invités ?", "You've got both. Who's letting the guests know?"),
    say("A2", "Moi, avant midi. Et je te fais un point chaque soir à cinq heures.", "I will, before noon. And I'll give you an update every evening at five."),
    hear("A2", "Parfait. Et la prochaine fois, appelle-moi, même tard.", "Perfect. And next time call me, even if it's late."),
  ],
  [
    { id: "ou-en-est", heard: 0, right: 1, wrong: [5, 13, 11], lesson: "question-word", listen: { word: "Où en est", means: "where are we with" } },
    { id: "pas-appelee", heard: 4, right: 5, wrong: [7, 13, 11], lesson: "question-word", listen: { word: "Pourquoi", means: "why" } },
    { id: "ouverture-vendredi", heard: 6, right: 7, wrong: [["disagree-meeting", 13], 13, 11], lesson: "yes-no", listen: { word: "on la tient", means: "can we make it" } },
    { id: "besoin-pour-mercredi", heard: 10, right: 11, wrong: [7, ["disagree-meeting", 13], 13], lesson: "question-word", listen: { word: "tu as besoin", means: "you need" } },
    { id: "qui-previent", heard: 12, right: 13, wrong: [3, 7, 5], lesson: "question-word", listen: { word: "Qui", means: "who" } },
  ],
);
