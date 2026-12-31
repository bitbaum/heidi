import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "difficult-feedback",
  [
    say("B1", "Hast du zehn Minuten? Ich möchte etwas ansprechen, das mich beschäftigt.", "Do you have ten minutes? I'd like to bring up something that's on my mind."),
    hear("A2", "Klar. Ist etwas passiert?", "Of course. Has something happened?"),
    say("B1", "Dein Wochenbericht war jetzt viermal zu spät. Letztes Mal kam er am Freitag um halb sechs.", "Your weekly report has now been late four times. Last time it came on Friday at half past five."),
    hear("B1", "Ach so. Ist das denn so schlimm?", "Oh, I see. Is that so bad?"),
    say("B2", "Für mich schon. Ohne deine Zahlen kann ich nicht abschliessen, und dann sitze ich bis acht Uhr im Büro.", "For me it is. Without your figures I can't close the week, and then I'm in the office until eight."),
    hear("B1", "Das habe ich nicht gewusst. Warum hast du nie etwas gesagt?", "I didn't know that. Why did you never say anything?"),
    say("B2", "Ich wollte keinen Streit. Im Nachhinein war das falsch.", "I didn't want an argument. Looking back, that was wrong."),
    hear("B2", "Weisst du, seit Rolf weg ist, betreue ich seine Kunden auch noch. Ich komme kaum mehr nach.", "You know, since Rolf left I've been looking after his customers as well. I can hardly keep up."),
    say("B1", "Das ist zu viel für eine Person. Weiss unsere Chefin davon?", "That's too much for one person. Does our boss know about it?"),
    hear("B1", "Nein. Sie soll nicht denken, dass ich es nicht schaffe.", "No. I don't want her to think I can't manage."),
    say("B1", "Sag es ihr trotzdem. Wenn du möchtest, komme ich mit.", "Tell her all the same. If you like, I'll come with you."),
    hear("B1", "Das wäre nett. Und was machen wir mit dem Bericht?", "That would be kind. And what do we do about the report?"),
    say("B2", "Schick mir die Zahlen am Donnerstag bis vier Uhr. Der Text kann bis Montag warten.", "Send me the figures on Thursday by four. The text can wait until Monday."),
    hear("B1", "Das schaffe ich. Danke, dass du direkt zu mir gekommen bist.", "I can do that. Thank you for coming straight to me."),
  ],
  [
    { id: "passiert", heard: 1, right: 2, wrong: [12, ["interview-phone", 7], ["cancel-contract", 9]], lesson: "yes-no", listen: { word: "passiert", means: "happened" } },
    { id: "nie-gesagt", heard: 5, right: 6, wrong: [12, 4, 10], lesson: "question-word", listen: { word: "Warum", means: "why" } },
    { id: "bericht", heard: 11, right: 12, wrong: [6, 4, ["interview-tech", 3]], lesson: "question-word", listen: { word: "Bericht", means: "report" } },
  ],
);
