import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-deviation",
  [
    say("B1", "Salut Manon, ici la ligne deux. La balance indique trop : trois échantillons sur dix sont au-dessus de la limite.", "Hi Manon, line two here. The scale is showing too much: three samples out of ten are over the limit."),
    hear("B1", "Au-dessus de combien ?", "Over by how much?"),
    say("B1", "De trois à quatre milligrammes. Le premier, je l'ai vu à deux heures et quart.", "By three to four milligrams. I saw the first one at a quarter past two."),
    hear("B1", "Et la balance elle-même, tu l'as contrôlée ?", "And the scale itself, did you check it?"),
    say("B1", "Oui, deux fois, avec le poids de référence. Elle est juste. À mon avis, ça vient de la poudre.", "Yes, twice, with the reference weight. It's accurate. In my opinion it's the powder."),
    hear("B2", "« À mon avis » ? Qu'est-ce que tu sais, et qu'est-ce que tu supposes ?", "“In my opinion”? What do you know, and what are you assuming?"),
    say("B2", "Ce qui est sûr : à deux heures, on a ouvert un nouveau sac, et depuis, les valeurs montent. Que ça vienne du sac, je le suppose.", "What's certain: at two we opened a new bag, and since then the values have been going up. That it comes from the bag is my assumption."),
    hear("B1", "D'accord. Et la marchandise, elle est déjà au dépôt ?", "All right. And the goods, are they already in the warehouse?"),
    say("B1", "Deux palettes sur cinq, oui. J'ai appelé là-bas : elles sont bloquées, avec une étiquette rouge.", "Two pallets out of five, yes. I called over there: they're on hold, with a red label."),
    hear("B1", "Et la ligne, elle tourne encore ?", "And the line, is it still running?"),
    say("B1", "Non, je l'ai arrêtée. Les trois autres palettes sont restées ici.", "No, I've stopped it. The other three pallets have stayed here."),
    hear("B1", "Très bien. On ne relance rien sans l'accord de la qualité, et ils arrivent à six heures.", "Very good. We don't restart anything without the OK from quality, and they get in at six."),
    say("B1", "Et d'ici là, qu'est-ce qu'on fait, avec l'équipe ?", "And until then, what do we do with the team?"),
    hear("B1", "Nettoyez la ligne quatre. Toi, tu m'écris le rapport : les heures, les valeurs, les numéros des palettes. Je l'ai quand ?", "Clean line four. You write me the report: the times, the values, the pallet numbers. When will I have it?"),
    say("B1", "Dans une demi-heure. Je l'écris maintenant, tant que c'est frais.", "In half an hour. I'll write it now, while it's still fresh."),
  ],
  [
    { id: "de-combien", heard: 1, right: 2, wrong: [4, 10, 12], lesson: "question-word", listen: { word: "combien", means: "how much" } },
    { id: "balance-controlee", heard: 3, right: 4, wrong: [2, 8, 14], lesson: "yes-no", listen: { word: "contrôlée", means: "checked" } },
    { id: "deja-au-depot", heard: 7, right: 8, wrong: [2, 4, 12], lesson: "yes-no", listen: { word: "dépôt", means: "warehouse" } },
    { id: "rapport-quand", heard: 13, right: 14, wrong: [4, 8, 10], lesson: "question-word", listen: { word: "rapport", means: "report" } },
  ],
);
