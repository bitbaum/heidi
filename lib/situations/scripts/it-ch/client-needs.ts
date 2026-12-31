import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-needs",
  [
    say("A2", "Prima di parlare del sito, mi racconti della Sua attività.", "Before we talk about the website, tell me about your business."),
    hear("B1", "Ho un caseificio in Leventina, con un piccolo negozio. Tutti mi dicono che ci vuole un sito nuovo.", "I have a cheese dairy in the Leventina, with a small shop. Everybody tells me I need a new website."),
    say("B1", "E Lei, che cosa ne pensa? Che cosa dovrebbe cambiare con un sito nuovo?", "And you, what do you think? What should change with a new website?"),
    hear("A2", "Mah, non lo so. Quello vecchio è brutto.", "Well, I don't know. The old one is ugly."),
    say("A2", "Oggi come La trovano i clienti?", "How do customers find you at the moment?"),
    hear("B1", "Passano per caso, o telefonano. D'estate il telefono suona tutto il giorno, e io ho le mani nel latte.", "They happen to come by, or they phone. In summer the phone rings all day, and I have my hands in the milk."),
    say("A2", "E che cosa chiedono al telefono?", "And what do they ask on the phone?"),
    hear("B1", "Sempre le stesse cose: se siamo aperti e se si può visitare la cantina.", "Always the same things: whether we're open and whether they can visit the cellar."),
    say("B1", "Allora non Le serve un sito più bello. Gliene serve uno che risponda al posto Suo: orari chiari e visite da prenotare.", "Then you don't need a prettier website. You need one that answers for you: clear opening hours and visits people can book."),
    hear("B1", "Ecco, proprio così! Ma non diventa troppo caro?", "Yes, exactly! But won't that get too expensive?"),
    say("B1", "Dipende da che cosa ci mettiamo. Quanto può spendere al massimo?", "It depends on what we put in. How much can you spend at most?"),
    hear("B1", "Quattromila franchi, non di più. Per quella cifra che cosa mi fa?", "Four thousand francs, no more. What can you do for that?"),
    say("B1", "Gli orari, le foto e le prenotazioni. Il negozio online lo lasciamo per l'anno prossimo.", "The opening hours, the photos and the bookings. We'll leave the online shop for next year."),
    hear("A2", "E per giugno è pronto?", "And will it be ready by June?"),
    say("B1", "Sì, se mi manda le foto entro fine aprile. Lunedì riceve un'offerta scritta con tutto quello che abbiamo deciso.", "Yes, if you send me the photos by the end of April. On Monday you'll get a written quote with everything we've agreed."),
    hear("A2", "D'accordo. Le foto le fa mia figlia, è più brava di me.", "All right. My daughter will take the photos, she's better at it than I am."),
  ],
  [
    { id: "too-expensive", heard: 9, right: 10, wrong: [["office-phone", 5], ["negotiation", 8], ["negotiation", 2]], lesson: "yes-no", listen: { word: "caro", means: "expensive" } },
    { id: "for-that-sum", heard: 11, right: 12, wrong: [["present-results", 0], ["cancel-contract", 13], ["cancel-contract", 3]], lesson: "question-word", listen: { word: "che cosa mi fa", means: "what will you do for me" } },
    { id: "ready-by-june", heard: 13, right: 14, wrong: [["negotiation", 14], ["negotiation", 4], ["cancel-contract", 1]], lesson: "yes-no", listen: { word: "pronto", means: "ready" } },
  ],
);
