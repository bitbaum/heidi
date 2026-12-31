import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-arrival",
  [
    say("A1", "Guten Tag. Wie heissen Sie, bitte?", "Hello. What's your name, please?"),
    hear("A2", "Wie bitte? Sie müssen lauter sprechen.", "Pardon? You have to speak up."),
    say("A2", "Gern. Kommen Sie ein wenig näher. Wie ist Ihr Name, und wann sind Sie geboren?", "Of course. Come a little closer. What's your name, and when were you born?"),
    hear("A2", "Ernst Nägeli, 3. Mai 1941.", "Ernst Nägeli, 3 May 1941."),
    say("A2", "Herr Nägeli, 3. Mai 1941. Was fehlt Ihnen?", "Mr Nägeli, 3 May 1941. What's the matter?"),
    hear("A2", "Ich habe Fieber und Husten.", "I have a temperature and a cough."),
    say("A2", "Seit wann haben Sie das, und wie hoch ist das Fieber?", "How long have you had that, and how high is your temperature?"),
    hear("A2", "Seit vorgestern. Gestern waren es 38,7. Müssen Sie das alles wissen?", "Since the day before yesterday. Yesterday it was 38.7. Do you have to know all that?"),
    say("B1", "Ja, dann weiss die Ärztin gleich Bescheid. Welche Medikamente nehmen Sie?", "Yes, that way the doctor is in the picture straight away. Which medicines do you take?"),
    hear("A2", "Eine weisse Tablette am Morgen und eine rosa am Abend. Reicht das?", "A white tablet in the morning and a pink one in the evening. Is that enough?"),
    say("B1", "Ich brauche noch die Namen. Haben Sie eine Packung oder eine Liste dabei?", "I still need the names. Do you have a packet or a list with you?"),
    hear("A2", "Im Portemonnaie habe ich eine Karte. Ist es die hier?", "I have a card in my wallet. Is it this one?"),
    say("A2", "Ja, genau die. Und haben Sie Allergien?", "Yes, that's the one. And do you have any allergies?"),
    hear("A2", "Ja, gegen Penicillin. Muss ich lange warten?", "Yes, to penicillin. Do I have to wait long?"),
    say("A2", "Etwa zwanzig Minuten. Das Penicillin schreibe ich gross auf. Möchten Sie ein Glas Wasser?", "About twenty minutes. I'll write the penicillin down in big letters. Would you like a glass of water?"),
  ],
  [
    { id: "alles-wissen", heard: 7, right: 8, wrong: [14, 2, 4], lesson: "yes-no", listen: { word: "wissen", means: "know" } },
    { id: "tabletten", heard: 9, right: 10, wrong: [14, 2, 6], lesson: "yes-no", listen: { word: "Reicht", means: "is … sufficient" } },
    { id: "karte", heard: 11, right: 12, wrong: [14, 6, 2], lesson: "yes-no", listen: { word: "Karte", means: "card" } },
    { id: "lange-warten", heard: 13, right: 14, wrong: [12, 6, 4], lesson: "yes-no", listen: { word: "warten", means: "wait" } },
  ],
);
