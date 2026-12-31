import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-pain",
  [
    hear("A2", "You have so much to do. Don't worry about me, I'm fine.", "Sie haben so viel zu tun. Machen Sie sich keine Sorgen um mich, es geht schon."),
    say("A2", "I have time for you. I can see you holding your stomach. Does it hurt?", "Ich habe Zeit für Sie. Ich sehe, dass Sie sich den Bauch halten. Tut er weh?"),
    hear("A2", "A little, since last night. I didn't want to wake anybody.", "Ein wenig, seit gestern Nacht. Ich wollte niemanden wecken."),
    say("A2", "You can ring the bell at any time, that's what it's there for. Can you show me where?", "Sie dürfen jederzeit klingeln, dafür ist die Glocke da. Können Sie mir zeigen, wo?"),
    hear("A2", "Here, on the right, quite low down.", "Hier rechts, ziemlich weit unten."),
    say("B1", "If zero is no pain and ten is the worst you can imagine, where are you now?", "Wenn null kein Schmerz ist und zehn der schlimmste, den Sie sich vorstellen können: Wo sind Sie jetzt?"),
    hear("B1", "Maybe a four. When I cough, it's more like an eight.", "Vielleicht bei vier. Wenn ich huste, eher bei acht."),
    say("B1", "Eight is a lot. Is there anything that makes it better?", "Acht ist viel. Gibt es etwas, was hilft?"),
    hear("B1", "If I lie on my side and pull up my knees. Is it something serious?", "Wenn ich auf der Seite liege und die Knie anziehe. Ist es etwas Ernstes?"),
    say("B1", "I can't tell you that, and I don't want to guess. That's why I'm getting the nurse now.", "Das kann ich nicht sagen, und raten möchte ich nicht. Darum hole ich jetzt die Pflegefachfrau."),
    hear("B1", "Oh, please don't. I told her an hour ago that everything was OK. Won't she be annoyed?", "Ach, lieber nicht. Ich habe ihr vor einer Stunde gesagt, es sei alles gut. Ärgert sie sich dann nicht?"),
    say("B1", "No, she'd much rather know. I'll tell her what you told me, so you don't have to start over.", "Nein, sie will das unbedingt wissen. Ich sage ihr, was Sie mir erzählt haben, dann müssen Sie nicht von vorn anfangen."),
    hear("A2", "All right. Can I have some tea while I wait?", "Gut. Kann ich einen Tee haben, während ich warte?"),
    say("A2", "Let me ask her first, just to be safe. I'll be back in five minutes.", "Ich frage sie zuerst, zur Sicherheit. In fünf Minuten bin ich zurück."),
    hear("A2", "Thank you. I'm glad you asked me twice.", "Danke. Ich bin froh, dass Sie zweimal gefragt haben."),
  ],
  [
    { id: "serious", heard: 8, right: 9, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "serious", means: "ernst, schlimm" } },
    { id: "annoyed", heard: 10, right: 11, wrong: [1, 5, 7], lesson: "yes-no", listen: { word: "annoyed", means: "verärgert" } },
    { id: "tea", heard: 12, right: 13, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "while I wait", means: "während ich warte" } },
  ],
);
