import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-advice",
  [
    hear("A2", "Buongiorno! Prendo quella macchina da caffè lì, la più cara.", "Hello! I'll take that coffee machine there, the most expensive one."),
    say("A2", "Bella, vero? Prima Le faccio due domande, posso? Quanti caffè beve al giorno?", "Lovely, isn't it? May I ask you a couple of questions first? How many coffees do you drink a day?"),
    hear("A1", "Due: uno la mattina e uno dopo pranzo.", "Two: one in the morning and one after lunch."),
    say("A1", "E a casa, lo beve anche qualcun altro?", "And at home, does anybody else drink it?"),
    hear("A1", "No, mia moglie beve solo tè.", "No, my wife only drinks tea."),
    say("A2", "Le piace con il latte, magari un cappuccino ogni tanto?", "Do you like it with milk, maybe a cappuccino now and then?"),
    hear("A2", "No, nero e forte. Ma con la macchina cara è più buono, no?", "No, black and strong. But it tastes better from the expensive machine, doesn't it?"),
    say("B1", "A dire il vero, è quasi uguale. Quella cara fa la schiuma da sola e prepara due tazze insieme. Per Lei basta questa piccola.", "To be honest, it's almost the same. The expensive one froths the milk by itself and makes two cups at once. For you, this small one is enough."),
    hear("B1", "Strano, di solito mi vendono sempre la più cara. Dov'è il trucco?", "Strange, people usually sell me the most expensive one. What's the catch?"),
    say("B1", "Nessun trucco. Il serbatoio è più piccolo, quindi deve aggiungere l'acqua ogni due giorni. E fa un po' più rumore.", "There's no catch. The tank is smaller, so you have to add water every other day. And it's a bit noisier."),
    hear("A1", "Quanto costano?", "How much are they?"),
    say("A2", "La grande 890 franchi, la piccola 340. Vuole assaggiare? Faccio un caffè con ogni macchina.", "The big one is 890 francs, the small one 340. Would you like a taste? I'll make a coffee with each machine."),
    hear("A2", "Volentieri… Mah, io la differenza non la sento.", "Yes, please… Well, I can't taste the difference."),
    say("A2", "Ci pensi con calma. La scelta è Sua, e la piccola c'è anche domani.", "Take your time and think about it. It's your choice, and the small one will still be here tomorrow."),
    hear("A2", "No, no, prendo la piccola. E con i soldi che restano compro una bella teiera a mia moglie.", "No, no, I'll take the small one. And with the money left over I'll buy my wife a nice teapot."),
  ],
  [
    { id: "tastes-better", heard: 6, right: 7, wrong: [3, ["shop-return", 7], ["shop-return", 9]], lesson: "yes-no", listen: { word: "più buono", means: "better, tastier" } },
    { id: "the-catch", heard: 8, right: 9, wrong: [1, 5, 11], lesson: "question-word", listen: { word: "trucco", means: "trick, catch" } },
    { id: "both-prices", heard: 10, right: 11, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "Quanto costano", means: "how much do they cost" } },
  ],
);
