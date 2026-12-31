import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-introduce",
  [
    hear("A1", "Good morning. Please sit down. What's your name?", "Guten Morgen. Bitte setzen Sie sich. Wie ist Ihr Name?"),
    say("A1", "Good morning. My name is Alex Novak.", "Guten Morgen. Ich heisse Alex Novak."),
    hear("A1", "Could you spell your last name, please?", "Könnten Sie bitte Ihren Nachnamen buchstabieren?"),
    say("A1", "Of course. N, O, V, A, K.", "Natürlich. N, O, V, A, K."),
    hear("A1", "Thank you. Where do you live, and who do you live with?", "Danke. Wo wohnen Sie, und mit wem?"),
    say("A1", "I live in Baden with my family. We have two children.", "Ich wohne mit meiner Familie in Baden. Wir haben zwei Kinder."),
    hear("A2", "What kind of work do you do?", "Was arbeiten Sie?"),
    say("A1", "I work in a hotel kitchen. I make breakfast for eighty guests.", "Ich arbeite in einer Hotelküche. Ich mache das Frühstück für achtzig Gäste."),
    hear("A2", "How do you usually get to work?", "Wie kommen Sie normalerweise zur Arbeit?"),
    say("A2", "Sorry, I didn't understand the question. Could you say it again, please?", "Entschuldigung, ich habe die Frage nicht verstanden. Könnten Sie sie bitte wiederholen?", { skill: "clarify" }),
    hear("A1", "Of course. How do you go to work? By car? By bus?", "Natürlich. Wie gehen Sie zur Arbeit? Mit dem Auto? Mit dem Bus?"),
    say("A1", "Ah, now I understand! By bike. It takes fifteen minutes.", "Ah, jetzt verstehe ich! Mit dem Velo. Es dauert fünfzehn Minuten."),
    hear("A2", "And what do you like to do on your day off?", "Und was machen Sie gern an Ihrem freien Tag?"),
    say("A2", "I sleep until nine. Then I go to the river with my children, or we cook together.", "Ich schlafe bis neun. Dann gehe ich mit den Kindern an den Fluss, oder wir kochen zusammen."),
    hear("A1", "Thank you. That was the first part.", "Danke. Das war der erste Teil."),
  ],
  [
    { id: "spell", heard: 2, right: 3, wrong: [5, 7, 13], lesson: "request", listen: { word: "spell", means: "buchstabieren" } },
    { id: "live-with", heard: 4, right: 5, wrong: [3, 7, 11], lesson: "question-word", listen: { word: "live", means: "wohnen" } },
    { id: "work", heard: 6, right: 7, wrong: [3, 5, 11], lesson: "question-word", listen: { word: "work", means: "Arbeit" } },
    { id: "go-to-work", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "How", means: "wie" } },
    { id: "day-off", heard: 12, right: 13, wrong: [3, 5, 11], lesson: "word", listen: { word: "day off", means: "freier Tag" } },
  ],
);
