import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "parents-talk",
  [
    hear("B1", "Also, was hät d Sina aagstellt?", "Also, was hat Sina angestellt?"),
    say("B1", "Gar nüt! Si verzellt super Gschichte und hilft de andere. Das wett ich Ihne zerscht säge.", "Gar nichts! Sie erzählt super Geschichten und hilft den anderen. Das möchte ich Ihnen zuerst sagen."),
    hear("B1", "Das freut eus. Aber es git no öppis, oder?", "Das freut uns. Aber es gibt noch etwas, oder?"),
    say("B1", "Ja, s Rächne. Für zäh Ufgabe bruucht si e halb Stund, di andere zäh Minute.", "Ja, das Rechnen. Für zehn Aufgaben braucht sie eine halbe Stunde, die anderen zehn Minuten."),
    hear("B1", "Isch si öppe fuul?", "Ist sie etwa faul?"),
    say("B1", "Nei, im Gägeteil. Si zellt alles a de Finger ab und git nie uf. Das macht müed.", "Nein, im Gegenteil. Sie zählt alles an den Fingern ab und gibt nie auf. Das macht müde."),
    hear("B1", "Bi de Ufzgi git s ame Träne. Was sölled mir deheim mache?", "Bei den Hausaufgaben gibt es jeweils Tränen. Was sollen wir zu Hause machen?"),
    say("B1", "Nach zwänzg Minute ufhöre, au wänn s nöd fertig isch. Schriibed Sie mir eifach en Zädel.", "Nach zwanzig Minuten aufhören, auch wenn es nicht fertig ist. Schreiben Sie mir einfach einen Zettel."),
    hear("B1", "Und was macht d Schuel?", "Und was macht die Schule?"),
    say("B1", "Zweimal i de Wuche üebt si i ere chliine Gruppe mit de Frau Lang, eusere Heilpädagogin.", "Zweimal in der Woche übt sie in einer kleinen Gruppe mit Frau Lang, unserer Heilpädagogin."),
    hear("B1", "Mues si öppe d Klass widerhole?", "Muss sie etwa die Klasse wiederholen?"),
    say("B2", "Vo dem redt im Momänt niemer. Zerscht wänd mir gseh, was d Hilf bringt.", "Davon redet im Moment niemand. Zuerst wollen wir sehen, was die Hilfe bringt."),
    hear("B1", "Guet. Und wänn reded mir wider zäme?", "Gut. Und wann reden wir wieder miteinander?"),
    say("B1", "I sächs Wuche, am Mittwuch am füfi? Und s nöchscht Mal gärn mit de Sina zäme.", "In sechs Wochen, am Mittwoch um fünf? Und das nächste Mal gern zusammen mit Sina."),
    hear("A2", "Das passt. Deheim spiled mir ab jetzt meh Charte, das isch au Rächne!", "Das passt. Zu Hause spielen wir ab jetzt mehr Karten, das ist auch Rechnen!"),
  ],
  [
    { id: "lazy", heard: 4, right: 5, wrong: [7, 9, 13], lesson: "yes-no", listen: { word: "fuul", means: "faul" } },
    { id: "at-home", heard: 6, right: 7, wrong: [11, 3, 13], lesson: "question-word", listen: { word: "deheim", means: "zu Hause" } },
    { id: "the-school", heard: 8, right: 9, wrong: [3, 13, 7], lesson: "question-word", listen: { word: "Schuel", means: "Schule" } },
    { id: "talk-again", heard: 12, right: 13, wrong: [5, 3, 1], lesson: "question-word", listen: { word: "wänn", means: "wann" } },
  ],
);
