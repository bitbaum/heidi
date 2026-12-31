import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unusual-payment",
  [
    hear("B1", "Hier ist Marti. Seit drei Tagen sind auf meinem Konto 90 000 Franken blockiert. Was soll das?", "This is Marti. For three days 90,000 francs have been blocked in my account. What's going on?"),
    say("B1", "Guten Tag, Herr Marti. Das Geld ist da, wir prüfen die Zahlung noch. Dafür brauche ich Ihre Hilfe.", "Hello, Mr Marti. The money is there; we're still checking the payment. I need your help with that."),
    hear("B1", "Glauben Sie etwa, ich habe das Geld gestohlen?", "Do you think I stole the money, or what?"),
    say("B2", "Nein, überhaupt nicht. Bei hohen Beträgen aus dem Ausland fragen wir immer nach, egal bei wem.", "No, not at all. With large amounts from abroad we always ask, no matter who it is."),
    hear("B1", "Also gut. Was wollen Sie wissen?", "All right then. What do you want to know?"),
    say("B1", "Von wem kommt das Geld, und wofür haben Sie es bekommen?", "Who is the money from, and what did you receive it for?"),
    hear("B1", "Mein Bruder und ich haben das Haus unserer Eltern in Split verkauft. Das ist meine Hälfte.", "My brother and I sold our parents' house in Split. This is my half."),
    say("B2", "Danke, das erklärt den Betrag. Auf der Zahlung steht nur ein Firmenname, deshalb ist sie aufgefallen.", "Thank you, that explains the amount. The payment shows only a company name; that's why it stood out."),
    hear("B1", "Das ist das Büro, das den Verkauf gemacht hat. Reicht Ihnen das?", "That's the office that handled the sale. Is that enough for you?"),
    say("B2", "Ich brauche es leider noch schriftlich: den Kaufvertrag und ein Papier, auf dem Sie beide als Besitzer stehen.", "I'm afraid I still need it in writing: the contract of sale and a paper that names you both as owners."),
    hear("B1", "Der Vertrag ist auf Kroatisch. Muss ich ihn übersetzen lassen?", "The contract is in Croatian. Do I have to have it translated?"),
    say("B1", "Das kläre ich heute noch ab. Schicken Sie ihn mir schon einmal so, am besten über das E-Banking.", "I'll find that out today. Send it to me as it is for now, ideally through e-banking."),
    hear("B1", "Und wann komme ich an mein Geld? Am Freitag muss ich eine Rechnung bezahlen.", "And when can I get at my money? I have to pay a bill on Friday."),
    say("B2", "Wenn die Papiere morgen da sind, rufe ich Sie am Donnerstag an. Versprechen kann ich nur den Anruf, nicht das Ergebnis.", "If the papers are here tomorrow, I'll call you on Thursday. I can only promise the call, not the result."),
    hear("A2", "In Ordnung. Dann suche ich die Papiere heute Abend.", "All right. Then I'll look for the papers this evening."),
  ],
  [
    { id: "gestohlen", heard: 2, right: 3, wrong: [11, 13, ["client-advice", 10]], lesson: "yes-no", listen: { word: "gestohlen", means: "stolen" } },
    { id: "was-wissen", heard: 4, right: 5, wrong: [13, 11, ["claim-call", 8]], lesson: "question-word", listen: { word: "wissen", means: "know" } },
    { id: "uebersetzen", heard: 10, right: 11, wrong: [5, 7, ["claim-call", 8]], lesson: "yes-no", listen: { word: "übersetzen", means: "translate" } },
    { id: "wann-geld", heard: 12, right: 13, wrong: [7, 5, 3], lesson: "question-word", listen: { word: "wann", means: "when" } },
  ],
);
