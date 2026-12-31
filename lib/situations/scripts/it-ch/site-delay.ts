import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-delay",
  [
    say("B1", "Buongiorno, chiamo dal cantiere di Losone. Sono le dieci, e le finestre non sono ancora arrivate.", "Good morning, I'm calling from the site in Losone. It's ten o'clock, and the windows still haven't arrived."),
    hear("B1", "Ma dovevano essere lì alle otto! Che cosa dice la ditta?", "But they were supposed to be there at eight! What does the company say?"),
    say("B1", "Il furgone si è rotto. Promettono domani alle otto, ma una conferma scritta non ce l'ho ancora.", "Their van has broken down. They promise tomorrow at eight, but I don't have that in writing yet."),
    hear("B1", "Domani è giovedì, e venerdì arrivano i pittori! Lo sa, vero?", "Tomorrow is Thursday, and the painters are coming on Friday! You know that, don't you?"),
    say("B1", "Sì, per questo chiamo subito. E c'è un altro problema: nel pomeriggio piove, e senza finestre l'acqua entra al primo piano.", "Yes, that's why I'm calling straight away. And there's another problem: it's going to rain this afternoon, and without windows the water will get in on the first floor."),
    hear("B1", "Proprio dove abbiamo appena fatto il pavimento. Lei che cosa propone?", "Right where we've just laid the floor. What do you suggest?"),
    say("B1", "Prima chiudiamo tutto con i teli, ci vuole un'ora. Poi facciamo le pareti della cantina, che erano previste per lunedì.", "First we close everything off with sheeting, that takes an hour. Then we do the cellar walls, which were planned for Monday."),
    hear("A2", "E il materiale per la cantina c'è?", "And is the material for the cellar there?"),
    say("A2", "I pannelli sì. Mancano le viti, ma Luan le sta comprando in paese.", "The panels are. The screws are missing, but Luan is buying some in the village."),
    hear("B1", "Bene. E per montare le finestre quanto tempo vi serve?", "Good. And how long do you need to fit the windows?"),
    say("B1", "In quattro, una giornata intera. Se domani arrivano alle otto, la sera abbiamo finito. Se arrivano a mezzogiorno, no.", "With four of us, a whole day. If they come at eight tomorrow, we'll be done by evening. If they come at noon, we won't."),
    hear("B1", "Allora venerdì i pittori cominciano al pianterreno. Chi glielo dice, Lei o io?", "Then the painters will start on the ground floor on Friday. Who tells them, you or me?"),
    say("B1", "Meglio Lei, li conosce bene. Io Le mando entro mezzogiorno la lista delle stanze pronte.", "Better you, you know them well. I'll send you the list of the finished rooms by noon."),
    hear("A2", "D'accordo. E mi richiami alle tre, così so se i teli tengono.", "All right. And call me back at three, so I know whether the sheeting is holding."),
  ],
  [
    { id: "company-says", heard: 1, right: 2, wrong: [6, 8, 12], lesson: "question-word", listen: { word: "ditta", means: "company" } },
    { id: "your-proposal", heard: 5, right: 6, wrong: [0, 2, 10], lesson: "question-word", listen: { word: "propone", means: "do you suggest" } },
    { id: "material-there", heard: 7, right: 8, wrong: [4, 10, 12], lesson: "yes-no", listen: { word: "materiale", means: "material" } },
    { id: "time-for-windows", heard: 9, right: 10, wrong: [4, 8, 12], lesson: "question-word", listen: { word: "quanto tempo", means: "how long" } },
  ],
);
