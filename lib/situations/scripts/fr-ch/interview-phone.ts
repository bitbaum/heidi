import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-phone",
  [
    hear("A2", "Bonjour, Corinne Jaquier, des ressources humaines. Je vous appelle pour votre candidature. Je vous dérange ?", "Hello, Corinne Jaquier from human resources. I'm calling about your application. Is this a bad moment?"),
    say("A2", "Bonjour. Je suis dans le train, mais allez-y, je vous entends bien.", "Hello. I'm on the train, but go ahead, I can hear you well."),
    hear("A2", "Parfait, ce sera court. Vous cherchez toujours une place ?", "Perfect, this won't take long. Are you still looking for a job?"),
    say("A2", "Oui, toujours. Et le poste à l'atelier m'intéresse beaucoup.", "Yes, I am. And I'm very interested in the job in the workshop."),
    hear("A2", "À partir de quand seriez-vous libre ?", "When would you be free to start?"),
    say("B1", "J'ai deux mois de préavis. Je peux donc commencer le premier avril.", "I have two months' notice, so I can start on the first of April."),
    hear("A2", "Et quel permis avez-vous ?", "And which permit do you have?"),
    say("A1", "Un permis B, valable encore trois ans.", "A B permit, valid for another three years."),
    hear("A2", "Le poste est à huitante pour cent. Ça vous conviendrait ?", "The job is eighty per cent. Would that suit you?"),
    say("A2", "Oui, avec les enfants, c'est même idéal.", "Yes, with the children it's actually ideal."),
    hear("A2", "On pourrait se voir jeudi à neuf heures, chez nous, à Yverdon ?", "Could we meet on Thursday at nine, here at our place in Yverdon?"),
    say("A2", "Allô ? On était dans un tunnel. Vous avez dit quel jour ?", "Hello? We were in a tunnel. Which day did you say?", { skill: "clarify" }),
    hear("A1", "Jeudi, à neuf heures. Demandez Madame Jaquier à la réception.", "Thursday, at nine. Ask for Mrs Jaquier at reception."),
    say("A2", "Jeudi matin, je travaille encore. Ce serait possible après seize heures ?", "I'm still working on Thursday morning. Would after four be possible?"),
    hear("A2", "Alors seize heures trente. Et apportez vos certificats de travail.", "Four thirty, then. And bring your work references."),
    say("A1", "C'est noté : jeudi, seize heures trente. Merci, à jeudi !", "I've got that: Thursday, four thirty. Thank you, see you on Thursday!"),
  ],
  [
    { id: "libre-quand", heard: 4, right: 5, wrong: [7, ["asking-the-way", 6], ["restaurant", 1]], lesson: "question-word", listen: { word: "À partir de quand", means: "from when" } },
    { id: "quel-permis", heard: 6, right: 7, wrong: [5, ["pharmacy", 9], 15], lesson: "question-word", listen: { word: "permis", means: "permit" } },
    { id: "huitante", heard: 8, right: 9, wrong: [7, ["asking-the-way", 6], ["post-office", 3]], lesson: "yes-no", listen: { word: "conviendrait", means: "would suit" } },
  ],
);
