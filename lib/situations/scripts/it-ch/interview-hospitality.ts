import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-hospitality",
  [
    hear("A1", "Che lingue parla?", "Which languages do you speak?"),
    say("A1", "Italiano, inglese e un po' di tedesco. E il portoghese, è la mia lingua.", "Italian, English and a little German. And Portuguese, that's my own language."),
    hear("A2", "Da noi vengono molti ospiti da Zurigo. Sa prendere un'ordinazione in tedesco?", "A lot of our guests come from Zurich. Can you take an order in German?"),
    say("A2", "Abbastanza bene. Se mi parlano in dialetto, chiedo di ripetere.", "Well enough. If they speak dialect to me, I ask them to say it again."),
    hear("A2", "Quanti tavoli seguiva nell'ultimo posto?", "How many tables did you look after in your last job?"),
    say("A2", "Otto a pranzo e sei la sera. D'estate anche la terrazza.", "Eight at lunch and six in the evening. In summer the terrace as well."),
    hear("B1", "Un ospite dice che il pesce è freddo, e la sala è piena. Lei che cosa fa?", "A guest says the fish is cold, and the dining room is full. What do you do?"),
    say("B1", "Mi scuso, porto subito il piatto in cucina e gli dico quanti minuti ci vogliono. Intanto gli offro un bicchiere di vino.", "I apologise, take the plate straight to the kitchen and tell him how many minutes it will take. Meanwhile I offer him a glass of wine."),
    hear("A2", "Il vino lo offro io, Lei mi chiami. E lavora anche il fine settimana?", "The wine is for me to offer, so call me. And do you work weekends too?"),
    say("A2", "D'accordo. Il sabato sempre, la domenica due volte al mese.", "All right. Saturdays always, Sundays twice a month."),
    hear("A2", "Da giugno a settembre mi serve gente ogni domenica. Come facciamo?", "From June to September I need people every Sunday. What shall we do?"),
    say("A2", "Allora d'estate lavoro la domenica e tengo libero il lunedì. Va bene?", "Then in summer I'll work Sundays and keep Mondays free. Is that all right?"),
    hear("A2", "Sì, il lunedì siamo chiusi. Viene a provare venerdì sera?", "Yes, we're closed on Mondays. Will you come and try it out on Friday evening?"),
    say("A2", "Sì, volentieri. La prova è pagata? E le mance, come le dividete?", "Yes, I'd like that. Is the trial paid? And how do you split the tips?"),
    hear("A2", "È pagata, certo. Le mance si dividono a fine mese, anche con la cucina. Venga alle cinque, in pantaloni neri.", "It's paid, of course. Tips are shared out at the end of the month, with the kitchen too. Come at five, in black trousers."),
  ],
  [
    { id: "languages", heard: 0, right: 1, wrong: [["salary-offer", 11], 11, ["interview-phone", 11]], lesson: "question-word", listen: { word: "lingue", means: "languages" } },
    { id: "order-in-german", heard: 2, right: 3, wrong: [["interview-care", 11], 9, ["interview-tech", 7]], lesson: "yes-no", listen: { word: "ordinazione", means: "order" } },
    { id: "how-many-tables", heard: 4, right: 5, wrong: [["interview-lead", 7], ["interview-lead", 11], ["interview-trade", 1]], lesson: "question-word", listen: { word: "Quanti tavoli", means: "how many tables" } },
    { id: "weekends", heard: 8, right: 9, wrong: [["interview-phone", 1], ["interview-office", 1], ["interview-care", 1]], lesson: "yes-no", listen: { word: "fine settimana", means: "weekend" } },
    { id: "cold-fish", heard: 6, right: 7, wrong: [["interview-trade", 5], ["interview-tech", 3], ["interview-phone", 5]], lesson: "question-word", listen: { word: "freddo", means: "cold" } },
  ],
);
