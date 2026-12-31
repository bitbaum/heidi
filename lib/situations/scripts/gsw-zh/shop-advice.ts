import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-advice",
  [
    hear("A2", "Grüezi, ich nimm dä Staubsuuger da, de tüürscht. Dä isch sicher de bescht.", "Guten Tag, ich nehme diesen Staubsauger da, den teuersten. Der ist sicher der beste."),
    say("A2", "Gärn. Dörf ich zerscht frage, wie gross Ihri Wohnig isch?", "Gern. Darf ich zuerst fragen, wie gross Ihre Wohnung ist?"),
    hear("A2", "Zwei Zimmer. Und ich ha e Chatz, die verliert vill Haar.", "Zwei Zimmer. Und ich habe eine Katze, die verliert viele Haare."),
    say("A2", "Händ Sie Teppich oder eher Holzböde?", "Haben Sie Teppiche oder eher Holzböden?"),
    hear("A2", "Fascht nur Holz, und en chliine Teppich vor em Bett.", "Fast nur Holz, und einen kleinen Teppich vor dem Bett."),
    say("B1", "Dänn zeig ich Ihne no en andere. Dä choschtet hundertvierzg statt vierhundertzwänzg.", "Dann zeige ich Ihnen noch einen anderen. Der kostet hundertvierzig statt vierhundertzwanzig."),
    hear("A2", "Und was cha dä für vierhundertzwänzg meh?", "Und was kann der für vierhundertzwanzig mehr?"),
    say("B1", "Er hät meh Chraft für dicki Teppich. Uf Holz merked Sie de Underschied fascht nöd.", "Er hat mehr Kraft für dicke Teppiche. Auf Holz merken Sie den Unterschied fast nicht."),
    hear("B1", "Und d Chatzehaar? Bringt de günschtig die au ewäg?", "Und die Katzenhaare? Bringt der günstige die auch weg?"),
    say("B1", "Mit dere Bürschte scho. Probiered Sie s grad da uf em Teppich.", "Mit dieser Bürste schon. Probieren Sie es gleich hier auf dem Teppich."),
    hear("A2", "Oh, dä isch ja au vill liechter! Isch er lut?", "Oh, der ist ja auch viel leichter! Ist er laut?"),
    say("B1", "Ächli lüter als de ander, das stimmt. D Chatz gaht dänn villicht under s Bett.", "Etwas lauter als der andere, das stimmt. Die Katze geht dann vielleicht unters Bett."),
    hear("A2", "Das macht si sowieso! Wele würded Sie neh?", "Das macht sie ohnehin! Welchen würden Sie nehmen?"),
    say("B1", "Für zwei Zimmer de günschtig. S gsparte Gäld langet no lang für Chatzefuetter.", "Für zwei Zimmer den günstigen. Das gesparte Geld reicht noch lange für Katzenfutter."),
    hear("A2", "Guet, dänn dä. Merci, dass Sie so ehrlich sind!", "Gut, dann den. Danke, dass Sie so ehrlich sind!"),
  ],
  [
    { id: "what-more", heard: 6, right: 7, wrong: [1, 9, 3], lesson: "question-word", listen: { word: "meh", means: "mehr" } },
    { id: "loud", heard: 10, right: 11, wrong: [3, 13, 5], lesson: "yes-no", listen: { word: "lut", means: "laut" } },
    { id: "which-one", heard: 12, right: 13, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "Wele", means: "welchen" } },
  ],
);
