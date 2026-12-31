import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "claim-call",
  [
    hear("A2", "Aiuto, ho l'acqua in cucina! È scoppiato un tubo!", "Help, there's water in my kitchen! A pipe has burst!"),
    say("A1", "Mi dispiace. L'acqua esce ancora?", "I'm sorry to hear that. Is the water still coming out?"),
    hear("A2", "No, il vicino ha chiuso il rubinetto principale.", "No, my neighbour has turned off the main tap."),
    say("A2", "Benissimo, è la cosa più importante. Quando è successo?", "Very good, that's the most important thing. When did it happen?"),
    hear("A2", "Stanotte, credo. Alle sei mi sono alzata e avevo i piedi nell'acqua.", "Last night, I think. At six I got up and my feet were in water."),
    say("A2", "Che brutto risveglio! Che cosa si è rovinato?", "What a way to wake up! What was damaged?"),
    hear("B1", "Il pavimento di legno: si è già gonfiato. E forse la lavastoviglie, ma non l'ho ancora provata.", "The wooden floor: it has already swollen. And maybe the dishwasher, but I haven't tried it yet."),
    say("B1", "La lavastoviglie non la accenda, per favore: prima la deve guardare un tecnico. Il pavimento quanti anni ha?", "Please don't switch the dishwasher on: a technician has to look at it first. How old is the floor?"),
    hear("B1", "Otto, più o meno, la fattura la cerco. Il tappeto intanto lo posso buttare via?", "Eight, more or less, I'll look for the invoice. Can I throw the rug away in the meantime?"),
    say("B1", "Aspetti, non butti via niente. Prima faccia le foto: tutta la cucina, il tubo rotto e il tappeto da vicino.", "Wait, don't throw anything away. Take photos first: the whole kitchen, the broken pipe and the rug close up."),
    hear("A2", "Va bene. E dove le mando?", "All right. And where do I send them?"),
    say("A2", "Le arriva adesso un messaggio con un link. Carichi lì le foto e la fattura, se la trova.", "You'll get a text message with a link now. Upload the photos there, and the invoice if you find it."),
    hear("A2", "E chi paga tutto questo? Voi, vero?", "And who pays for all this? You do, don't you?"),
    say("B1", "Oggi non glielo posso ancora dire. Una nostra esperta guarda le foto e La chiama entro domani sera. Intanto faccia riparare il tubo e tenga la fattura.", "I can't tell you that today. One of our experts will look at the photos and call you by tomorrow evening. Meanwhile, have the pipe repaired and keep the bill."),
    hear("A2", "Va bene, aspetto la telefonata. Adesso vado a cercare gli stracci.", "All right, I'll wait for the call. Now I'm going to find some floor cloths."),
  ],
  [
    { id: "throw-rug-away", heard: 8, right: 9, wrong: [1, 5, ["client-advice", 12]], lesson: "yes-no", listen: { word: "buttare via", means: "throw away" } },
    { id: "where-to-send", heard: 10, right: 11, wrong: [7, 9, 13], lesson: "question-word", listen: { word: "dove", means: "where" } },
    { id: "who-pays", heard: 12, right: 13, wrong: [7, 9, 11], lesson: "question-word", listen: { word: "paga", means: "pays" } },
  ],
);
