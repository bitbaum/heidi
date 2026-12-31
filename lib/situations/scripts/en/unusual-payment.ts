import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unusual-payment",
  [
    hear("B1", "I've been waiting for four days! Where's my money?", "Ich warte seit vier Tagen! Wo ist mein Geld?"),
    say("B1", "It has arrived, Mr. Haas, and it's safe. I just can't release it yet.", "Es ist angekommen, Herr Haas, und es ist sicher. Ich kann es nur noch nicht freigeben."),
    hear("B2", "And why not? Are you calling me a criminal?", "Und warum nicht? Halten Sie mich für einen Kriminellen?"),
    say("B2", "Not at all. When a sum this large comes from abroad, we ask every client about it, not just you.", "Überhaupt nicht. Wenn so viel Geld aus dem Ausland kommt, fragen wir alle danach, nicht nur Sie."),
    hear("B1", "OK, so what exactly do you want to know?", "Gut, was genau wollen Sie also wissen?"),
    say("B1", "Who sent you the 90,000 francs, and what are they for?", "Wer hat Ihnen die 90 000 Franken geschickt, und wofür sind sie?"),
    hear("B1", "My sister in Montreal. We've sold our parents' house, and this is my half.", "Meine Schwester in Montreal. Wir haben das Haus unserer Eltern verkauft, und das ist meine Hälfte."),
    say("B2", "Thank you, that already helps a lot. Do you have anything in writing about the sale?", "Danke, das hilft schon sehr. Haben Sie etwas Schriftliches zum Verkauf?"),
    hear("B1", "The contract, of course. But it's thirty pages long, and it's in French. Do you need all of it?", "Den Vertrag natürlich. Aber er hat dreissig Seiten und ist auf Französisch. Brauchen Sie alles?"),
    say("B1", "Only the pages with the names, the price and the signatures. French is fine.", "Nur die Seiten mit den Namen, dem Preis und den Unterschriften. Französisch geht."),
    hear("B1", "And then? If I don't pay the deposit on Friday, I'll lose the apartment.", "Und dann? Wenn ich am Freitag die Anzahlung nicht leiste, ist die Wohnung weg."),
    say("B2", "If I have the papers by noon tomorrow, I'll take them to the people who decide myself. I can't promise you Friday, though.", "Wenn ich die Unterlagen morgen bis Mittag habe, bringe ich sie selbst zur zuständigen Stelle. Den Freitag kann ich Ihnen aber nicht versprechen."),
    hear("B2", "So what am I supposed to tell the seller?", "Und was soll ich dem Verkäufer sagen?"),
    say("B1", "I'll give you a letter today that says the money is here and is being checked. Would that help?", "Ich gebe Ihnen heute einen Brief mit, in dem steht, dass das Geld da ist und geprüft wird. Würde das helfen?"),
    hear("A2", "Yes, it would. I'll send you the contract tonight.", "Ja, das hilft. Ich schicke Ihnen den Vertrag heute Abend."),
  ],
  [
    { id: "want-to-know", heard: 4, right: 5, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "exactly", means: "genau" } },
    { id: "all-pages", heard: 8, right: 9, wrong: [1, 5, 13], lesson: "yes-no", listen: { word: "all of it", means: "alles davon" } },
    { id: "seller", heard: 12, right: 13, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "seller", means: "Verkäufer" } },
  ],
);
