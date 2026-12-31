import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-advice",
  [
    say("A2", "Vous regardez les machines à café ? Je vous aide volontiers.", "Are you looking at the coffee machines? I'm happy to help you."),
    hear("A2", "Oui, je prends celle-là, à neuf cents francs. Elle est bien ?", "Yes, I'll take that one, for nine hundred francs. Is it good?"),
    say("A2", "Très bien, oui. Mais dites-moi : vous buvez combien de cafés par jour ?", "Very good, yes. But tell me: how many coffees do you drink a day?"),
    hear("A2", "Deux. Un le matin, un après le dîner.", "Two. One in the morning, one after lunch."),
    say("A2", "Et chez vous, qui d'autre boit du café ?", "And who else drinks coffee at home?"),
    hear("A2", "Personne. Ma femme boit du thé, et mon fils a douze ans.", "Nobody. My wife drinks tea, and my son is twelve."),
    say("A2", "Alors regardez aussi cette petite, à deux cent nonante francs. Le café est aussi bon.", "Then have a look at this small one too, for two hundred and ninety francs. The coffee is just as good."),
    hear("B1", "Et pourquoi est-ce que l'autre coûte trois fois plus ?", "And why does the other one cost three times as much?"),
    say("B1", "Elle fait six cafés de suite et elle mousse le lait toute seule. C'est pratique pour un bureau.", "It makes six coffees in a row and froths the milk by itself. That's handy for an office."),
    hear("A2", "Moi, je le bois noir. Alors, vous me conseillez laquelle ?", "I drink it black. So which one do you recommend?"),
    say("B1", "Franchement, la petite vous suffit. Et elle se nettoie en deux minutes.", "Honestly, the small one is enough for you. And it takes two minutes to clean."),
    hear("B1", "Et si elle tombe en panne au bout d'un an ?", "And if it breaks down after a year?"),
    say("B1", "Elle a deux ans de garantie, comme la grande. Vous la rapportez, et on s'en occupe.", "It has a two-year guarantee, like the big one. You bring it back and we take care of it."),
    hear("A2", "Vous êtes honnête, vous ! Bon, je prends la petite.", "You're honest! All right, I'll take the small one."),
  ],
  [
    { id: "trois-fois-plus", heard: 7, right: 8, wrong: [2, 4, 12], lesson: "question-word", listen: { word: "coûte", means: "costs" } },
    { id: "laquelle", heard: 9, right: 10, wrong: [0, 2, 4], lesson: "question-word", listen: { word: "laquelle", means: "which one" } },
    { id: "en-panne", heard: 11, right: 12, wrong: [4, 6, 8], lesson: "question-word", listen: { word: "en panne", means: "broken down" } },
  ],
);
