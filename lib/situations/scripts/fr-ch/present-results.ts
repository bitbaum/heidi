import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "present-results",
  [
    say("B1", "Je commence par le chiffre le plus important : nos ventes ont augmenté de douze pour cent ce trimestre.", "I'll start with the most important figure: our sales went up by twelve per cent this quarter."),
    hear("B1", "Douze pour cent, bravo. C'est partout pareil ?", "Twelve per cent, well done. Is it the same everywhere?"),
    say("B2", "Non. Presque toute la hausse vient de la vente en ligne. Dans les magasins, rien n'a bougé.", "No. Almost all of the rise comes from online sales. In the shops nothing has changed."),
    hear("B2", "Et le bénéfice ? Sur votre graphique, la courbe reste plate.", "And the profit? On your chart the line stays flat."),
    say("B2", "C'est juste. Le café vert nous a coûté dix-huit pour cent de plus. Ça a mangé toute la différence.", "That's right. Raw coffee cost us eighteen per cent more. That ate up the whole difference."),
    hear("B1", "Pourquoi est-ce qu'on n'a pas augmenté nos prix ?", "Why didn't we raise our prices?"),
    say("B2", "On l'a fait, mais seulement en mars. L'effet se verra au prochain trimestre.", "We did, but only in March. You'll see the effect next quarter."),
    hear("B1", "Et combien de clients avons-nous perdus à cause de ça ?", "And how many customers did we lose because of that?"),
    say("B1", "Je n'ai pas ce chiffre ici. Je vous l'envoie demain avant midi.", "I don't have that figure here. I'll send it to you tomorrow before noon."),
    hear("B2", "Je préfère ça à une réponse inventée. Et cette chute en février, elle vient d'où ?", "I prefer that to a made-up answer. And that drop in February, where does it come from?"),
    say("B2", "Une machine est restée neuf jours en panne. Depuis, on a un contrat d'entretien.", "A machine was out of order for nine days. We've had a maintenance contract since then."),
    hear("B2", "Bien. Si on ne doit retenir qu'une chose ?", "Good. If we should remember only one thing?"),
    say("B2", "On vend plus, mais chaque paquet rapporte moins. C'est là qu'il faut agir, pas sur la publicité.", "We're selling more, but each packet earns us less. That's where we have to act, not on advertising."),
    hear("B1", "Et concrètement, qu'est-ce que vous proposez ?", "And in concrete terms, what do you suggest?"),
    say("B2", "Acheter le café pour six mois d'un coup et arrêter les deux mélanges qui ne rapportent rien.", "Buying the coffee for six months in one go and dropping the two blends that earn nothing."),
    hear("B1", "Préparez-nous une page là-dessus pour lundi. Merci, c'était clair.", "Prepare a page on that for us for Monday. Thank you, that was clear."),
  ],
  [
    { id: "partout-pareil", heard: 1, right: 2, wrong: [10, 14, 6], lesson: "yes-no", listen: { word: "partout", means: "everywhere" } },
    { id: "pourquoi-les-prix", heard: 5, right: 6, wrong: [2, 8, 14], lesson: "question-word", listen: { word: "Pourquoi", means: "why" } },
    { id: "clients-perdus", heard: 7, right: 8, wrong: [2, 10, 12], lesson: "question-word", listen: { word: "combien de clients", means: "how many customers" } },
    { id: "chute-en-fevrier", heard: 9, right: 10, wrong: [2, 6, 14], lesson: "question-word", listen: { word: "d'où", means: "where from" } },
    { id: "vous-proposez", heard: 13, right: 14, wrong: [2, 8, 10], lesson: "question-word", listen: { word: "proposez", means: "suggest" } },
  ],
);
