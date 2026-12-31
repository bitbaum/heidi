import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-bank",
  [
    hear("B1", "Sie kommen aus dem Verkauf. Was reizt Sie an einer Bank?", "You come from sales. What attracts you to a bank?"),
    say("B1", "In der Möbelabteilung sehe ich die Leute einmal. Hier könnte ich sie über Jahre begleiten.", "In the furniture department I see people once. Here I could be there for them over the years."),
    hear("B2", "Bei uns geht es um das Ersparte der Leute. Warum sollten sie gerade Ihnen vertrauen?", "Here it's about people's savings. Why should they trust you in particular?"),
    say("B2", "Weil ich niemandem etwas aufschwatze. Einer Familie habe ich vom teuren Sofa abgeraten, und sie kommt bis heute zu mir.", "Because I don't talk anybody into anything. I advised a family against the expensive sofa, and they still come to me today."),
    hear("B1", "Erzählen Sie mir von einem Fehler, der Geld gekostet hat.", "Tell me about a mistake that cost money."),
    say("B2", "Ich habe einmal einen Rabatt doppelt abgezogen. Das waren 640 Franken, und ich habe es noch am gleichen Tag gemeldet.", "I once took off a discount twice. That came to 640 francs, and I reported it the same day."),
    hear("B1", "Und was machen Sie seither anders?", "And what have you done differently since then?"),
    say("B1", "Bei grossen Beträgen lasse ich immer eine zweite Person nachrechnen. Das machen jetzt alle in der Abteilung so.", "With large amounts I always have a second person check the sums. Everybody in the department does that now."),
    hear("B2", "Ein Kunde, 62, will sein ganzes Alterskapital in eine einzige Aktie stecken. Wie gehen Sie vor?", "A client, 62, wants to put all his retirement savings into a single share. How do you proceed?"),
    say("B2", "Ich frage ihn, wovon er lebt, wenn die Hälfte weg ist. Dann zeige ich ihm, wie er das Risiko verteilen kann.", "I ask him what he'll live on if half of it is gone. Then I show him how he can spread the risk."),
    hear("B2", "Er bleibt aber dabei. Es ist ja sein Geld.", "But he sticks to it. It's his money, after all."),
    say("B2", "Dann hole ich meine Vorgesetzte dazu. Und ich halte schriftlich fest, dass ich ihm davon abgeraten habe.", "Then I bring in my manager. And I put in writing that I advised him against it."),
    hear("B1", "So machen wir es auch. Die Ausbildung in der Anlageberatung müssten Sie im ersten Jahr nachholen.", "That's how we do it too. You'd have to complete the training in investment advice in your first year."),
    say("B1", "Damit rechne ich. Bekomme ich dafür freie Tage, oder lerne ich am Abend?", "I'm expecting that. Do I get days off for it, or do I study in the evenings?"),
    hear("B1", "Sechs Tage im Jahr sind bezahlt. Den Rest lernen Sie in der Freizeit.", "Six days a year are paid. The rest you study in your free time."),
  ],
  [
    { id: "vertrauen", heard: 2, right: 3, wrong: [13, ["interview-lab", 11], ["interview-shop", 7]], lesson: "question-word", listen: { word: "vertrauen", means: "trust" } },
    { id: "fehler", heard: 4, right: 5, wrong: [9, 13, 1], lesson: "question-word", listen: { word: "Fehler", means: "mistake" } },
    { id: "anders", heard: 6, right: 7, wrong: [1, 13, ["interview-shop", 3]], lesson: "question-word", listen: { word: "anders", means: "differently" } },
    { id: "aktie", heard: 8, right: 9, wrong: [5, 13, ["interview-public", 9]], lesson: "question-word", listen: { word: "Wie gehen Sie vor", means: "how do you proceed" } },
  ],
);
