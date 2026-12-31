import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "salary-offer",
  [
    hear("A2", "Abbiamo deciso: vorremmo lavorare con Lei.", "We've decided: we'd like to work with you."),
    say("A2", "Che bella notizia, grazie! Mi può dire qualcosa sulle condizioni?", "What good news, thank you! Could you tell me something about the terms?"),
    hear("B1", "Le offriamo 5400 franchi lordi al mese per tredici mensilità, con un grado di occupazione dell'ottanta per cento.", "We're offering you 5,400 francs gross a month, paid thirteen times a year, for a workload of eighty per cent."),
    say("B1", "Quindi la tredicesima è compresa. E la cifra vale già per l'ottanta per cento?", "So the thirteenth salary is included. And that figure is already for eighty per cent?"),
    hear("B1", "Esatto. Che cosa ne pensa?", "That's right. What do you think?"),
    say("B1", "Il posto mi piace molto. Per lo stipendio però pensavo a 5900: ho otto anni di esperienza e parlo tre lingue.", "I really like the job. For the salary, though, I was thinking of 5,900: I have eight years of experience and speak three languages."),
    hear("B1", "A 5900 non arrivo. Potrei salire a 5600.", "I can't go as high as 5,900. I could go up to 5,600."),
    say("B1", "Grazie, è un passo avanti. Possiamo riparlarne alla fine del periodo di prova?", "Thank you, that's a step forward. Can we talk about it again at the end of the trial period?"),
    hear("B1", "Dopo tre mesi è troppo presto. Dopo un anno sì.", "After three months is too early. After a year, yes."),
    say("B1", "D'accordo, dopo un anno. In cambio sarebbe possibile avere una settimana di vacanza in più?", "All right, after a year. In return, would it be possible to have an extra week's holiday?"),
    hear("B1", "Cinque settimane? Sì, questo lo posso fare. Allora accetta?", "Five weeks? Yes, that I can do. So do you accept?"),
    say("B1", "Direi di sì. Prima però vorrei leggere il contratto con calma.", "I'd say yes. But first I'd like to read the contract carefully."),
    hear("A2", "Certo, glielo mando oggi. Quando ci dà una risposta definitiva?", "Of course, I'll send it to you today. When will you give us your final answer?"),
    say("A2", "La chiamo venerdì mattina.", "I'll call you on Friday morning."),
    hear("A2", "Benissimo. Fino a venerdì il posto resta Suo, promesso.", "Very good. The job stays yours until Friday, I promise."),
  ],
  [
    { id: "think", heard: 4, right: 5, wrong: [["interview-trade", 5], ["interview-office", 5], ["interview-trade", 7]], lesson: "question-word", listen: { word: "Che cosa ne pensa", means: "what do you think" } },
    { id: "accept", heard: 10, right: 11, wrong: [["interview-office", 13], ["interview-trade", 3], ["interview-lead", 5]], lesson: "yes-no", listen: { word: "accetta", means: "do you accept" } },
    { id: "final-answer", heard: 12, right: 13, wrong: [["disagree-meeting", 1], ["noise-neighbour", 11], ["school-parents", 12]], lesson: "question-word", listen: { word: "Quando", means: "when" } },
  ],
);
