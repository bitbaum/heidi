import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "noise-neighbour",
  [
    say("A2", "Good evening, I live downstairs. Sorry to ring your bell so late.", "Guten Abend, ich wohne unter Ihnen. Entschuldigen Sie, dass ich so spät klingle."),
    hear("A2", "Oh, hello! It's my birthday. Would you like to come in?", "Oh, guten Abend! Ich habe Geburtstag. Möchten Sie hereinkommen?"),
    say("A2", "Happy birthday! That's kind of you, but I have to get up at five.", "Alles Gute zum Geburtstag! Das ist lieb, aber ich muss um fünf aufstehen."),
    hear("A2", "At five? Oh no. Can you hear us down there?", "Um fünf? Oje. Hört man uns da unten?"),
    say("B1", "Every word of the songs, I'm afraid. My bedroom is right under your living room.", "Leider jedes Wort der Lieder. Mein Schlafzimmer liegt direkt unter Ihrem Wohnzimmer."),
    hear("B1", "How embarrassing. I did put up a note in the elevator. Didn't you see it?", "Wie peinlich. Ich hatte im Lift einen Zettel aufgehängt. Haben Sie ihn nicht gesehen?"),
    say("A2", "I did, but it said until ten. It's ten thirty now.", "Doch, aber darauf stand bis zehn Uhr. Jetzt ist es halb elf."),
    hear("B1", "Is it really? We lost all track of time. What would help you most?", "Wirklich? Wir haben völlig die Zeit vergessen. Was würde Ihnen am meisten helfen?"),
    say("A2", "If you turned the music down and closed the windows.", "Wenn Sie die Musik leiser stellen und die Fenster schliessen."),
    hear("A2", "The music, yes. But there are twenty of us, and it's boiling in here.", "Die Musik, ja. Aber wir sind zwanzig Leute, und hier drin ist es furchtbar heiss."),
    say("B1", "Then leave the one on the street side open. I sleep in the back.", "Dann lassen Sie das zur Strasse hin offen. Ich schlafe auf der Hofseite."),
    hear("A2", "Good idea. And we'll stop dancing at eleven. Is that all right?", "Gute Idee. Und um elf hören wir auf zu tanzen. Ist das in Ordnung?"),
    say("A2", "Yes, thank you. Next time, just text me and I'll sleep at my sister's.", "Ja, danke. Schreiben Sie mir nächstes Mal kurz, dann schlafe ich bei meiner Schwester."),
    hear("A2", "I will. Hang on, take a piece of cake with you!", "Das mache ich. Warten Sie, nehmen Sie ein Stück Kuchen mit!"),
    say("A1", "That's so nice, thanks. Enjoy your party!", "Das ist nett, danke. Feiern Sie noch schön!"),
  ],
  [
    { id: "come-in", heard: 1, right: 2, wrong: [4, 6, 10], lesson: "yes-no", listen: { word: "come in", means: "hereinkommen" } },
    { id: "hear-us", heard: 3, right: 4, wrong: [2, 10, 14], lesson: "yes-no", listen: { word: "hear", means: "hören" } },
    { id: "the-note", heard: 5, right: 6, wrong: [2, 4, 8], lesson: "yes-no", listen: { word: "note", means: "Zettel" } },
    { id: "help-most", heard: 7, right: 8, wrong: [2, 6, 14], lesson: "question-word", listen: { word: "help", means: "helfen" } },
  ],
);
