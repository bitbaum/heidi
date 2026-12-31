import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-request",
  [
    hear("A2", "Buongiorno. Il padrone di casa vuole un foglio dal Comune, ma non so quale.", "Good morning. My landlord wants a paper from the council, but I don't know which one."),
    say("A2", "Ha con sé la lettera? La leggiamo insieme.", "Do you have the letter with you? Let's read it together."),
    hear("A2", "Sì, eccola. Non capisco la parola lunga, qui in mezzo.", "Yes, here it is. I don't understand the long word, here in the middle."),
    say("B1", "«Attestazione di domicilio». È un foglio che dice che Lei abita qui, e da quando. A che cosa gli serve?", "‘Confirmation of residence’. It's a paper that says that you live here, and since when. What does he need it for?"),
    hear("A2", "Vorrei un appartamento più grande, nella stessa casa.", "I'd like a bigger flat, in the same building."),
    say("A2", "Allora è proprio questa. Mi dà un documento, per favore? Il passaporto o il permesso.", "Then this is the right one. Could I have some ID, please? Your passport or your permit."),
    hear("A2", "Ho solo il permesso. Il passaporto è al consolato.", "I only have my permit. My passport is at the consulate."),
    say("A2", "Il permesso basta. Ecco il modulo: qui scrive il cognome, qui l'indirizzo di adesso.", "The permit is enough. Here's the form: your surname goes here, your present address here."),
    hear("A2", "E qui, «motivo della richiesta»? Che cosa scrivo?", "And here, ‘reason for the request’? What do I write?"),
    say("A1", "Scriva solo «contratto d'affitto». Poi la data e la firma, qui in basso.", "Just write ‘tenancy agreement’. Then the date and your signature, down here."),
    hear("A2", "Ecco fatto. Posso portarla via subito?", "There, done. Can I take it with me straight away?"),
    say("B1", "Purtroppo no, oggi manca la persona che la firma. È pronta domani dopo le due, oppure gliela mando per posta.", "I'm afraid not, the person who signs it isn't here today. It'll be ready tomorrow after two, or I can post it to you."),
    hear("B1", "Il padrone di casa la vuole entro domani sera. Ce la faccio?", "My landlord wants it by tomorrow evening. Will I make it?"),
    say("A2", "Sì, se passa domani pomeriggio. Sono quindici franchi, può pagare adesso o domani.", "Yes, if you come by tomorrow afternoon. It's fifteen francs, you can pay now or tomorrow."),
    hear("A2", "Pago adesso. Grazie, quella parola da sola non l'avrei mai capita!", "I'll pay now. Thank you, I'd never have understood that word on my own!"),
  ],
  [
    { id: "what-to-write", heard: 8, right: 9, wrong: [1, 5, 11], lesson: "question-word", listen: { word: "scrivo", means: "do I write" } },
    { id: "take-it-now", heard: 10, right: 11, wrong: [3, 7, 9], lesson: "yes-no", listen: { word: "subito", means: "straight away" } },
    { id: "in-time", heard: 12, right: 13, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "entro domani sera", means: "by tomorrow evening" } },
  ],
);
