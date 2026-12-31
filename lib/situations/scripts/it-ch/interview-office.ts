import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-office",
  [
    hear("A2", "Prego, si accomodi. Ha trovato parcheggio?", "Please, have a seat. Did you find somewhere to park?"),
    say("A2", "Sì, ma ho girato un quarto d'ora. La prossima volta prendo il treno.", "Yes, but I drove around for a quarter of an hour. Next time I'll take the train."),
    hear("B1", "Il Suo curriculum l'ho letto. Mi racconti il Suo percorso in tre frasi.", "I've read your CV. Tell me about your background in three sentences."),
    say("B1", "Ho fatto l'apprendistato in un'agenzia di viaggi. Poi ho lavorato cinque anni al telefono per una cassa malati. Adesso vorrei seguire i clienti dall'inizio alla fine.", "I did my apprenticeship at a travel agency. Then I worked on the phones at a health insurer for five years. Now I'd like to look after clients from start to finish."),
    hear("B1", "Perché proprio noi e non la concorrenza?", "Why us and not the competition?"),
    say("B1", "Perché da voi ogni cliente parla sempre con la stessa persona. Dove lavoro ora, ogni telefonata finisce a qualcun altro.", "Because here every client always talks to the same person. Where I work now, every call ends up with somebody else."),
    hear("B1", "Mi faccia un esempio di un caso difficile.", "Give me an example of a difficult case."),
    say("B1", "Un signore aveva pagato due volte la stessa fattura. Ho chiamato io la contabilità, e in tre giorni ha riavuto i soldi.", "A man had paid the same invoice twice. I called accounts myself, and he had his money back within three days."),
    hear("B2", "E un errore Suo, me lo racconta?", "And a mistake of your own, will you tell me about one?"),
    say("B2", "Una volta ho promesso una risposta per il giorno dopo senza chiedere ai colleghi. Da allora do una data solo quando l'ho verificata.", "I once promised an answer for the next day without asking my colleagues. Since then I only give a date once I've checked it."),
    hear("B1", "Qui si parla spesso con la sede di Zurigo. Come va con il tedesco?", "We're often on the phone to head office in Zurich. How's your German?"),
    say("B1", "Leggo tutto e scrivo email semplici. Al telefono faccio ancora fatica, quindi seguo un corso il lunedì sera.", "I can read everything and write simple emails. I still struggle on the phone, so I'm taking a course on Monday evenings."),
    hear("A2", "Bene. E Lei che cosa vuole sapere da noi?", "Good. And what would you like to know from us?"),
    say("B1", "Quante persone lavorano nel team, e chi mi segue nelle prime settimane?", "How many people are on the team, and who will look after me in the first few weeks?"),
    hear("B1", "Siamo in sei, e all'inizio La segue la signora Ricci. Le diamo una risposta entro mercoledì.", "There are six of us, and Mrs Ricci will look after you at the start. We'll give you an answer by Wednesday."),
  ],
  [
    { id: "parking", heard: 0, right: 1, wrong: [["interview-lead", 5], ["interview-care", 13], ["salary-offer", 5]], lesson: "yes-no", listen: { word: "parcheggio", means: "somewhere to park" } },
    { id: "why-us", heard: 4, right: 5, wrong: [["interview-care", 3], ["interview-lead", 13], ["interview-phone", 5]], lesson: "question-word", listen: { word: "Perché proprio noi", means: "why us" } },
    { id: "difficult-case", heard: 6, right: 7, wrong: [["interview-phone", 13], 3, ["interview-care", 7]], lesson: "small-word", listen: { word: "un caso difficile", means: "a difficult case" } },
    { id: "german", heard: 10, right: 11, wrong: [["interview-care", 5], ["interview-tech", 5], ["interview-care", 1]], lesson: "question-word", listen: { word: "Come va", means: "how is it going" } },
    { id: "your-questions", heard: 12, right: 13, wrong: [["interview-hospitality", 3], ["interview-hospitality", 11], ["interview-trade", 9]], lesson: "question-word", listen: { word: "sapere", means: "to know, find out" } },
  ],
);
