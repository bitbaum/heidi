import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "delivery-late",
  [
    hear("B1", "It's me again, from the carpentry shop. Where's my wood? I have three people here with nothing to do!", "Ich bin es wieder, von der Schreinerei. Wo bleibt mein Holz? Bei mir haben drei Leute nichts zu tun!"),
    say("B1", "I know, and I'm sorry. I've just talked to the driver. He's stuck in traffic near Bern.", "Ich weiss, und es tut mir leid. Ich habe gerade mit dem Fahrer gesprochen. Er steht bei Bern im Stau."),
    hear("A2", "So when will he get here? And the truth this time, please.", "Und wann ist er hier? Diesmal bitte die Wahrheit."),
    say("B1", "Not before one thirty. I'd rather say that now than call you again at noon.", "Nicht vor halb zwei. Das sage ich lieber jetzt, als Sie am Mittag nochmals anzurufen."),
    hear("A2", "One thirty! Is everything on the truck, at least?", "Halb zwei! Ist wenigstens alles auf dem Lastwagen?"),
    say("B1", "Unfortunately not. He has the oak, but the boards are still in our warehouse.", "Leider nicht. Die Eiche hat er dabei, aber die Bretter sind noch bei uns im Lager."),
    hear("B1", "You're kidding. How did that happen?", "Das darf nicht wahr sein. Wie konnte das passieren?"),
    say("B1", "The truck was full, and nobody told you. That was our mistake.", "Der Lastwagen war voll, und niemand hat es Ihnen gesagt. Das war unser Fehler."),
    hear("B1", "And what are my people supposed to do until then?", "Und was sollen meine Leute bis dann machen?"),
    say("B1", "I could send you a van with twenty boards by eleven. Would that keep them busy?", "Ich könnte Ihnen bis elf einen Lieferwagen mit zwanzig Brettern schicken. Hätten sie damit zu tun?"),
    hear("A2", "Twenty would help. And the rest of the boards?", "Zwanzig würden helfen. Und die übrigen Bretter?"),
    say("A2", "Tomorrow at seven. I'll load them myself tonight.", "Morgen um sieben. Ich lade sie heute Abend selbst auf."),
    hear("B1", "And who's paying me for the lost morning?", "Und wer bezahlt mir den verlorenen Morgen?"),
    say("B1", "I can't decide that. I'll ask my boss today and call you before five, whatever the answer is.", "Das kann ich nicht entscheiden. Ich frage heute meinen Chef und rufe Sie vor fünf an, egal, was er sagt."),
    hear("A2", "Before five, OK. I'll open the gate for the van.", "Vor fünf, gut. Ich mache das Tor für den Lieferwagen auf."),
  ],
  [
    { id: "get-here", heard: 2, right: 3, wrong: [5, 7, 13], lesson: "question-word", listen: { word: "get here", means: "hier ankommen" } },
    { id: "everything", heard: 4, right: 5, wrong: [9, 11, 13], lesson: "yes-no", listen: { word: "at least", means: "wenigstens" } },
    { id: "happen", heard: 6, right: 7, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "happen", means: "passieren" } },
    { id: "until-then", heard: 8, right: 9, wrong: [5, 7, 13], lesson: "question-word", listen: { word: "until then", means: "bis dann" } },
  ],
);
