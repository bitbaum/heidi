import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lead",
  [
    hear("B1", "Il team è di otto persone, e due non si parlano da un anno. Lei da dove comincia?", "It's a team of eight, and two of them haven't spoken to each other for a year. Where do you start?"),
    say("B2", "Li ascolto uno alla volta, prima di farmi un'idea. Poi ci sediamo in tre e parliamo solo del lavoro: chi consegna che cosa, e quando.", "I listen to them one at a time before I form an opinion. Then the three of us sit down and talk only about the work: who hands over what, and when."),
    hear("B1", "E se non funziona?", "And if that doesn't work?"),
    say("B2", "Allora divido i compiti in modo che ognuno possa lavorare senza aspettare l'altro, e dico chiaramente che cosa mi aspetto da tutti e due.", "Then I divide up the tasks so that each can work without waiting for the other, and I say clearly what I expect from both of them."),
    hear("B2", "Le è già successa una cosa del genere?", "Has anything like that happened to you before?"),
    say("B2", "Sì, per i turni di Natale. Ho messo il piano sul tavolo e ho chiesto una proposta a loro. In mezz'ora avevano trovato un accordo.", "Yes, over the Christmas shifts. I put the schedule on the table and asked them for a proposal. Within half an hour they'd reached an agreement."),
    hear("B2", "Se chiamo il Suo team di adesso, che cosa mi dicono di Lei?", "If I call your current team, what will they tell me about you?"),
    say("B2", "Che decido in fretta e spiego sempre il perché. E forse che scrivo troppe email la sera tardi.", "That I decide quickly and always explain why. And perhaps that I write too many emails late at night."),
    hear("B1", "Che cosa farebbe nei primi tre mesi?", "What would you do in your first three months?"),
    say("B2", "Il primo mese guardo e faccio domande. Nel secondo scelgo due cose da migliorare, non dieci. Alla fine del terzo vi porto i primi risultati.", "In the first month I watch and ask questions. In the second I pick two things to improve, not ten. At the end of the third I bring you the first results."),
    hear("B2", "La direzione vuole ridurre i costi del dieci per cento. Ce la fa?", "Management wants to cut costs by ten per cent. Can you do it?"),
    say("B2", "Non posso prometterlo senza aver visto i conti. Posso promettervi una risposta onesta entro giugno.", "I can't promise that without having seen the books. I can promise you an honest answer by June."),
    hear("B1", "Preferisco così. E Lei, ha qualche condizione?", "I prefer it that way. And you, do you have any conditions?"),
    say("B2", "Una sola: vorrei conoscere il team prima di firmare, anche solo per un caffè.", "Just one: I'd like to meet the team before I sign, even if it's only over a coffee."),
    hear("B1", "Mi sembra giusto. Venga giovedì alle nove e mezza, facciamo la pausa tutti insieme.", "That seems fair. Come on Thursday at half past nine, we all have our break together."),
  ],
  [
    { id: "where-to-start", heard: 0, right: 1, wrong: [5, 7, ["interview-office", 9]], lesson: "question-word", listen: { word: "da dove", means: "where" } },
    { id: "happened-before", heard: 4, right: 5, wrong: [["interview-trade", 7], ["interview-office", 11], ["interview-office", 3]], lesson: "yes-no", listen: { word: "successa", means: "happened" } },
    { id: "first-three-months", heard: 8, right: 9, wrong: [["interview-office", 3], ["unhappy-client", 13], ["difficult-feedback", 4]], lesson: "question-word", listen: { word: "nei primi tre mesi", means: "in the first three months" } },
    { id: "cut-costs", heard: 10, right: 11, wrong: [["interview-phone", 9], ["interview-phone", 11], ["interview-tech", 7]], lesson: "yes-no", listen: { word: "Ce la fa", means: "can you do it" } },
    { id: "conditions", heard: 12, right: 13, wrong: [["interview-office", 1], ["interview-tech", 9], 9], lesson: "yes-no", listen: { word: "condizione", means: "condition" } },
  ],
);
