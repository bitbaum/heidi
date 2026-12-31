import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-refusal",
  [
    hear("B1", "Il termine era ieri, lo so. Mi dia una settimana in più e siamo a posto.", "The deadline was yesterday, I know. Give me an extra week and we're fine."),
    say("B1", "Il termine non lo posso prolungare, e qui allo sportello non lo può fare nessuno. Glielo dico subito, così non perde tempo.", "I can't extend the deadline, and nobody here at the counter can. I'm telling you straight away so that you don't lose time."),
    hear("B1", "Ma al telefono mi hanno detto che non c'era problema!", "But on the phone they told me there was no problem!"),
    say("B1", "Mi dispiace. Si ricorda quando ha chiamato e con chi ha parlato?", "I'm sorry. Do you remember when you called and who you spoke to?"),
    hear("B1", "La settimana scorsa, con una donna. Il nome? Che ne so! E non mi dica di calmarmi!", "Last week, to a woman. Her name? How should I know! And don't tell me to calm down!"),
    say("B2", "Non glielo dico. Con un'informazione sbagliata mi arrabbierei anch'io. Posso spiegarle perché il termine è uguale per tutti?", "I won't. If I'd been given wrong information, I'd be angry too. May I explain why the deadline is the same for everybody?"),
    hear("A2", "Va bene, sentiamo.", "All right, let's hear it."),
    say("B1", "Se lo cambio per Lei, lo devo cambiare anche per chi stamattina ha ricevuto un no. Non sarebbe corretto.", "If I change it for you, I have to change it for the people who were told no this morning. That wouldn't be fair."),
    hear("B1", "E allora? Ho perso tutto per un giorno?", "So what now? Have I lost everything because of one day?"),
    say("B1", "Una possibilità resta. Può chiedere per lettera di accettare la domanda lo stesso. Decide la commissione, non io.", "There's one possibility left. You can ask by letter for the application to be accepted all the same. The committee decides, not me."),
    hear("B1", "E che cosa ci scrivo? Che mi avete imbrogliato?", "And what do I put in it? That you cheated me?"),
    say("B1", "Scriva i fatti: quando ha telefonato, che cosa Le hanno risposto e perché la domanda arriva oggi.", "Write the facts: when you phoned, what they answered and why the application is coming in today."),
    hear("A2", "E mi diranno di sì?", "And will they say yes?"),
    say("B1", "Questo non glielo posso promettere. Però prima arriva, meglio è. Se la scrive adesso, la timbro oggi stesso.", "I can't promise you that. But the sooner it arrives, the better. If you write it now, I'll stamp it today."),
    hear("A2", "Mi siedo lì al tavolo. Ha una penna?", "I'll sit at the table there. Do you have a pen?"),
  ],
  [
    { id: "another-week", heard: 0, right: 1, wrong: [["counter-request", 1], ["counter-request", 5], ["counter-request", 9]], lesson: "request", listen: { word: "una settimana in più", means: "an extra week" } },
    { id: "lost-everything", heard: 8, right: 9, wrong: [["counter-request", 1], ["counter-request", 7], ["counter-request", 9]], lesson: "yes-no", listen: { word: "perso", means: "lost" } },
    { id: "put-in-letter", heard: 10, right: 11, wrong: [3, 7, ["counter-request", 13]], lesson: "question-word", listen: { word: "scrivo", means: "do I write" } },
    { id: "will-they-agree", heard: 12, right: 13, wrong: [7, 11, ["counter-request", 7]], lesson: "yes-no", listen: { word: "di sì", means: "(say) yes" } },
  ],
);
