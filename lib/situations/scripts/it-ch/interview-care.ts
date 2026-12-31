import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-care",
  [
    hear("A2", "Da quanti anni lavora con le persone anziane?", "How many years have you worked with older people?"),
    say("A2", "Da sei anni. Prima in ospedale, poi in una casa per anziani a Coira.", "For six years. First in a hospital, then in a care home in Chur."),
    hear("B1", "Una residente rifiuta il pranzo da due giorni. Lei che cosa fa?", "A resident has been refusing lunch for two days. What do you do?"),
    say("B1", "Non insisto. Mi siedo accanto a lei e le chiedo che cosa mangiava volentieri a casa. Poi lo scrivo nel rapporto e avviso l'infermiera.", "I don't push her. I sit down beside her and ask what she used to like eating at home. Then I write it in the report and tell the nurse."),
    hear("B1", "E se di notte una persona con demenza vuole andare via?", "And if somebody with dementia wants to leave during the night?"),
    say("B1", "Non le dico che si sbaglia. Cammino un po' con lei e le preparo una tisana. Di solito dopo torna a letto.", "I don't tell them they're wrong. I walk with them for a bit and make them a herbal tea. Usually they go back to bed after that."),
    hear("B1", "Il Suo diploma è già riconosciuto in Svizzera?", "Is your diploma already recognised in Switzerland?"),
    say("B1", "Non ancora. Ho mandato la domanda a gennaio, manca solo la traduzione di un certificato.", "Not yet. I sent the application in January, only the translation of one certificate is missing."),
    hear("B1", "Per adesso potrei offrirle un posto come assistente, con uno stipendio un po' più basso. Che ne dice?", "For now I could offer you a job as an assistant, on a slightly lower salary. What do you say?"),
    say("B1", "Per qualche mese mi va bene. Possiamo scrivere nel contratto che cosa cambia dopo il riconoscimento?", "That's fine for a few months. Can we put in the contract what changes once it's recognised?"),
    hear("B1", "Sì, lo scriviamo. Fa anche i turni di notte?", "Yes, we'll put it in writing. Do you work nights as well?"),
    say("A2", "Sì, fino a quattro notti al mese. Di più non posso, ho due figli piccoli.", "Yes, up to four nights a month. I can't do more, I have two small children."),
    hear("A2", "Capisco. Viene a fare una giornata di prova?", "I understand. Will you come for a trial day?"),
    say("A2", "Volentieri. A che ora comincia il turno, e che scarpe ci vogliono?", "I'd love to. What time does the shift start, and what kind of shoes do I need?"),
    hear("A2", "Alle sette meno un quarto, con le scarpe chiuse. La divisa gliela diamo noi.", "At a quarter to seven, in closed shoes. We'll give you the uniform."),
  ],
  [
    { id: "how-many-years", heard: 0, right: 1, wrong: [["interview-lead", 3], ["interview-office", 13], ["interview-tech", 1]], lesson: "question-word", listen: { word: "Da quanti anni", means: "for how many years" } },
    { id: "refuses-lunch", heard: 2, right: 3, wrong: [["interview-office", 11], ["interview-hospitality", 1], ["interview-lead", 9]], lesson: "question-word", listen: { word: "rifiuta", means: "refuses" } },
    { id: "recognised", heard: 6, right: 7, wrong: [["interview-tech", 13], ["salary-offer", 9], ["interview-office", 7]], lesson: "yes-no", listen: { word: "riconosciuto", means: "recognised" } },
    { id: "nights", heard: 10, right: 11, wrong: [["interview-trade", 7], ["interview-tech", 7], ["interview-office", 1]], lesson: "yes-no", listen: { word: "turni di notte", means: "night shifts" } },
    { id: "trial-day", heard: 12, right: 13, wrong: [["interview-phone", 1], ["interview-office", 9], ["interview-phone", 7]], lesson: "yes-no", listen: { word: "giornata di prova", means: "trial day" } },
  ],
);
