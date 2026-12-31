import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-ask-info",
  [
    hear("A2", "Io lavoro allo sportello della scuola, e Lei entra. Cominci pure.", "I work at the school's counter, and you come in. Please begin."),
    say("A2", "Buongiorno. Vorrei fare un corso di cucina. Quali corsi avete?", "Good morning. I'd like to take a cooking course. Which courses do you have?"),
    hear("A2", "C'è «Pasta fresca», otto lezioni, per chi comincia.", "There's ‘Fresh Pasta’, eight lessons, for beginners."),
    say("A1", "Che bello! Quanto costa il corso?", "How nice! How much is the course?"),
    hear("A2", "Duecentoquaranta franchi. La farina e le uova sono comprese.", "Two hundred and forty francs. The flour and eggs are included."),
    say("A2", "Va bene. In che giorno è, e a che ora?", "All right. Which day is it, and at what time?"),
    hear("A2", "Il lunedì, dalle sei e mezza alle nove di sera. Ah no, aspetti: il lunedì è già pieno!", "On Mondays, from half past six to nine in the evening. Oh no, wait: Monday is already full!"),
    say("A1", "Peccato! C'è un altro giorno?", "What a pity! Is there another day?"),
    hear("A2", "Il mercoledì alla stessa ora, oppure il sabato mattina.", "Wednesday at the same time, or Saturday morning."),
    say("A2", "Il sabato mattina per me è perfetto. Che cosa devo portare?", "Saturday morning is perfect for me. What do I need to bring?"),
    hear("A2", "Un grembiule e una scatola, così porta a casa la Sua pasta.", "An apron and a box, so you can take your pasta home."),
    say("A2", "D'accordo. Mi posso iscrivere qui da Lei?", "All right. Can I sign up here with you?"),
    hear("A2", "Sì, certo. Mi dà il nome e il numero di telefono?", "Yes, of course. Can you give me your name and phone number?"),
    say("A2", "Li ho scritti qui, su questo foglio. Quando è la prima lezione?", "I've written them here, on this sheet. When is the first lesson?"),
    hear("A2", "Sabato 14, alle nove. Benissimo, questa parte dell'esame è finita.", "On Saturday the 14th, at nine. Very good, this part of the exam is over."),
  ],
  [
    { id: "monday-is-full", heard: 6, right: 7, wrong: [3, 13, ["exam-introduce", 5]], lesson: "word", listen: { word: "pieno", means: "full" } },
    { id: "wednesday-or-saturday", heard: 8, right: 9, wrong: [7, 13, ["exam-introduce", 7]], lesson: "either-or", listen: { word: "oppure", means: "or" } },
    { id: "name-and-number", heard: 12, right: 13, wrong: [5, 7, 9], lesson: "request", listen: { word: "numero di telefono", means: "phone number" } },
  ],
);
