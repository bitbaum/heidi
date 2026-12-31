import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-office",
  [
    hear("B1", "Schön, händ Sie s chönne iirichte. Nämed Sie doch Platz.", "Schön, dass Sie es einrichten konnten. Nehmen Sie doch Platz."),
    say("A2", "Merci für d Iiladig.", "Danke für die Einladung."),
    hear("B1", "Verzelled Sie doch churz, was Sie bis jetzt gmacht händ.", "Erzählen Sie doch kurz, was Sie bis jetzt gemacht haben."),
    say("B1", "Ich ha s KV gmacht, nachher sächs Jahr i eme Reisebüro gschaffet, und jetzt bin ich bi eme Zahnarzt am Empfang.", "Ich habe das KV gemacht, danach sechs Jahre in einem Reisebüro gearbeitet, und jetzt bin ich bei einem Zahnarzt am Empfang."),
    hear("B1", "Und worum jetzt e Versicherig?", "Und warum jetzt eine Versicherung?"),
    say("B1", "Wil d Lüüt aalüted, wänn öppis passiert isch. Da cha mer würkli hälfe.", "Weil die Leute anrufen, wenn etwas passiert ist. Da kann man wirklich helfen."),
    hear("B1", "Händ Sie es Biispiil für en schwirige Fall?", "Haben Sie ein Beispiel für einen schwierigen Fall?"),
    say("B1", "E Familie isch z Rom am Flughafe gstande, und de Rückflug isch gstriche gsi.", "Eine Familie stand in Rom am Flughafen, und der Rückflug war gestrichen."),
    hear("A2", "Und was händ Sie dänn gmacht?", "Und was haben Sie dann gemacht?"),
    say("B1", "Ich ha s Hotel verlängeret und en Zug für de nöchscht Tag gfunde. Am nüüni isch alles klar gsi.", "Ich habe das Hotel verlängert und einen Zug für den nächsten Tag gefunden. Um neun war alles klar."),
    hear("B1", "Was macht Ihne Müeh?", "Was macht Ihnen Mühe?"),
    say("B1", "Ich wott alles sälber erledige. Jetzt schriib ich am Morge uf, was ich cha abgä.", "Ich will alles selbst erledigen. Jetzt schreibe ich am Morgen auf, was ich abgeben kann."),
    hear("A2", "Guet. Händ Sie no Frage a eus?", "Gut. Haben Sie noch Fragen an uns?"),
    say("B1", "Ja, zwei. Wie lang gaht d Iifüerig, und wer hilft mer am Aafang?", "Ja, zwei. Wie lange dauert die Einführung, und wer hilft mir am Anfang?"),
    hear("B1", "Sächs Wuche, und di ganz Ziit isch öpper näbe Ihne. Mir gänd Ihne bis am Mittwuch Bscheid.", "Sechs Wochen, und die ganze Zeit ist jemand neben Ihnen. Wir geben Ihnen bis Mittwoch Bescheid."),
  ],
  [
    { id: "insurance", heard: 4, right: 5, wrong: [7, 11, ["small-talk", 8]], lesson: "question-word", listen: { word: "worum", means: "warum" } },
    { id: "example", heard: 6, right: 7, wrong: [3, 5, 13], lesson: "request", listen: { word: "Biispiil", means: "Beispiel" } },
    { id: "hard", heard: 10, right: 11, wrong: [9, 5, 1], lesson: "question-word", listen: { word: "Müeh", means: "Mühe" } },
    { id: "questions", heard: 12, right: 13, wrong: [11, 3, 1], lesson: "yes-no", listen: { word: "Frage", means: "Fragen" } },
  ],
);
