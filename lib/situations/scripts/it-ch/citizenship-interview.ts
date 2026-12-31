import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "citizenship-interview",
  [
    hear("B1", "Grazie di essere qui. Ce lo dica con parole Sue: perché chiede la cittadinanza svizzera?", "Thank you for being here. Tell us in your own words: why are you applying for Swiss citizenship?"),
    say("B1", "Perché la mia vita è qui, da undici anni. Pago le imposte, i miei figli vanno a scuola in paese, e vorrei votare anch'io, non solo guardare.", "Because my life is here, and has been for eleven years. I pay taxes, my children go to school in the village, and I'd like to vote too, not just watch."),
    hear("B1", "Che cosa fa nel paese, oltre al lavoro?", "What do you do in the village, besides work?"),
    say("B1", "Da quattro anni canto nel coro, e in primavera aiuto a pulire i sentieri. A Natale cantiamo nella casa per anziani.", "I've been singing in the choir for four years, and in spring I help clear the footpaths. At Christmas we sing at the care home."),
    hear("B1", "Cantate anche in dialetto?", "Do you sing in dialect too?"),
    say("A2", "Sì, due canzoni. Ormai capisco quasi tutto, ma quando lo parlo io, ridono.", "Yes, two songs. I understand almost everything by now, but when I speak it, they laugh."),
    hear("B1", "E con i vicini, c'è mai stato un problema?", "And with the neighbours, has there ever been a problem?"),
    say("B1", "Una volta sì: il mio cane abbaiava quando non c'era nessuno. La vicina me l'ha detto, e adesso di giorno lo tiene lei. Ogni tanto le porto un dolce.", "Once, yes: my dog barked when nobody was in. The woman next door told me, and now she looks after him during the day. Now and then I bring her a cake."),
    hear("B1", "Su che cosa Le piacerebbe votare?", "What would you like to vote on?"),
    say("B1", "Sulla strada davanti alla scuola. Vorrei un marciapiede più largo, perché la mattina i bambini camminano accanto ai camion.", "On the road in front of the school. I'd like a wider pavement, because in the mornings the children walk right next to the lorries."),
    hear("B1", "Chi governa il nostro Comune, lo sa?", "Do you know who governs our municipality?"),
    say("B1", "Il Municipio, con la sindaca. Il Consiglio comunale invece discute i conti e le spese più grandi.", "The municipal executive, with the mayor. The municipal council, on the other hand, discusses the accounts and the bigger expenses."),
    hear("B1", "E quanti sono i consiglieri comunali?", "And how many members does the council have?"),
    say("B1", "Il numero esatto non lo so, mi dispiace. Ma la prossima seduta è pubblica, e ci voglio andare.", "I'm sorry, I don't know the exact number. But the next meeting is open to the public, and I want to go."),
    hear("B1", "Allora ci vediamo lì. Le scriviamo entro fine mese per dirle come si va avanti.", "Then we'll see each other there. We'll write to you by the end of the month to tell you what happens next."),
  ],
  [
    { id: "why-citizenship", heard: 0, right: 1, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "perché", means: "why" } },
    { id: "besides-work", heard: 2, right: 3, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "oltre al lavoro", means: "besides work" } },
    { id: "vote-on-what", heard: 8, right: 9, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "votare", means: "to vote" } },
    { id: "how-many-members", heard: 12, right: 13, wrong: [3, 5, 9], lesson: "question-word", listen: { word: "quanti", means: "how many" } },
  ],
);
