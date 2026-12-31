import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-request",
  [
    hear("A2", "Bonjour. Ma gérance veut une attestation, mais je ne sais pas laquelle. Vous pouvez m'aider ?", "Hello. My letting agency wants a certificate, but I don't know which one. Can you help me?"),
    say("A2", "Bien sûr. Vous avez la lettre ? On la lit ensemble… Voilà : « attestation de domicile ».", "Of course. Do you have the letter? Let's read it together… Here: “certificate of residence”."),
    hear("A2", "Et c'est quoi, une attestation de domicile ?", "And what is a certificate of residence?"),
    say("A2", "C'est un papier qui dit que vous habitez ici, et depuis quand.", "It's a paper that says you live here, and since when."),
    hear("B1", "Ah, c'est tout ? J'avais peur que ce soit pour les dettes.", "Oh, is that all? I was afraid it was about debts."),
    say("A2", "Non, ça, c'est un autre papier. Vous avez une pièce d'identité avec vous ?", "No, that's a different paper. Do you have any ID with you?"),
    hear("B1", "Mon permis de séjour. Mais il est échu depuis la semaine passée, le nouveau n'est pas encore arrivé. Ça va quand même ?", "My residence permit. But it ran out last week, the new one hasn't come yet. Is that still all right?"),
    say("A2", "Montrez-moi aussi votre passeport, alors ça va. Ensuite, vous remplissez ce formulaire.", "Show me your passport as well, then it's fine. After that you fill in this form."),
    hear("A2", "D'accord. Et ici, « motif de la demande », j'écris quoi ?", "All right. And here, “reason for the request”, what do I write?"),
    say("A2", "Écrivez simplement « pour ma gérance ». Et en bas, la date et votre signature.", "Just write “for my letting agency”. And at the bottom, the date and your signature."),
    hear("A2", "Voilà. Je l'aurai quand ? Ils la veulent avant vendredi.", "There. When will I get it? They want it before Friday."),
    say("A2", "Tout de suite, ça prend cinq minutes. Ça coûte quinze francs, vous pouvez payer ici.", "Right away, it takes five minutes. It costs fifteen francs, you can pay here."),
    hear("A2", "Oh, super ! Je croyais qu'il fallait revenir trois fois.", "Oh, great! I thought I'd have to come back three times."),
  ],
  [
    { id: "c-est-quoi", heard: 2, right: 3, wrong: [7, 9, 11], lesson: "question-word", listen: { word: "c'est quoi", means: "what is that" } },
    { id: "permis-echu", heard: 6, right: 7, wrong: [3, 9, 11], lesson: "yes-no", listen: { word: "échu", means: "expired" } },
    { id: "motif", heard: 8, right: 9, wrong: [1, 7, 11], lesson: "question-word", listen: { word: "motif", means: "reason" } },
    { id: "je-l-aurai-quand", heard: 10, right: 11, wrong: [1, 5, 9], lesson: "question-word", listen: { word: "quand", means: "when" } },
  ],
);
