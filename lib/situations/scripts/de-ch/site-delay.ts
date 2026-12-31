import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-delay",
  [
    say("B1", "Herr Zgraggen, die Fenster sind nicht da. Sie waren für acht Uhr bestellt, und jetzt ist es zehn.", "Mr Zgraggen, the windows aren't here. They were ordered for eight, and now it's ten."),
    hear("B1", "Auch das noch! Haben Sie dort angerufen?", "That's all we need! Have you called them?"),
    say("B1", "Ja, zweimal. Der Lastwagen hatte eine Panne. Sie liefern morgen um sieben.", "Yes, twice. The lorry broke down. They'll deliver tomorrow at seven."),
    hear("B1", "Am Freitag kommen die Maler! Reicht das noch?", "The painters are coming on Friday! Is there still enough time?"),
    say("B1", "Knapp. Für die Fenster brauchen wir zwei Tage, also bis Donnerstagabend.", "Just about. We need two days for the windows, so until Thursday evening."),
    hear("B1", "Und was machen Ihre Leute heute?", "And what are your people doing today?"),
    say("B1", "Wir setzen im Erdgeschoss die Türrahmen ein. Das war erst für nächste Woche geplant.", "We're fitting the door frames on the ground floor. That was planned only for next week."),
    hear("B1", "Gut. Ab zwei Uhr regnet es. Sind die Öffnungen zu?", "Good. It'll rain from two o'clock. Are the openings covered?"),
    say("B1", "Noch nicht. Bis am Mittag haben wir überall Folie davor, dann bleibt es innen trocken.", "Not yet. By noon we'll have sheeting over all of them, so it'll stay dry inside."),
    hear("A2", "Haben Sie genug Folie?", "Do you have enough sheeting?"),
    say("A2", "Für den ersten Stock ja. Für den zweiten fehlen uns noch drei Rollen.", "For the first floor, yes. For the second we're still three rolls short."),
    hear("B1", "Die bringe ich um elf selbst. Und wer sagt es den Malern?", "I'll bring those myself at eleven. And who tells the painters?"),
    say("B1", "Können Sie das übernehmen? Ich sage Ihnen am Donnerstag um vier, ob der Freitag sicher ist.", "Can you do that? I'll tell you on Thursday at four whether Friday is certain."),
    hear("B1", "Einverstanden. Gut, dass Sie sofort angerufen haben.", "Agreed. Good that you called straight away."),
  ],
  [
    { id: "reicht-noch", heard: 3, right: 4, wrong: [6, 12, ["delivery-late", 7]], lesson: "yes-no", listen: { word: "Reicht", means: "is … enough" } },
    { id: "leute-heute", heard: 5, right: 6, wrong: [4, 10, 12], lesson: "question-word", listen: { word: "heute", means: "today" } },
    { id: "oeffnungen", heard: 7, right: 8, wrong: [6, 12, ["delivery-late", 7]], lesson: "yes-no", listen: { word: "zu", means: "closed" } },
    { id: "genug-folie", heard: 9, right: 10, wrong: [6, 12, ["delivery-late", 13]], lesson: "yes-no", listen: { word: "genug", means: "enough" } },
  ],
);
