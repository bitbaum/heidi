import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "kitchen-shift",
  [
    hear("A2", "Io vado, ho il treno! Il sugo è pronto, l'insalata è lavata, le patate sono in forno.", "I'm off, I have a train to catch! The sauce is ready, the salad is washed, the potatoes are in the oven."),
    say("A2", "Aspetta un momento! Quando devo togliere le patate?", "Hang on a moment! When do I have to take the potatoes out?"),
    hear("A1", "Alle quattro e venti.", "At twenty past four."),
    say("A1", "D'accordo. E stasera quanti sono?", "All right. And how many are there tonight?"),
    hear("A2", "Venti, alle sette. È un compleanno, un tavolo lungo in sala.", "Twenty, at seven. It's a birthday, one long table in the dining room."),
    say("A2", "Qualcuno ha delle allergie?", "Does anybody have any allergies?"),
    hear("A2", "Ah sì! Una signora non può mangiare noci, neanche un pezzettino. È al posto tre.", "Oh yes! One lady can't eat nuts, not even a tiny piece. She's in seat three."),
    say("A2", "Ma nella torta ci sono le noci! Che cosa le diamo?", "But there are nuts in the cake! What do we give her?"),
    hear("A2", "Una macedonia. È già in frigo, a parte, con il nastro rosso.", "A fruit salad. It's already in the fridge, on its own, with the red tape."),
    say("A2", "Bene, e uso un coltello pulito. Qui però c'è solo mezzo litro di panna.", "Good, and I'll use a clean knife. But there's only half a litre of cream here."),
    hear("A2", "Accidenti, la panna! Ce ne vogliono tre litri. Chi ci va?", "Oh no, the cream! We need three litres. Who's going?"),
    say("B1", "Se esco io, in cucina non resta nessuno. Comprala tu in stazione, e Milo la viene a prendere in bici.", "If I go out, there's nobody left in the kitchen. You buy it at the station, and Milo will come and get it by bike."),
    hear("A2", "Buona idea. Adesso ripeti tu, così vado via tranquillo.", "Good idea. Now you repeat it all, so I can leave with an easy mind."),
    say("A2", "Patate fuori alle quattro e venti, venti persone alle sette, niente noci al posto tre. Vai, il treno non aspetta!", "Potatoes out at twenty past four, twenty people at seven, no nuts for seat three. Go, the train won't wait!"),
  ],
  [
    { id: "no-nuts", heard: 6, right: 7, wrong: [1, 3, 11], lesson: "word", listen: { word: "noci", means: "nuts" } },
    { id: "who-goes", heard: 10, right: 11, wrong: [3, 7, 13], lesson: "question-word", listen: { word: "Chi", means: "who" } },
    { id: "repeat-it", heard: 12, right: 13, wrong: [1, 3, 5], lesson: "request", listen: { word: "ripeti", means: "repeat" } },
  ],
);
