import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-advice",
  [
    say("B1", "Prima dei prodotti parliamo di Lei. A che cosa devono servire questi soldi?", "Before we get to products, let's talk about you. What is this money meant for?"),
    hear("B1", "Me li ha lasciati mia zia, sono sessantamila franchi. Sul conto non rendono niente, ma ho il terrore di perderli.", "My aunt left it to me, it's sixty thousand francs. In the account it earns nothing, but I'm terrified of losing it."),
    say("A2", "La capisco. Quando pensa di averne bisogno?", "I understand. When do you think you'll need it?"),
    hear("B1", "Ventimila tra due anni, per rifare il bagno. Il resto non lo so, forse mai.", "Twenty thousand in two years, to redo the bathroom. The rest I don't know, maybe never."),
    say("B1", "Allora li dividiamo. I ventimila restano sul conto di risparmio: rendono poco, ma ci sono quando arriva l'idraulico.", "Then let's split it. The twenty thousand stays in the savings account: it earns little, but it's there when the plumber comes."),
    hear("B1", "E con gli altri quarantamila che cosa si può fare?", "And what can we do with the other forty thousand?"),
    say("B2", "Ci sono due strade. Un fondo prudente, che si muove poco. Oppure uno con più azioni: può rendere di più, ma in un anno brutto può perdere anche un quarto del valore.", "There are two ways. A cautious fund, which doesn't move much. Or one with more shares: it can earn more, but in a bad year it can lose as much as a quarter of its value."),
    hear("B1", "Un quarto? Diecimila franchi? Non dormirei più!", "A quarter? Ten thousand francs? I'd never sleep again!"),
    say("B2", "Allora la seconda strada non fa per Lei. Anche il fondo prudente può scendere, però di meno. Lo terrebbe almeno cinque anni?", "Then the second way isn't for you. The cautious fund can fall too, but by less. Would you keep it for at least five years?"),
    hear("B1", "Cinque anni sì, non ho fretta. E a voi quanto devo pagare?", "Five years, yes, I'm in no hurry. And how much do I have to pay you?"),
    say("B1", "Circa l'uno per cento all'anno: su quarantamila franchi sono quattrocento. Li paga anche quando il fondo perde.", "About one per cent a year: on forty thousand francs that's four hundred. You pay it even when the fund loses."),
    hear("A2", "Grazie della sincerità. Devo firmare oggi?", "Thank you for being honest. Do I have to sign today?"),
    say("A2", "No, oggi non firma niente. Le do due pagine da leggere, e ci rivediamo giovedì prossimo alle dieci.", "No, you're not signing anything today. I'll give you two pages to read, and we'll meet again next Thursday at ten."),
    hear("A2", "Va bene. Posso portare mio marito? È lui che fa sempre mille domande.", "All right. Can I bring my husband? He's the one who always asks a thousand questions."),
    say("A2", "Certo, lo porti pure. Le domande è meglio farle prima che dopo.", "Of course, do bring him. It's better to ask questions before than after."),
  ],
  [
    { id: "the-other-forty", heard: 5, right: 6, wrong: [12, ["claim-call", 9], ["unusual-payment", 9]], lesson: "question-word", listen: { word: "quarantamila", means: "forty thousand" } },
    { id: "our-fee", heard: 9, right: 10, wrong: [4, 8, ["unusual-payment", 1]], lesson: "question-word", listen: { word: "quanto", means: "how much" } },
    { id: "sign-today", heard: 11, right: 12, wrong: [4, 6, 10], lesson: "yes-no", listen: { word: "firmare", means: "to sign" } },
    { id: "bring-husband", heard: 13, right: 14, wrong: [2, ["claim-call", 9], ["unusual-payment", 7]], lesson: "yes-no", listen: { word: "portare", means: "to bring" } },
  ],
);
