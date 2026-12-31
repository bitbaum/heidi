import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-phone",
  [
    hear("A2", "Hi, it's Nadia Costa from HR. You applied for our lab job. Is now a good time?", "Guten Tag, hier ist Nadia Costa von der Personalabteilung. Sie haben sich auf unsere Stelle im Labor beworben. Passt es gerade?"),
    say("A2", "I'm on the train, so the call may drop. But go ahead.", "Ich bin im Zug, die Verbindung kann also abbrechen. Aber legen Sie los."),
    hear("A2", "I'll keep it short, then. How soon could you join us?", "Dann mache ich es kurz. Ab wann wären Sie frei?"),
    say("B1", "On March 1. I have to give two months' notice.", "Am ersten März. Ich habe zwei Monate Kündigungsfrist."),
    hear("A2", "And what kind of permit do you have?", "Und welche Bewilligung haben Sie?"),
    say("A1", "I have a B permit. It's valid until next summer.", "Ich habe den Ausweis B. Er ist bis nächsten Sommer gültig."),
    hear("B1", "The whole team works in English. Would that be all right for you?", "Das ganze Team arbeitet auf Englisch. Wäre das für Sie in Ordnung?"),
    say("B1", "Yes. I write emails in English every day, and I'm getting better on the phone.", "Ja. Ich schreibe jeden Tag Mails auf Englisch, und am Telefon werde ich immer besser."),
    hear("A2", "You're doing just fine. Could you come in next Tuesday at two fifteen?", "Das klappt doch bestens. Könnten Sie nächsten Dienstag um Viertel nach zwei vorbeikommen?"),
    say("A2", "Sorry, we were in a tunnel. Did you say Tuesday or Thursday?", "Entschuldigung, wir waren im Tunnel. Haben Sie Dienstag oder Donnerstag gesagt?", { skill: "clarify" }),
    hear("A2", "Tuesday, two fifteen. It'll take about an hour. Does that work for you?", "Dienstag, Viertel nach zwei. Es dauert etwa eine Stunde. Geht das bei Ihnen?"),
    say("A2", "I work until three on Tuesdays. Would four o'clock be possible?", "Am Dienstag arbeite ich bis drei. Ginge es auch um vier?"),
    hear("A2", "Four works. You'll meet me and Stefan, who runs the lab.", "Vier geht. Sie treffen mich und Stefan, der das Labor leitet."),
    say("A2", "Great. Could you put the address in an email, please?", "Sehr gut. Könnten Sie mir die Adresse bitte per Mail schicken?"),
    hear("A2", "You'll have it in ten minutes. Have a safe trip!", "Sie haben sie in zehn Minuten. Gute Fahrt!"),
  ],
  [
    { id: "how-soon", heard: 2, right: 3, wrong: [5, 7, 1], lesson: "question-word", listen: { word: "How soon", means: "ab wann" } },
    { id: "permit", heard: 4, right: 5, wrong: [3, 7, 1], lesson: "word", listen: { word: "permit", means: "Bewilligung" } },
    { id: "tuesday", heard: 10, right: 11, wrong: [5, 7, 3], lesson: "yes-no", listen: { word: "work for you", means: "Ihnen passen" } },
  ],
);
