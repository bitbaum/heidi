import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "salary-offer",
  [
    hear("B1", "Bonne nouvelle : c'est vous que nous aimerions engager.", "Good news: you're the one we'd like to hire."),
    say("A2", "Ça me fait très plaisir, merci !", "I'm very pleased, thank you!"),
    hear("B1", "Nous vous proposons six mille deux cents francs brut par mois, plus le treizième salaire. Qu'en dites-vous ?", "We're offering you six thousand two hundred francs gross a month, plus the thirteenth salary. What do you say?"),
    say("B1", "Je vous remercie. J'avais pensé à six mille six cents.", "Thank you. I had six thousand six hundred in mind."),
    hear("B1", "C'est plus que prévu. Comment est-ce que vous le justifiez ?", "That's more than planned. How do you justify it?"),
    say("B1", "J'ai six ans de métier. Et comme je parle allemand, je peux m'occuper de vos clients de Berne dès le premier jour.", "I have six years' experience. And as I speak German, I can look after your clients in Bern from day one."),
    hear("B1", "C'est un bon argument. Je peux aller jusqu'à six mille quatre cents, pas plus cette année.", "That's a good argument. I can go up to six thousand four hundred, no more this year."),
    say("B2", "Ça me va, si on écrit dans le contrat qu'on en reparle dans un an.", "That's fine with me if we put in the contract that we'll talk about it again in a year."),
    hear("B1", "D'accord. Et le reste vous convient ? Cinq semaines de vacances, trois mois de temps d'essai.", "Agreed. And does the rest suit you? Five weeks' holiday, a three-month trial period."),
    say("B1", "Les vacances, oui. Mais est-ce qu'un taux d'occupation de nonante pour cent serait possible ?", "The holidays, yes. But would a ninety per cent workload be possible?"),
    hear("B1", "Après le temps d'essai, oui. Au début, on a besoin de vous toute la semaine.", "After the trial period, yes. At the start we need you all week."),
    say("B1", "Je comprends. Vous me laissez jusqu'à quand pour réfléchir ?", "I understand. How long do I have to think about it?"),
    hear("A2", "Jusqu'à lundi, ça vous va ?", "Until Monday, is that all right with you?"),
    say("B1", "Oui. J'aimerais lire le contrat tranquillement avant de signer.", "Yes. I'd like to read the contract through in peace before I sign."),
    hear("A2", "Bien sûr. Vous le recevez par e-mail cet après-midi.", "Of course. You'll get it by email this afternoon."),
  ],
  [
    { id: "qu-en-dites-vous", heard: 2, right: 3, wrong: [["interview-hospitality", 3], ["interview-care", 5], ["interview-trade", 3]], lesson: "question-word", listen: { word: "proposons", means: "offer" } },
    { id: "justifier", heard: 4, right: 5, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "justifiez", means: "justify" } },
    { id: "le-reste", heard: 8, right: 9, wrong: [5, ["interview-trade", 11], ["interview-care", 5]], lesson: "yes-no", listen: { word: "convient", means: "suits" } },
    { id: "jusqu-a-lundi", heard: 12, right: 13, wrong: [5, 3, ["interview-trade", 7]], lesson: "yes-no", listen: { word: "Jusqu'à lundi", means: "until Monday" } },
  ],
);
