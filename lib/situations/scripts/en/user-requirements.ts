import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "user-requirements",
  [
    hear("B1", "I've made a list for the new app. I need twelve more buttons.", "Ich habe eine Liste für die neue App gemacht. Ich brauche noch zwölf Knöpfe mehr."),
    say("B2", "Before we get to the buttons, could you walk me through yesterday morning?", "Bevor wir zu den Knöpfen kommen: Könnten Sie mir den gestrigen Morgen schildern?"),
    hear("B1", "Yesterday? I came in at six, and by seven I had four people standing around.", "Gestern? Ich kam um sechs, und um sieben standen vier Leute herum."),
    say("B1", "What were they waiting for?", "Worauf haben sie gewartet?"),
    hear("B2", "For me. Every time a truck comes in, I have to look up which gate is free, in three different lists.", "Auf mich. Bei jedem Lastwagen muss ich nachschauen, welches Tor frei ist, und zwar in drei verschiedenen Listen."),
    say("B1", "How long does that take you per truck?", "Wie lange brauchen Sie dafür pro Lastwagen?"),
    hear("B1", "Five minutes, and we get thirty trucks a day. You do the math.", "Fünf Minuten, und es kommen dreissig Lastwagen am Tag. Rechnen Sie selbst."),
    say("B2", "That's two and a half hours. So maybe you don't need twelve buttons. You need one screen that shows the free gates.", "Das sind zweieinhalb Stunden. Vielleicht brauchen Sie also keine zwölf Knöpfe, sondern eine Seite, die die freien Tore zeigt."),
    hear("B2", "Hm. If it did that, I could cross out half my list. When can I have it?", "Hm. Dann könnte ich die halbe Liste streichen. Wann kann ich das haben?"),
    say("B2", "In two weeks. That one can still go into this release, but the rest will have to wait.", "In zwei Wochen. Das passt noch in diese Version, der Rest muss aber warten."),
    hear("B2", "Why? They're tiny little buttons. How hard can it be?", "Warum? Es sind winzige Knöpfe. So schwierig kann das doch nicht sein?"),
    say("B2", "Each one is small, but each one has to be tested. If I squeeze them in, your gates won't be ready either.", "Jeder ist klein, aber jeder muss getestet werden. Wenn ich sie noch hineinquetsche, werden auch Ihre Tore nicht fertig."),
    hear("B1", "I get that. And what happens to my list?", "Das leuchtet mir ein. Und was passiert mit meiner Liste?"),
    say("B1", "We'll go through it together in the first week of June. By then you'll know what you still miss.", "Wir gehen sie in der ersten Juniwoche zusammen durch. Bis dann wissen Sie, was Ihnen noch fehlt."),
    hear("B1", "Good. Come by at six tomorrow and see it with your own eyes.", "Gut. Kommen Sie morgen um sechs vorbei und schauen Sie es sich selbst an."),
  ],
  [
    { id: "when-have-it", heard: 8, right: 9, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "When", means: "wann" } },
    { id: "how-hard", heard: 10, right: 11, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "hard", means: "schwierig" } },
    { id: "my-list", heard: 12, right: 13, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "happens", means: "passieren" } },
  ],
);
