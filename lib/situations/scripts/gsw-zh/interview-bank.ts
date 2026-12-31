import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-bank",
  [
    hear("B1", "Sie händ sibe Jahr uf de Poscht gschaffet. Worum wänd Sie jetzt zu ere Bank?", "Sie haben sieben Jahre auf der Post gearbeitet. Warum möchten Sie jetzt zu einer Bank?"),
    say("B1", "Am Schalter händ mich vill Lüüt gfragt, was si mit ihrem Gäld sölled mache. Das wett ich richtig lerne.", "Am Schalter haben mich viele Leute gefragt, was sie mit ihrem Geld machen sollen. Das möchte ich richtig lernen."),
    hear("B1", "Und worum grad mir und nöd d Konkurränz?", "Und warum gerade wir und nicht die Konkurrenz?"),
    say("B1", "Wil Sie i de chliine Dörfer no Schalter händ. Mini Nachbere kenned ihre Berater sit Jahre.", "Weil Sie in den kleinen Dörfern noch Schalter haben. Meine Nachbarn kennen ihren Berater seit Jahren."),
    hear("B2", "E Chundin isch zweiesächzgi und wott ihres ganze Gäld in Aktie aalege. Was säged Sie ere?", "Eine Kundin ist zweiundsechzig und will ihr ganzes Geld in Aktien anlegen. Was sagen Sie ihr?"),
    say("B2", "Zerscht frag ich, wänn si s bruucht. Wänn si i drüü Jahr i Pension gaht, säg ich klar, dass das z riskant isch.", "Zuerst frage ich, wann sie es braucht. Wenn sie in drei Jahren in Pension geht, sage ich klar, dass das zu riskant ist."),
    hear("B2", "Und wänn si s gliich wott?", "Und wenn sie es trotzdem will?"),
    say("B2", "Dänn zeig ich ere a eme Biispiil, was i eme schlächte Jahr passiert, und schriib uf, dass ich ere abgrate ha.", "Dann zeige ich ihr an einem Beispiel, was in einem schlechten Jahr passiert, und schreibe auf, dass ich ihr abgeraten habe."),
    hear("B1", "Verzelled Sie vo eme Fähler, wo Ihne passiert isch.", "Erzählen Sie von einem Fehler, der Ihnen passiert ist."),
    say("B2", "Ich ha emal en Iizahlig uf s falsche Konto buecht. Ich ha s grad gmäldet, und am Aabig isch s Gäld am richtige Ort gsi.", "Ich habe einmal eine Einzahlung auf das falsche Konto gebucht. Ich habe es gleich gemeldet, und am Abend war das Geld am richtigen Ort."),
    hear("B1", "Und was mached Sie sithär anders?", "Und was machen Sie seither anders?"),
    say("B1", "Ich läse d Nummere lut vor, bevor ich bestätige. D Chunde sind froh drum.", "Ich lese die Nummer laut vor, bevor ich bestätige. Die Kunden sind froh darum."),
    hear("B1", "Das überzüügt mich. Am Aafang händ Sie bi eus aber no kei eigeni Chunde. Isch das für Sie i Ornig?", "Das überzeugt mich. Am Anfang haben Sie bei uns aber noch keine eigenen Kunden. Ist das für Sie in Ordnung?"),
    say("B1", "Ja, so lern ich s richtig. Wer begleitet mich i dere Ziit?", "Ja, so lerne ich es richtig. Wer begleitet mich in dieser Zeit?"),
    hear("B1", "De Herr Frei, er isch sit zwänzg Jahr da. Sie ghöred am Mäntig vo eus.", "Herr Frei, er ist seit zwanzig Jahren hier. Sie hören am Montag von uns."),
  ],
  [
    { id: "why-us", heard: 2, right: 3, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "grad mir", means: "gerade wir" } },
    { id: "all-in-shares", heard: 4, right: 5, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "ihres ganze Gäld", means: "ihr ganzes Geld" } },
    { id: "mistake", heard: 8, right: 9, wrong: [5, 3, 13], lesson: "request", listen: { word: "Fähler", means: "Fehler" } },
    { id: "since-then", heard: 10, right: 11, wrong: [3, 13, 1], lesson: "question-word", listen: { word: "anders", means: "anders" } },
  ],
);
