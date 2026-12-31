import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "networking",
  [
    say("A2", "Posso mettermi qui? Non conosco ancora nessuno.", "May I stand here? I don't know anybody yet."),
    hear("A2", "Prego! Io conosco solo il relatore. Le è piaciuta la conferenza?", "Please do! I only know the speaker. Did you like the talk?"),
    say("B1", "La prima parte sì. Alla fine c'erano troppe cifre per me.", "The first part, yes. At the end there were too many figures for me."),
    hear("A2", "Anche per me! E Lei di che cosa si occupa?", "For me too! And what do you do?"),
    say("B1", "Aiuto i ristoranti a buttare via meno cibo: guardo che cosa resta nei piatti e poi cambiamo gli ordini.", "I help restaurants throw away less food: I look at what's left on the plates, and then we change the orders."),
    hear("B1", "Ma dai! Mio fratello ha un grotto in Valle Maggia e si lamenta proprio di questo. Funziona anche con i locali piccoli?", "You don't say! My brother has a grotto in the Valle Maggia and complains about exactly that. Does it work with small places too?"),
    say("B1", "Soprattutto con quelli: lì ogni piatto conta. E Lei, che lavoro fa?", "Especially with those: every plate counts there. And you, what's your job?"),
    hear("B1", "Disegno etichette per il vino. Se vede una bottiglia con una volpe, è mia.", "I design wine labels. If you see a bottle with a fox on it, that's mine."),
    say("B1", "Allora forse mi può aiutare Lei. Il mio logo l'ho disegnato in una notte, e si vede.", "Then perhaps you can help me. I drew my logo in one night, and it shows."),
    hear("B1", "Me lo faccia vedere, volentieri. Ha un biglietto da visita?", "Show it to me, I'd be glad to help. Do you have a business card?"),
    say("A2", "Li ho finiti. Mi dà il Suo numero? Le scrivo subito.", "I've run out. Could you give me your number? I'll message you right now."),
    hear("A2", "Ecco, glielo scrivo io. Mi chiamo Teresa. Viene a bere ancora qualcosa?", "There, I'll type it in for you. My name is Teresa. Will you come for another drink?"),
    say("A2", "Purtroppo no, tra dieci minuti parte il mio treno. Mercoledì chiamo Suo fratello, va bene?", "Unfortunately not, my train leaves in ten minutes. I'll call your brother on Wednesday, all right?"),
    hear("A2", "Certo, stasera lo avviso io. Buon rientro!", "Of course, I'll tell him tonight. Safe journey home!"),
  ],
  [
    { id: "like-the-talk", heard: 1, right: 2, wrong: [["unhappy-client", 3], ["client-needs", 6], ["unhappy-client", 11]], lesson: "yes-no", listen: { word: "piaciuta", means: "liked" } },
    { id: "what-do-you-do", heard: 3, right: 4, wrong: [["cancel-contract", 11], ["negotiation", 6], ["unhappy-client", 7]], lesson: "question-word", listen: { word: "di che cosa si occupa", means: "what do you do for a living" } },
    { id: "small-places", heard: 5, right: 6, wrong: [["cancel-contract", 11], ["negotiation", 10], ["negotiation", 4]], lesson: "yes-no", listen: { word: "piccoli", means: "small" } },
    { id: "business-card", heard: 9, right: 10, wrong: [["office-phone", 6], ["interview-office", 7], ["negotiation", 12]], lesson: "yes-no", listen: { word: "biglietto da visita", means: "business card" } },
    { id: "another-drink", heard: 11, right: 12, wrong: [["present-results", 14], ["unhappy-client", 13], ["client-needs", 2]], lesson: "yes-no", listen: { word: "bere", means: "to drink" } },
  ],
);
