import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "claim-call",
  [
    say("A2", "Schadendienst, guten Tag. Was ist passiert?", "Claims department, hello. What has happened?"),
    hear("B1", "In unserer Küche ist ein Rohr geplatzt! Alles steht unter Wasser!", "A pipe has burst in our kitchen! Everything is under water!"),
    say("B1", "Was für ein Schreck! Haben Sie das Wasser schon abgestellt?", "That's a shock. Have you turned the water off yet?"),
    hear("B1", "Ja, vor einer halben Stunde. Aber der Parkettboden ist kaputt.", "Yes, half an hour ago. But the parquet floor is ruined."),
    say("A2", "Gut gemacht. Wann haben Sie das Wasser bemerkt?", "Well done. When did you notice the water?"),
    hear("A2", "Heute um halb sieben. Ich wollte Kaffee machen.", "Today at half past six. I was going to make coffee."),
    say("B1", "Und was ist ausser dem Boden noch nass geworden?", "And what else got wet apart from the floor?"),
    hear("B1", "Zwei Stühle, der Teppich und ein Kasten. Soll ich das alles wegwerfen?", "Two chairs, the rug and a cupboard. Should I throw it all away?"),
    say("B1", "Bitte noch nicht. Machen Sie zuerst Fotos: vom Rohr, vom Boden und von jedem Möbelstück.", "Please don't yet. Take photos first: of the pipe, the floor and every piece of furniture."),
    hear("B1", "Gut. Der Sanitär ist schon unterwegs. Darf er das Rohr reparieren?", "OK. The plumber is already on his way. Is he allowed to repair the pipe?"),
    say("B1", "Ja, sicher. Er soll das kaputte Stück aufbewahren und Ihnen eine Rechnung schreiben.", "Yes, of course. He should keep the broken piece and write you an invoice."),
    hear("B1", "Und wer bezahlt den Boden? Der hat 7000 Franken gekostet.", "And who pays for the floor? It cost 7,000 francs."),
    say("B1", "Das kann ich Ihnen am Telefon nicht sagen. Unsere Expertin ruft Sie morgen bis Mittag an und kommt dann vorbei.", "I can't tell you that on the phone. Our expert will call you tomorrow by noon and then come round."),
    hear("A2", "Gut. Wohin schicke ich die Fotos?", "Fine. Where do I send the photos?"),
    say("A2", "Sie bekommen gleich ein SMS mit einem Link. Ihre Schadennummer steht auch darin.", "You'll get a text message with a link in a moment. Your claim number is in it too."),
  ],
  [
    { id: "wegwerfen", heard: 7, right: 8, wrong: [14, 4, ["unusual-payment", 5]], lesson: "yes-no", listen: { word: "wegwerfen", means: "throw away" } },
    { id: "reparieren", heard: 9, right: 10, wrong: [14, 6, 4], lesson: "yes-no", listen: { word: "reparieren", means: "repair" } },
    { id: "wer-bezahlt", heard: 11, right: 12, wrong: [14, 8, 4], lesson: "question-word", listen: { word: "wer", means: "who" } },
    { id: "wohin-fotos", heard: 13, right: 14, wrong: [10, 4, 2], lesson: "question-word", listen: { word: "Wohin", means: "where to" } },
  ],
);
