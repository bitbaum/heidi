import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "customs-papers",
  [
    hear("B1", "Sono fermo a Chiasso. In dogana dicono che un documento non va bene.", "I'm stuck in Chiasso. Customs say one of the papers isn't right."),
    say("A2", "Quale, di preciso? Me lo puoi leggere?", "Which one exactly? Can you read it to me?"),
    hear("B1", "La fattura. C'è scritto 1200 chili, ma sulla bilancia sono 2100.", "The invoice. It says 1200 kilos, but on the scales it's 2100."),
    say("B1", "Hanno scambiato due cifre. Si può correggere a mano, o ci vuole una fattura nuova?", "They've swapped two digits. Can it be corrected by hand, or do they need a new invoice?"),
    hear("B1", "A mano no. Vogliono una fattura nuova, con il peso giusto e la firma del mittente.", "Not by hand. They want a new invoice, with the right weight and the sender's signature."),
    say("B1", "Sono le cinque e dieci, l'ufficio del mittente è già chiuso. Tu fino a che ora puoi aspettare lì?", "It's ten past five, the sender's office is already closed. How late can you wait there?"),
    hear("A2", "Fino alle otto, mi hanno detto.", "Until eight, they told me."),
    say("B1", "Allora provo sul Natel del responsabile, il numero ce l'ho. Basta una copia per email, o serve l'originale?", "Then I'll try the manager's mobile, I have the number. Is a copy by email enough, or do they need the original?"),
    hear("B1", "Basta la copia, ma la devono mandare direttamente alla dogana. Ti mando una foto con l'indirizzo.", "A copy is enough, but they have to send it straight to customs. I'll send you a photo with the address."),
    say("A2", "Perfetto. Manca altro, o il resto è in ordine?", "Perfect. Is anything else missing, or is the rest in order?"),
    hear("B1", "Il resto è in ordine, l'ho chiesto due volte. E se il responsabile non risponde?", "The rest is in order, I asked twice. And if the manager doesn't answer?"),
    say("B1", "Allora dormi lì, e la fattura arriva domattina alle otto. Il cliente di Zurigo lo avviso comunque adesso.", "Then you sleep there, and the invoice comes tomorrow morning at eight. I'll let the customer in Zurich know now in any case."),
    hear("A2", "Va bene. Quando mi fai sapere?", "All right. When will you let me know?"),
    say("A2", "Ti chiamo entro le sei, in ogni caso. Intanto mangia qualcosa!", "I'll call you by six, whatever happens. Get something to eat in the meantime!"),
  ],
  [
    { id: "which-paper", heard: 0, right: 1, wrong: [["delivery-late", 5], ["delivery-late", 11], ["interview-warehouse", 13]], lesson: "question-word", listen: { word: "documento", means: "document, paper" } },
    { id: "no-answer", heard: 10, right: 11, wrong: [1, 3, 9], lesson: "question-word", listen: { word: "non risponde", means: "doesn't answer" } },
    { id: "let-me-know", heard: 12, right: 13, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "Quando", means: "when" } },
  ],
);
