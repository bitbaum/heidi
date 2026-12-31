import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-public",
  [
    hear("B1", "Nel privato guadagnerebbe di più. Perché vuole venire in Comune?", "You'd earn more in the private sector. Why do you want to come to the town council?"),
    say("B1", "Perché qui si vede subito a chi serve il lavoro. Nei miei primi giorni in paese, allo sportello mi hanno spiegato tutto due volte, con pazienza. Vorrei farlo anch'io.", "Because here you see straight away who the work is for. In my first days in the village, people at the counter explained everything to me twice, patiently. I'd like to do the same."),
    hear("B1", "Una Sua conoscente Le chiede dove abita il suo ex marito. L'indirizzo Lei ce l'ha davanti. Che cosa le dice?", "A woman you know asks you where her ex-husband lives. You have the address in front of you. What do you tell her?"),
    say("B1", "Che non glielo posso dire, nemmeno a lei. E non le dico neanche che l'indirizzo c'è.", "That I can't tell her, not even her. And I don't tell her that we have the address either."),
    hear("B1", "Ma è un'amica. Si offenderà!", "But she's a friend. She'll be offended!"),
    say("B1", "Forse sì. Le spiego che proteggo nello stesso modo anche i suoi dati. Di solito la gente lo capisce.", "Maybe. I explain that I protect her own details in just the same way. People usually understand that."),
    hear("B1", "Mi fa un esempio dal Suo lavoro di adesso?", "Can you give me an example from your present job?"),
    say("B1", "Lavoro in uno studio dentistico. In paese mi chiedono sempre chi viene da noi, e io rispondo: chi ha i denti.", "I work at a dentist's. People in the village keep asking me who comes to us, and I say: anybody with teeth."),
    hear("B1", "Bella risposta! E se allo sportello qualcuno Le urla contro?", "Good answer! And if somebody shouts at you at the counter?"),
    say("B2", "Lo lascio finire. Poi abbasso la voce e ripeto il problema con parole mie: quasi sempre basta. Se mi insulta, chiedo aiuto.", "I let them finish. Then I lower my voice and repeat the problem in my own words: that's nearly always enough. If they insult me, I ask for help."),
    hear("A2", "Bene. Adesso tocca a Lei: che domande ha?", "Good. Now it's your turn: what questions do you have?"),
    say("A2", "Chi mi segue all'inizio, e quali sono gli orari dello sportello?", "Who'll help me at the start, and what are the opening hours at the counter?"),
    hear("B1", "Per due mesi lavora accanto al signor Gianola. Siamo aperti ogni mattina, e il mercoledì fino alle sette di sera.", "For two months you'll work next to Mr Gianola. We're open every morning, and on Wednesdays until seven in the evening."),
    say("A2", "Il mercoledì sera per me va benissimo. Quando decidete?", "Wednesday evenings are fine for me. When will you decide?"),
    hear("B1", "Decide il Municipio, nella seduta di lunedì. Martedì La chiamo io.", "The municipal executive decides, at Monday's meeting. I'll call you on Tuesday."),
  ],
  [
    { id: "why-the-comune", heard: 0, right: 1, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "Perché", means: "why" } },
    { id: "where-he-lives", heard: 2, right: 3, wrong: [1, 7, 13], lesson: "question-word", listen: { word: "Che cosa le dice", means: "what do you tell her" } },
    { id: "example-now", heard: 6, right: 7, wrong: [1, 11, 13], lesson: "yes-no", listen: { word: "esempio", means: "example" } },
    { id: "shouting", heard: 8, right: 9, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "urla", means: "shouts" } },
  ],
);
