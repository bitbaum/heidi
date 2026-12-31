import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "disagree-meeting",
  [
    hear("B1", "Allora, presentiamo la nuova bici alla fiera di marzo. Siamo tutti d'accordo?", "So, we'll present the new bike at the March fair. Are we all agreed?"),
    say("B1", "Io la vedo diversamente. Per me marzo è troppo presto.", "I see it differently. For me, March is too early."),
    hear("B1", "Ma alla fiera vengono diecimila persone! Che cosa ti preoccupa?", "But ten thousand people come to the fair! What are you worried about?"),
    say("B1", "Due cose: i freni sono ancora in prova, e la batteria dura due ore invece di quattro.", "Two things: the brakes are still being tested, and the battery lasts two hours instead of four."),
    hear("B1", "In un giro di dieci minuti, chi se ne accorge?", "On a ten-minute ride, who's going to notice?"),
    say("B2", "Un giornalista sì. E se scrive che la batteria non dura, quella frase resta in rete per anni.", "A journalist will. And if they write that the battery doesn't last, that sentence stays online for years."),
    hear("B1", "Lo stand però è già pagato, seimila franchi. Li buttiamo via?", "But the stand is already paid for, six thousand francs. Do we throw that away?"),
    say("B1", "No, usiamolo: facciamo vedere la bici senza farla provare, e raccogliamo gli indirizzi di chi la vuole.", "No, let's use it: we show the bike without letting people ride it, and collect the addresses of everyone who wants one."),
    hear("B1", "Una bici che non si può provare? La gente passa oltre.", "A bike you can't try? People will walk past."),
    say("B2", "Capisco il dubbio. Ma chi lascia l'indirizzo a marzo la prova per primo a giugno: così l'attesa diventa un vantaggio.", "I see your point. But whoever leaves an address in March gets the first ride in June, so the wait becomes an advantage."),
    hear("B1", "E giugno è una data sicura?", "And is June a firm date?"),
    say("B1", "Dipende dal test dei freni ad aprile. Se qualcosa non va, ve lo dico il giorno stesso.", "It depends on the brake test in April. If something isn't right, I'll tell you the same day."),
    hear("B1", "Chi è a favore? Cinque su sei. Allora facciamo così. Chi prepara il modulo per gli indirizzi?", "Who's in favour? Five out of six. Then that's what we'll do. Who'll prepare the form for the addresses?"),
    say("A2", "Lo preparo io, ve lo mando giovedì.", "I'll prepare it and send it to you on Thursday."),
    hear("A2", "Grazie, lo metto a verbale. Prossima trattanda: le vacanze.", "Thanks, I'll put it in the minutes. Next item on the agenda: holidays."),
  ],
  [
    { id: "worried", heard: 2, right: 3, wrong: [["dinner-guests", 8], ["difficult-feedback", 8], ["coffee-break", 9]], lesson: "question-word", listen: { word: "ti preoccupa", means: "worries you" } },
    { id: "throw-away", heard: 6, right: 7, wrong: [["status-update", 13], ["join-club", 10], ["difficult-feedback", 10]], lesson: "yes-no", listen: { word: "buttiamo via", means: "throw away" } },
    { id: "june-certain", heard: 10, right: 11, wrong: [["status-update", 11], ["at-work", 1], ["join-club", 0]], lesson: "yes-no", listen: { word: "sicura", means: "firm, certain" } },
    { id: "who-prepares", heard: 12, right: 13, wrong: [["join-club", 14], ["coffee-break", 11], ["coffee-break", 14]], lesson: "question-word", listen: { word: "Chi prepara", means: "who will prepare" } },
  ],
);
