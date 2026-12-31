import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-bank",
  [
    hear("B1", "Da noi arrivano cinquanta candidature per ogni posto. Perché dovrei ricordarmi della Sua?", "We get fifty applications for every job. Why should I remember yours?"),
    say("B1", "Perché ai clienti dico anche quello che non vogliono sentire. E tornano lo stesso, a volte con un amico.", "Because I also tell clients what they don't want to hear. And they still come back, sometimes with a friend."),
    hear("B1", "Ce l'ha, un caso concreto?", "Can you give me an actual case?"),
    say("B1", "Un signore voleva un credito per comprare una barca. Abbiamo fatto i conti insieme, e adesso la barca la noleggia.", "A man wanted a loan to buy a boat. We did the sums together, and now he rents one."),
    hear("B2", "Una cliente di settant'anni vuole mettere tutti i risparmi in un solo titolo. Glielo vende?", "A seventy-year-old client wants to put all her savings into a single share. Do you sell it to her?"),
    say("B2", "Non subito. Prima le chiedo di quali soldi ha bisogno per vivere, e che cosa succede se il titolo perde la metà. Quello che decidiamo lo metto per iscritto.", "Not straight away. First I ask her what money she needs to live on, and what happens if the share loses half its value. Whatever we decide, I put in writing."),
    hear("B2", "E se insiste? In fondo i soldi sono suoi.", "And if she insists? After all, it's her money."),
    say("B2", "È vero, decide lei. Ma la avverto chiaramente, e ne parlo con il mio superiore prima di eseguire l'ordine.", "That's true, it's her decision. But I warn her clearly, and I talk to my manager before I carry out the order."),
    hear("B1", "Ha mai sbagliato un'operazione?", "Have you ever got a transaction wrong?"),
    say("B2", "Sì, una volta ho mandato un bonifico due volte. L'ho visto dopo dieci minuti, ho avvisato l'ufficio pagamenti e poi ho chiamato il cliente. Da allora rileggo sempre l'importo ad alta voce.", "Yes, I once sent a transfer twice. I saw it ten minutes later, told the payments office and then called the client. Since then I always read the amount out loud again."),
    hear("B1", "Capisco. C'è qualcosa che La preoccupa di questo lavoro?", "I see. Is there anything about this job that worries you?"),
    say("B2", "Gli obiettivi di vendita, lo dico apertamente. Qui che cosa conta di più: quanto si vende o quanto restano i clienti?", "The sales targets, I'll say so openly. What counts more here: how much you sell or how long clients stay?"),
    hear("B2", "Contano tutti e due, non glielo nascondo. Ma chi pensa solo a vendere, da noi non resta a lungo.", "Both count, I won't hide that from you. But people who only think about selling don't stay with us for long."),
    say("A2", "Questa risposta mi piace. Quando mi fate sapere qualcosa?", "I like that answer. When will I hear from you?"),
    hear("B1", "Entro dieci giorni. Il prossimo colloquio sarebbe con la direttrice, a Lugano.", "Within ten days. The next interview would be with the director, in Lugano."),
  ],
  [
    { id: "remember-yours", heard: 0, right: 1, wrong: [7, 9, ["interview-shop", 9]], lesson: "question-word", listen: { word: "Perché", means: "why" } },
    { id: "sells-it", heard: 4, right: 5, wrong: [3, ["interview-shop", 5], ["interview-public", 9]], lesson: "yes-no", listen: { word: "risparmi", means: "savings" } },
    { id: "got-it-wrong", heard: 8, right: 9, wrong: [1, 13, ["interview-warehouse", 1]], lesson: "yes-no", listen: { word: "sbagliato", means: "made a mistake" } },
  ],
);
