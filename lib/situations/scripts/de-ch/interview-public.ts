import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-public",
  [
    hear("B1", "Heute arbeiten Sie am Empfang einer Klinik. Warum möchten Sie zur Gemeinde?", "At the moment you work at the reception of a clinic. Why do you want to join the municipality?"),
    say("B1", "In der Klinik sehe ich nur, wer krank ist. Zur Gemeinde kommen alle: junge Eltern, neue Nachbarn, alte Leute.", "At the clinic I only see people who are ill. Everybody comes to the municipality: young parents, new neighbours, old people."),
    hear("B1", "Eine gute Bekannte fragt Sie, wo ihr früherer Mann jetzt wohnt. Sie sehen die Adresse im System. Was sagen Sie?", "A woman you know well asks you where her ex-husband lives now. You can see the address in the system. What do you say?"),
    say("B2", "Dass ich ihr das nicht sagen darf. Ich schaue auch nicht nach, nur weil ich es könnte.", "That I'm not allowed to tell her. And I don't look it up just because I could."),
    hear("B1", "Und wenn sie deswegen böse auf Sie ist?", "And if she's angry with you because of it?"),
    say("B1", "Das halte ich aus. Ihre Adresse würde ich ja auch niemandem geben, und das sage ich ihr.", "I can live with that. I wouldn't give anybody her address either, and I tell her so."),
    hear("B1", "Wie reagieren Sie, wenn jemand Sie am Schalter anschreit?", "How do you react when somebody shouts at you at the counter?"),
    say("B1", "Ich rede leiser, nicht lauter. In der Klinik steckte hinter der Wut fast immer eine Sorge, oft eine Rechnung.", "I speak more quietly, not more loudly. At the clinic there was nearly always a worry behind the anger, often a bill."),
    hear("B1", "Und wann holen Sie Hilfe?", "And when do you get help?"),
    say("B1", "Wenn mir jemand droht. Dann drücke ich den Knopf und diskutiere nicht mehr.", "When somebody threatens me. Then I press the button and stop arguing."),
    hear("A2", "Gut. Jetzt zu Ihren Fragen.", "Good. Now to your questions."),
    say("B1", "Wer führt mich in die Programme ein? Und an welchem Abend ist der Schalter länger offen?", "Who will introduce me to the software? And on which evening is the counter open longer?"),
    hear("B1", "Frau Zbinden begleitet Sie zwei Monate lang. Und am Montag haben wir bis 18.30 Uhr offen.", "Ms Zbinden will be at your side for two months. And on Mondays we're open until 6.30 pm."),
    say("A2", "Das passt. Darf ich dafür am Dienstag später anfangen?", "That suits me. May I start later on Tuesdays in return?"),
    hear("A2", "Ja, das machen hier alle so. Sie hören bis Freitag von uns.", "Yes, everybody here does that. You'll hear from us by Friday."),
  ],
  [
    { id: "adresse", heard: 2, right: 3, wrong: [9, 11, 1], lesson: "question-word", listen: { word: "Adresse", means: "address" } },
    { id: "boese", heard: 4, right: 5, wrong: [11, 1, 13], lesson: "question-word", listen: { word: "böse", means: "angry" } },
    { id: "anschreit", heard: 6, right: 7, wrong: [11, 3, 13], lesson: "question-word", listen: { word: "anschreit", means: "shouts at" } },
    { id: "hilfe-holen", heard: 8, right: 9, wrong: [1, 11, 5], lesson: "question-word", listen: { word: "wann", means: "when" } },
  ],
);
