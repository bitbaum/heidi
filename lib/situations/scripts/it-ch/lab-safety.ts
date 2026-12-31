import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-safety",
  [
    hear("A2", "Ciao, io sono Reto. Prima di entrare: occhiali, guanti e camice chiuso.", "Hi, I'm Reto. Before you go in: goggles, gloves and lab coat done up."),
    say("A2", "Gli occhiali di protezione vanno sopra i miei?", "Do the goggles go on over my own glasses?"),
    hear("A2", "Sì, sono fatti apposta. Qui dentro non si mangia e non si beve, neanche una caramella.", "Yes, they're made for that. No eating or drinking in here, not even a sweet."),
    say("A1", "E il telefono, lo posso portare dentro?", "And my phone, can I take it in?"),
    hear("B1", "No, resta nell'armadietto. Allora: lì c'è la doccia oculare, e se si versa qualcosa ti allontani, avvisi gli altri e chiami il ventidue. Chiaro?", "No, it stays in the locker. So: the eyewash station is over there, and if something spills you step back, warn the others and call twenty-two. Clear?"),
    say("A2", "Non tutto, parli in fretta. Che cos'è la doccia oculare?", "Not everything, you talk fast. What's the eyewash station?"),
    hear("B1", "Serve per lavarsi gli occhi. Se ci arriva uno schizzo, premi qui e sciacqui a lungo, finché viene qualcuno.", "It's for washing your eyes. If something splashes into them, press here and keep rinsing until somebody comes."),
    say("A2", "Ho capito. E se si versa qualcosa, pulisco io?", "I see. And if something spills, do I clean it up?"),
    hear("A2", "No, mai, se non sai che cos'è. Prima ti allontani. E poi?", "No, never, if you don't know what it is. First you step back. And then?"),
    say("A2", "Poi avviso gli altri e chiamo il ventidue. Chi risponde a quel numero?", "Then I warn the others and call twenty-two. Who answers that number?"),
    hear("A2", "La squadra di sicurezza, giorno e notte. Ehi, che cosa è caduto?", "The safety team, day and night. Hey, what's fallen over?"),
    say("A2", "Una bottiglia, qui accanto a me! State lontani, chiamo subito la sicurezza!", "A bottle, right here next to me! Stay back, I'm calling safety now!"),
    hear("B1", "Perfetto. Digli dove siamo e che cosa c'è scritto sull'etichetta.", "Perfect. Tell them where we are and what it says on the label."),
    say("B1", "Laboratorio tre, secondo banco. Si è rovesciata una bottiglia, sull'etichetta c'è scritto «etanolo». Nessuno si è fatto male.", "Laboratory three, second bench. A bottle has tipped over, the label says ‘ethanol’. Nobody is hurt."),
    hear("A2", "Arrivano tra due minuti. Come primo giorno, niente male!", "They'll be here in two minutes. Not bad for a first day!"),
  ],
  [
    { id: "all-clear", heard: 4, right: 5, wrong: [11, 13, ["interview-lab", 3]], lesson: "yes-no", listen: { word: "Chiaro", means: "is that clear" } },
    { id: "and-then", heard: 8, right: 9, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "poi", means: "then" } },
    { id: "what-fell", heard: 10, right: 11, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "caduto", means: "fallen" } },
    { id: "where-we-are", heard: 12, right: 13, wrong: [1, 5, 9], lesson: "question-word", listen: { word: "dove siamo", means: "where we are" } },
  ],
);
