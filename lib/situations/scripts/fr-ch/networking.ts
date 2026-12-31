import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "networking",
  [
    say("A2", "Bonsoir. Je ne connais personne ici. Je peux me joindre à vous ?", "Good evening. I don't know anybody here. May I join you?"),
    hear("A2", "Bien sûr ! C'est ma première verrée ici. Vous avez trouvé la conférence comment ?", "Of course! It's my first time at these drinks. What did you think of the talk?"),
    say("B1", "L'exemple de l'hôtel sans réception m'a fait réfléchir. Moi, j'aime bien parler à quelqu'un.", "The example of the hotel with no reception made me think. I like talking to somebody."),
    hear("A2", "Moi aussi ! J'ai une petite librairie à Sion. Et vous, vous faites quoi ?", "So do I! I have a small bookshop in Sion. And you, what do you do?"),
    say("B1", "Je tiens la comptabilité de petits commerces. Comme ça, ils savent chaque mois où ils en sont.", "I do the accounts for small shops. That way they know every month where they stand."),
    hear("B1", "Vous tombez bien. Moi, je fais encore mes factures à la main, le dimanche soir.", "You've come at the right time. I still do my invoices by hand, on Sunday evenings."),
    say("B1", "Le dimanche soir ? Vous en faites combien par mois, à peu près ?", "On Sunday evenings? Roughly how many do you do a month?"),
    hear("B1", "Une centaine, surtout pour des écoles. Vous auriez une carte de visite ?", "About a hundred, mostly for schools. Would you have a business card?"),
    say("A2", "Je n'en ai plus. Mais donnez-moi votre numéro de natel, je vous écris tout de suite.", "I've run out. But give me your mobile number and I'll text you right away."),
    hear("A2", "Zéro septante-huit, cinq cent cinquante-cinq, douze, nonante.", "Zero seven eight, five five five, one two, nine zero."),
    say("A2", "Voilà, c'est envoyé. On pourrait prendre un café la semaine prochaine ?", "There, sent. Could we have a coffee next week?"),
    hear("A2", "Avec plaisir. Mardi à neuf heures, à la librairie ? C'est calme, le matin.", "I'd love to. Tuesday at nine, at the bookshop? It's quiet in the mornings."),
    say("A2", "Parfait. Gardez-moi une dizaine de factures, on les regardera ensemble.", "Perfect. Keep about ten invoices for me and we'll look at them together."),
    hear("A2", "Ça marche. Vous reprenez un verre ?", "Great. Will you have another drink?"),
    say("A2", "Merci, mais j'aimerais encore saluer la conférencière avant son train. À mardi !", "Thank you, but I'd still like to say hello to the speaker before her train. See you on Tuesday!"),
  ],
  [
    { id: "la-conference", heard: 1, right: 2, wrong: [4, 8, 12], lesson: "question-word", listen: { word: "conférence", means: "talk" } },
    { id: "vous-faites-quoi", heard: 3, right: 4, wrong: [8, 12, 14], lesson: "question-word", listen: { word: "quoi", means: "what" } },
    { id: "carte-de-visite", heard: 7, right: 8, wrong: [2, 4, 6], lesson: "yes-no", listen: { word: "carte de visite", means: "business card" } },
    { id: "un-verre", heard: 13, right: 14, wrong: [4, 6, 2], lesson: "yes-no", listen: { word: "reprenez", means: "have another" } },
  ],
);
