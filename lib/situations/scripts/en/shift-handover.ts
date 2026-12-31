import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shift-handover",
  [
    say("B1", "You were off yesterday, right? Then I'll start with what's new.", "Du hattest gestern frei, oder? Dann fange ich mit dem Neuen an."),
    hear("A2", "Please do. Who do I need to keep an eye on?", "Ja, bitte. Auf wen muss ich besonders achten?"),
    say("B1", "Mr. Gerber in room four. He was unsteady when he got up, both times, so I walked with him.", "Auf Herrn Gerber in Zimmer vier. Er war beim Aufstehen beide Male unsicher, darum habe ich ihn begleitet."),
    hear("B1", "Did he fall?", "Ist er gestürzt?"),
    say("B1", "No, he held on to me. But he's only had two glasses of water since breakfast.", "Nein, er hat sich an mir festgehalten. Aber er hat seit dem Frühstück nur zwei Gläser Wasser getrunken."),
    hear("B1", "That's not much in this heat. Does the nurse know?", "Das ist wenig bei dieser Hitze. Weiss es die Pflegefachfrau?"),
    say("B1", "Yes, I told Ivana at one thirty. She'd like you to write down everything he drinks.", "Ja, ich habe es Ivana um halb zwei gesagt. Du sollst bitte alles aufschreiben, was er trinkt."),
    hear("A2", "OK, I'll do that. And how's Ms. Roth in six?", "Gut, mache ich. Und wie geht es Frau Roth in der Sechs?"),
    say("B1", "She's been sitting by the phone since noon. Her son promised to call, and he hasn't yet.", "Sie sitzt seit dem Mittag neben dem Telefon. Ihr Sohn hat versprochen anzurufen und hat es noch nicht getan."),
    hear("B1", "Poor woman. Should I call him?", "Die Arme. Soll ich ihn anrufen?"),
    say("B1", "Only if she still hasn't heard from him by four. His number's in her file.", "Nur wenn sie bis vier nichts von ihm gehört hat. Seine Nummer steht in ihrem Dossier."),
    hear("A2", "Is there anything else that's still open?", "Ist sonst noch etwas offen?"),
    say("A2", "Just the laundry for room nine. It's in the hallway. Have a quiet shift!", "Nur die Wäsche für Zimmer neun. Sie steht im Gang. Ich wünsche dir einen ruhigen Dienst!"),
  ],
  [
    { id: "keep-eye", heard: 1, right: 2, wrong: [4, 10, 12], lesson: "question-word", listen: { word: "keep an eye on", means: "achten auf, im Auge behalten" } },
    { id: "nurse-know", heard: 5, right: 6, wrong: [2, 8, 12], lesson: "yes-no", listen: { word: "nurse", means: "Pflegefachfrau" } },
    { id: "call-him", heard: 9, right: 10, wrong: [4, 6, 12], lesson: "yes-no", listen: { word: "call him", means: "ihn anrufen" } },
    { id: "still-open", heard: 11, right: 12, wrong: [4, 6, 10], lesson: "yes-no", listen: { word: "still open", means: "noch offen" } },
  ],
);
