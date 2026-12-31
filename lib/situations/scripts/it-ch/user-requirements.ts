import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "user-requirements",
  [
    hear("B1", "Allora, ho fatto una lista: nell'app mi servono dodici pulsanti nuovi.", "Right, I've made a list: I need twelve new buttons in the app."),
    say("B1", "Li guardiamo dopo, uno per uno. Prima raccontami di ieri: dove hai perso più tempo?", "We'll look at them later, one by one. First tell me about yesterday: where did you lose the most time?"),
    hear("B1", "Ieri? Con i bancali che i clienti rimandano indietro. Come tutti i giorni.", "Yesterday? With the pallets that customers send back. Same as every day."),
    say("B1", "Che cosa succede esattamente quando ne arriva uno?", "What exactly happens when one arrives?"),
    hear("B2", "Il magazziniere lo scrive su un foglio, il foglio finisce sulla mia scrivania, e la sera ricopio tutto nel computer.", "The warehouse man writes it on a sheet, the sheet ends up on my desk, and in the evening I copy everything into the computer."),
    say("A2", "E quanti sono al giorno, questi fogli?", "And how many of these sheets are there a day?"),
    hear("B1", "Una trentina. E la metà non si riesce a leggere.", "About thirty. And half of them can't be read."),
    say("B2", "Quindi non ti mancano dodici pulsanti. Ti manca un modo per registrare il reso una volta sola, direttamente davanti al bancale.", "So it isn't twelve buttons you're missing. You're missing a way to record the return just once, right there in front of the pallet."),
    hear("B1", "In effetti sì, magari con una foto. Ma gli altri pulsanti?", "Actually, yes, maybe with a photo. But what about the other buttons?"),
    say("B2", "La versione esce tra due settimane. Il reso con la foto riusciamo a metterlo, il resto no: non avremmo il tempo di provarlo bene.", "The release is in two weeks. We can get the return with the photo in, but not the rest: we wouldn't have time to test it properly."),
    hear("B2", "Ai miei ho già promesso anche la ricerca per colore. Che cosa gli racconto?", "I've already promised my people a search by colour as well. What do I tell them?"),
    say("B2", "Che abbiamo scelto la cosa che vi fa risparmiare un'ora ogni sera. La ricerca la discutiamo a maggio, con la tua lista davanti.", "That we chose the thing that saves you an hour every evening. We'll discuss the search in May, with your list in front of us."),
    hear("B1", "D'accordo. E chi lo prova, prima che esca?", "All right. And who tests it before it comes out?"),
    say("B1", "Due dei tuoi, giovedì mattina in magazzino. Io guardo e sto in silenzio.", "Two of your people, on Thursday morning in the warehouse. I'll watch and keep quiet."),
    hear("A2", "Tu in silenzio? Questa la voglio vedere!", "You, quiet? That I want to see!"),
  ],
  [
    { id: "other-buttons", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "gli altri pulsanti", means: "the other buttons" } },
    { id: "tell-my-people", heard: 10, right: 11, wrong: [5, 7, 13], lesson: "question-word", listen: { word: "racconto", means: "do I tell" } },
    { id: "who-tests", heard: 12, right: 13, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "chi", means: "who" } },
  ],
);
