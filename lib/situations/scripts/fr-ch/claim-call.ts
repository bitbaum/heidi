import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "claim-call",
  [
    say("B1", "Service des sinistres, bonjour. Qu'est-ce qui vous arrive ?", "Claims department, hello. What's happened to you?"),
    hear("B1", "Un tuyau a lâché dans ma cuisine ! Il y a de l'eau partout, le parquet se soulève déjà. Je fais quoi ?", "A pipe has burst in my kitchen! There's water everywhere, the parquet floor is already lifting. What do I do?"),
    say("A2", "D'abord, une question : est-ce que l'eau coule encore ?", "First, one question: is the water still running?"),
    hear("A2", "Non, le concierge a tout fermé à la cave.", "No, the caretaker has turned everything off in the cellar."),
    say("B1", "Très bien. Et vous, personne ne s'est fait mal ? C'est arrivé quand ?", "Very good. And nobody got hurt? When did it happen?"),
    hear("A2", "Non, ça va. C'était cette nuit, vers trois heures, je pense.", "No, we're fine. It was last night, around three, I think."),
    say("B1", "Et à part le parquet, qu'est-ce qui est abîmé ?", "And apart from the floor, what's been damaged?"),
    hear("B1", "Le bas des meubles, et un tapis qui me vient de ma grand-mère. Je peux déjà jeter tout ça ?", "The bottom of the kitchen units, and a rug I got from my grandmother. Can I throw all that away already?"),
    say("B1", "Non, ne jetez rien, même si c'est fichu. Faites d'abord des photos du tuyau, du sol et de chaque objet.", "No, don't throw anything away, even if it's ruined. First take photos of the pipe, the floor and each item."),
    hear("B1", "Chez le voisin du dessous, il y a une tache au plafond. C'est moi qui dois payer ?", "The neighbour below has a stain on his ceiling. Am I the one who has to pay?"),
    say("B2", "Je ne peux pas encore vous le dire. Donnez-moi son nom, et une collègue regardera les deux cas ensemble.", "I can't tell you that yet. Give me his name, and a colleague will look at both cases together."),
    hear("B1", "C'est Monsieur Droz. Et je peux faire venir quelqu'un pour sécher le sol ?", "It's Mr Droz. And can I get somebody in to dry the floor?"),
    say("B1", "Oui, dès aujourd'hui, et gardez la facture. Un expert vous appelle demain matin entre huit et dix.", "Yes, today if you can, and keep the bill. An expert will call you tomorrow morning between eight and ten."),
    hear("A2", "C'est noté. Et les photos, je les envoie où ?", "I've got that. And where do I send the photos?"),
    say("B1", "Vous recevez un SMS avec l'adresse et votre numéro de dossier. Courage, on s'en occupe !", "You'll get a text message with the address and your case number. Hang in there, we're taking care of it!"),
  ],
  [
    { id: "jeter", heard: 7, right: 8, wrong: [2, 4, 14], lesson: "yes-no", listen: { word: "jeter", means: "throw away" } },
    { id: "voisin-du-dessous", heard: 9, right: 10, wrong: [2, 6, 14], lesson: "yes-no", listen: { word: "payer", means: "to pay" } },
    { id: "secher", heard: 11, right: 12, wrong: [2, 4, 6], lesson: "yes-no", listen: { word: "sécher", means: "to dry" } },
    { id: "photos-ou", heard: 13, right: 14, wrong: [2, 6, 10], lesson: "question-word", listen: { word: "où", means: "where (to)" } },
  ],
);
