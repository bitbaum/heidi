import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-safety",
  [
    hear("A2", "Buongiorno, sono Daniela, la capocantiere. Qui il casco si porta sempre, anche in pausa.", "Good morning, I'm Daniela, the forewoman. Here you always wear a helmet, even on breaks."),
    say("A1", "Va bene. E le mie scarpe, sono giuste?", "All right. And my boots, are they the right kind?"),
    hear("A2", "Sì, hanno la punta d'acciaio. Sul ponteggio si sale solo dalla scala interna.", "Yes, they have steel toecaps. You only go up the scaffolding by the inside ladder."),
    say("A1", "Posso salire già oggi?", "Can I go up today already?"),
    hear("B1", "Sì, dopo il mio controllo. Se c'è il nastro rosso, non sale nessuno. E in caso di allarme, tutti al punto di raccolta.", "Yes, after my check. If there's red tape, nobody goes up. And if there's an alarm, everybody to the assembly point."),
    say("A2", "Punto di raccolta? Come quello per il vetro e la carta?", "Collection point? Like the one for glass and paper?"),
    hear("A2", "No, quello è per i rifiuti! Qui è il posto dove ci troviamo se succede qualcosa: là, vicino al cancello.", "No, that's for rubbish! Here it's the place where we all meet if something happens: over there, by the gate."),
    say("A2", "Ah, ecco. E a chi lo dico, se vedo un pericolo?", "Ah, I see. And who do I tell if I see something dangerous?"),
    hear("A2", "A me, subito. Adesso vai al secondo piano, Goran ti aspetta.", "To me, straight away. Now go up to the second floor, Goran is waiting for you."),
    say("A2", "Aspetta, Daniela! Guarda, lassù manca un'asse.", "Wait, Daniela! Look, there's a board missing up there."),
    hear("A2", "Dove? Da qui non la vedo.", "Where? I can't see it from here."),
    say("A2", "A sinistra, sopra la seconda finestra. C'è un buco.", "On the left, above the second window. There's a gap."),
    hear("B1", "Hai ragione, ieri sera c'era ancora! Allora lì non sale nessuno. Chiamo subito chi ha montato il ponteggio.", "You're right, it was still there last night! Nobody goes up there, then. I'll call the scaffolders straight away."),
    say("A2", "E io che cosa faccio nel frattempo?", "And what do I do in the meantime?"),
    hear("A2", "Metti il nastro rosso davanti alla scala. Poi scarichi i mattoni con Goran. E continua a guardare così!", "Put the red tape across the ladder. Then unload the bricks with Goran. And keep your eyes open like that!"),
  ],
  [
    { id: "helmet-always", heard: 0, right: 1, wrong: [5, 11, 13], lesson: "word", listen: { word: "casco", means: "helmet" } },
    { id: "where-is-gap", heard: 10, right: 11, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "Dove", means: "where" } },
    { id: "assembly-point", heard: 4, right: 5, wrong: [["site-delay", 8], ["site-delay", 10], ["site-delay", 12]], lesson: "word", listen: { word: "punto di raccolta", means: "assembly point" } },
  ],
);
