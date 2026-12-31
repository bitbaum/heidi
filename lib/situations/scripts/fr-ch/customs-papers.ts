import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "customs-papers",
  [
    hear("B1", "Allô, c'est Dragan. Je suis à la douane, à Vallorbe, et ils ne me laissent pas passer. Je fais quoi ?", "Hello, it's Dragan. I'm at customs in Vallorbe, and they won't let me through. What do I do?"),
    say("A2", "Restez sur place, on va trouver. Qu'est-ce qui manque, exactement ?", "Stay where you are, we'll sort it out. What exactly is missing?"),
    hear("B1", "C'est la facture. Elle dit huit cents kilos, et leur balance, neuf cent cinquante.", "It's the invoice. It says eight hundred kilos, and their scale says nine hundred and fifty."),
    say("B1", "Donc il vous faut une nouvelle facture, avec le bon poids. Une copie par e-mail suffit, ou ils veulent l'original ?", "So you need a new invoice with the right weight. Is a copy by email enough, or do they want the original?"),
    hear("A2", "Attendez, je demande… Une copie, ça va, mais signée. Qui peut signer ça ?", "Wait, I'll ask… A copy is fine, but signed. Who can sign that?"),
    say("B1", "Seulement l'expéditeur, et son bureau est fermé depuis cinq heures. Mais j'ai le natel de la directrice.", "Only the sender, and their office has been closed since five. But I have the director's mobile number."),
    hear("B1", "Et si elle ne répond pas ? Ici, ils ferment à sept heures.", "And if she doesn't answer? They close at seven here."),
    say("B1", "Alors vous dormez là-bas, et elle signe demain matin à la première heure.", "Then you sleep there, and she signs first thing tomorrow morning."),
    hear("B1", "J'ai des yogourts derrière, moi ! Le client les attend ce soir. Qui le prévient ?", "I've got yoghurts in the back! The customer is expecting them tonight. Who's going to tell him?"),
    say("A2", "Je m'en charge, tout de suite après la directrice. Vous me lisez le numéro de la facture ?", "I'll do it, right after the director. Can you read me the invoice number?"),
    hear("A2", "Vingt-quatre, dix-sept. Je vous envoie aussi une photo ?", "Twenty-four, seventeen. Shall I send you a photo as well?"),
    say("A2", "Oui, de la facture et du ticket de la balance, s'il vous plaît.", "Yes, of the invoice and of the slip from the scale, please."),
    hear("A2", "C'est parti. Et vous me rappelez quand ?", "It's on its way. And when will you call me back?"),
    say("A2", "À six heures, avec ou sans facture. Allez boire un café, en attendant.", "At six, with or without an invoice. Go and have a coffee in the meantime."),
  ],
  [
    { id: "qui-signe", heard: 4, right: 5, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "signer", means: "to sign" } },
    { id: "si-elle-ne-repond-pas", heard: 6, right: 7, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "ne répond pas", means: "doesn't answer" } },
    { id: "une-photo", heard: 10, right: 11, wrong: [1, 5, 7], lesson: "yes-no", listen: { word: "photo", means: "photo" } },
    { id: "rappelez-quand", heard: 12, right: 13, wrong: [3, 5, 11], lesson: "question-word", listen: { word: "quand", means: "when" } },
  ],
);
