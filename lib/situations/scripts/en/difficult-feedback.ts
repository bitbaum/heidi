import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "difficult-feedback",
  [
    say("B1", "Elif, do you have ten minutes? There's something I'd like to talk to you about.", "Elif, hast du zehn Minuten? Ich möchte etwas mit dir besprechen."),
    hear("B1", "Sure. That sounds serious. Is something wrong?", "Klar. Das klingt ernst. Stimmt etwas nicht?"),
    say("B2", "Your last three weekly reports came in two days late, and I can't start mine without yours.", "Deine letzten drei Wochenberichte kamen zwei Tage zu spät, und ohne deinen kann ich mit meinem nicht anfangen."),
    hear("B2", "Come on, it's a weekly report. Does it really matter?", "Ach komm, es ist ein Wochenbericht. Ist das wirklich so wichtig?"),
    say("B2", "To me it does. Last Thursday I was here until nine, finishing my part.", "Für mich schon. Letzten Donnerstag war ich bis neun hier, um meinen Teil fertig zu machen."),
    hear("B2", "Oh. I had no idea. Why didn't you say so earlier?", "Oh, das wusste ich nicht. Warum hast du das nicht früher gesagt?"),
    say("B2", "I should have, you're right. What's getting in the way on your end?", "Das hätte ich tun sollen, du hast recht. Woran liegt es denn bei dir?"),
    hear("B2", "I took over Paul's clients on top of my own. I'm completely swamped.", "Ich habe zu meinen Kunden noch die von Paul übernommen. Ich gehe in der Arbeit unter."),
    say("B2", "That's too much for one person. What could you hand over?", "Das ist zu viel für eine Person. Was könntest du abgeben?"),
    hear("B1", "The statistics, maybe. They take me half a day a week.", "Vielleicht die Statistik. Die kostet mich jede Woche einen halben Tag."),
    say("B2", "I'll take those off your plate until summer. In return, I need your report by noon on Wednesday.", "Die nehme ich dir bis im Sommer ab. Dafür brauche ich deinen Bericht bis Mittwochmittag."),
    hear("B1", "And if I can see I'm not going to make it?", "Und wenn ich merke, dass ich es nicht schaffe?"),
    say("B1", "Then tell me on Tuesday, not on Thursday night.", "Dann sag es mir am Dienstag und nicht erst am Donnerstagabend."),
    hear("B1", "Deal. And thanks for telling me to my face.", "Abgemacht. Und danke, dass du es mir direkt sagst."),
  ],
  [
    { id: "wrong", heard: 1, right: 2, wrong: [8, 10, 12], lesson: "yes-no", listen: { word: "wrong", means: "nicht in Ordnung" } },
    { id: "matter", heard: 3, right: 4, wrong: [6, 8, 12], lesson: "yes-no", listen: { word: "matter", means: "wichtig sein" } },
    { id: "say-so", heard: 5, right: 6, wrong: [2, 10, 12], lesson: "question-word", listen: { word: "say so", means: "das sagen" } },
    { id: "make-it", heard: 11, right: 12, wrong: [4, 6, 8], lesson: "word", listen: { word: "make it", means: "es rechtzeitig schaffen" } },
  ],
);
