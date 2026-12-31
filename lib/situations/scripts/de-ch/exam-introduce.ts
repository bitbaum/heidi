import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-introduce",
  [
    hear("A1", "Guten Tag und willkommen zur Prüfung. Wie heissen Sie, und wie schreibt man den Nachnamen?", "Hello and welcome to the exam. What's your name, and how do you spell your last name?"),
    say("A1", "Ich heisse Kim Novak. Man schreibt es N, O, V, A, K.", "My name is Kim Novak. It's spelled N, O, V, A, K."),
    hear("A1", "Danke. Woher kommen Sie, und wo wohnen Sie jetzt?", "Thank you. Where do you come from, and where do you live now?"),
    say("A1", "Ich komme aus Tschechien und wohne seit zwei Jahren in Olten.", "I come from the Czech Republic and have lived in Olten for two years."),
    hear("A1", "Was arbeiten Sie?", "What work do you do?"),
    say("A2", "Ich arbeite in einer Gärtnerei. Ich giesse die Pflanzen und verkaufe Blumen.", "I work in a garden centre. I water the plants and sell flowers."),
    hear("A1", "Haben Sie Familie in der Schweiz?", "Do you have family in Switzerland?"),
    say("A1", "Ja, meine Schwester wohnt in Aarau. Meine Eltern leben in Brünn.", "Yes, my sister lives in Aarau. My parents live in Brno."),
    hear("A2", "Erzählen Sie bitte: Wie sieht Ihr Tag aus?", "Please tell me: what is your day like?"),
    say("A2", "Ich stehe um sechs auf und fahre mit dem Bus zur Arbeit. Am Abend koche ich, und dann lerne ich Deutsch.", "I get up at six and take the bus to work. In the evening I cook, and then I study German."),
    hear("A2", "Und was unternehmen Sie in Ihrer Freizeit?", "And what do you get up to in your free time?"),
    say("A2", "Entschuldigung, das habe ich nicht verstanden. Können Sie die Frage bitte wiederholen?", "Sorry, I didn't understand that. Could you repeat the question, please?"),
    hear("A1", "Natürlich. Was machen Sie am Wochenende gern?", "Of course. What do you like doing at the weekend?"),
    say("A1", "Ich schwimme gern. Im Sommer gehe ich mit Freunden an die Aare.", "I like swimming. In summer I go to the Aare with friends."),
  ],
  [
    { id: "woher", heard: 2, right: 3, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "Woher", means: "where from" } },
    { id: "was-arbeiten", heard: 4, right: 5, wrong: [3, 7, 13], lesson: "question-word", listen: { word: "arbeiten", means: "work" } },
    { id: "familie", heard: 6, right: 7, wrong: [9, 5, 13], lesson: "yes-no", listen: { word: "Familie", means: "family" } },
    { id: "wochenende-gern", heard: 12, right: 13, wrong: [3, 1, 7], lesson: "question-word", listen: { word: "am Wochenende", means: "at the weekend" } },
  ],
);
