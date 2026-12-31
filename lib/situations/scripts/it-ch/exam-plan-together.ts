import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-plan-together",
  [
    hear("A2", "Allora, dobbiamo organizzare una gita per la nostra classe. Io andrei al lago, così nuotiamo.", "So, we have to plan an outing for our class. I'd go to the lake, then we can swim."),
    say("A2", "Il lago mi piace, ma a maggio l'acqua è ancora fredda. Perché non andiamo in montagna?", "I like the lake, but in May the water is still cold. Why don't we go to the mountains?"),
    hear("A2", "In montagna si cammina tanto, e a Zoran fa male il ginocchio.", "In the mountains you walk a lot, and Zoran has a bad knee."),
    say("B1", "È vero, non ci avevo pensato. Allora prendiamo la funivia: in cima c'è un laghetto, a dieci minuti a piedi.", "That's true, I hadn't thought of that. Then let's take the cable car: at the top there's a small lake, ten minutes on foot."),
    hear("A2", "Un lago in montagna? Così siamo contenti tutti e due! Quando andiamo?", "A lake in the mountains? Then we're both happy! When shall we go?"),
    say("A2", "Propongo sabato 20. La domenica alcuni di noi lavorano.", "I suggest Saturday the 20th. Some of us work on Sundays."),
    hear("A2", "Sabato mattina non posso, porto mia figlia a nuoto.", "I can't do Saturday morning, I take my daughter to swimming."),
    say("A2", "E se partiamo a mezzogiorno? Così ce la fai anche tu.", "What if we leave at noon? Then you can make it too."),
    hear("A2", "A mezzogiorno va bene. E per mangiare? C'è un ristorante, lassù.", "Noon is fine. And what about food? There's a restaurant up there."),
    say("B1", "Per qualcuno è troppo caro. Secondo me è meglio se ognuno porta qualcosa e dividiamo.", "It's too expensive for some people. I think it's better if everybody brings something and we share."),
    hear("A2", "Buona idea. Io porto il pane e il formaggio. E tu, che cosa porti?", "Good idea. I'll bring bread and cheese. And you, what will you bring?"),
    say("A2", "Un'insalata di riso e della frutta. Chi compra i biglietti?", "A rice salad and some fruit. Who'll buy the tickets?"),
    hear("A2", "Li compro io, ma devo sapere quanti siamo.", "I will, but I need to know how many we are."),
    say("B1", "Lo chiedo in classe e te lo dico giovedì. Allora ripeto: sabato 20, a mezzogiorno alla funivia, e ognuno porta qualcosa.", "I'll ask in class and tell you on Thursday. So, to repeat: Saturday the 20th, at noon at the cable car, and everybody brings something."),
    hear("A2", "Perfetto. E se piove, andiamo tutti al cinema!", "Perfect. And if it rains, we'll all go to the cinema!"),
  ],
  [
    { id: "when-do-we-go", heard: 4, right: 5, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "Quando", means: "when" } },
    { id: "food-up-there", heard: 8, right: 9, wrong: [3, 5, 7], lesson: "word", listen: { word: "ristorante", means: "restaurant" } },
    { id: "what-will-you-bring", heard: 10, right: 11, wrong: [1, 5, 7], lesson: "question-word", listen: { word: "che cosa porti", means: "what will you bring" } },
  ],
);
