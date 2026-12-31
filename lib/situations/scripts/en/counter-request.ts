import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-request",
  [
    hear("A2", "Hello. I got this letter from my landlord, and I don't understand what he wants.", "Guten Tag. Ich habe diesen Brief von meinem Vermieter bekommen und verstehe nicht, was er will."),
    say("A2", "Let's read it together. Are you moving into a new apartment?", "Lesen wir ihn zusammen. Ziehen Sie in eine neue Wohnung?"),
    hear("A2", "Yes, on the first of May. He's asking for a confirmation. What does he mean?", "Ja, am ersten Mai. Er verlangt eine Bestätigung. Was meint er damit?"),
    say("B1", "It says so here, in the second paragraph. He wants to see on paper where you live now.", "Hier steht es, im zweiten Abschnitt. Er möchte schriftlich sehen, wo Sie jetzt wohnen."),
    hear("A2", "And I can get that from you? What do you need?", "Und das bekomme ich bei Ihnen? Was brauchen Sie dafür?"),
    say("A2", "Just your ID, please. And then we'll fill out this form.", "Nur Ihren Ausweis, bitte. Und dann füllen wir dieses Formular aus."),
    hear("A2", "Goodness, that's long. Do I have to fill out all of it?", "Oje, ist das lang. Muss ich alles ausfüllen?"),
    say("A2", "No, only the top part: name, date of birth, address. The rest is for us.", "Nein, nur den oberen Teil: Name, Geburtsdatum, Adresse. Der Rest ist für uns."),
    hear("A2", "And what do I put on this line, where it says “purpose”?", "Und was schreibe ich hier, wo «Zweck» steht?"),
    say("A2", "Just write “for my landlord.” That's enough.", "Schreiben Sie einfach «für meinen Vermieter». Das genügt."),
    hear("B1", "He needs it by Friday, he says. Can I take it with me now?", "Er braucht es bis Freitag, sagt er. Kann ich es gleich mitnehmen?"),
    say("B1", "Not today, because my colleague has to sign it. You can pick it up tomorrow after two, or I can mail it.", "Heute nicht, weil meine Kollegin es noch unterschreiben muss. Sie können es morgen nach zwei abholen, oder ich schicke es mit der Post."),
    hear("A2", "I'll pick it up. What does it cost?", "Ich hole es ab. Was kostet das?"),
    say("A1", "Twenty francs. You can pay by card or in cash.", "Zwanzig Franken. Sie können mit Karte oder bar bezahlen."),
    hear("A2", "That was easier than I thought. See you tomorrow!", "Das war einfacher, als ich dachte. Bis morgen!"),
  ],
  [
    { id: "what-need", heard: 4, right: 5, wrong: [1, 9, 11], lesson: "question-word", listen: { word: "need", means: "brauchen" } },
    { id: "all-of-it", heard: 6, right: 7, wrong: [3, 11, 13], lesson: "yes-no", listen: { word: "fill out", means: "ausfüllen" } },
    { id: "take-now", heard: 10, right: 11, wrong: [1, 3, 9], lesson: "yes-no", listen: { word: "take it with me", means: "es mitnehmen" } },
    { id: "cost", heard: 12, right: 13, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "cost", means: "kosten" } },
  ],
);
