import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "child-pickup",
  [
    say("A2", "Buongiorno, chiamo dall'asilo. Nora ha la febbre, 38 e 4. Adesso è sul divano con il suo coniglio.", "Good morning, I'm calling from the nursery. Nora has a temperature, 38.4. She's on the sofa with her rabbit now."),
    hear("B1", "Oh no, sono in riunione fino alle due! Posso mandare il mio vicino?", "Oh no, I'm in a meeting until two! Can I send my neighbour?"),
    say("A2", "Sì, se Lei è d'accordo che la porti a casa. Come si chiama?", "Yes, if you agree to him taking her home. What's his name?"),
    hear("A2", "Adriano Pellegrini. Nora lo conosce bene, gioca con i suoi figli.", "Adriano Pellegrini. Nora knows him well, she plays with his children."),
    say("B1", "Io però non l'ho mai visto. Gli dica di portare un documento, per favore.", "But I've never seen him. Please tell him to bring some ID."),
    hear("B1", "Certo. Vi serve anche qualcosa di scritto da parte mia?", "Of course. Do you need something in writing from me too?"),
    say("A2", "Sì, un breve messaggio a questo numero: il nome del vicino e che può portare a casa Nora.", "Yes, a short message to this number: your neighbour's name and that he may take Nora home."),
    hear("A2", "Lo mando subito. Nora piange?", "I'll send it right away. Is Nora crying?"),
    say("A2", "No, è solo stanca, e beve volentieri. Se cambia qualcosa, La richiamo.", "No, she's just tired, and she's drinking well. If anything changes, I'll call you back."),
    hear("A2", "Buongiorno! Sono Adriano, sono qui per Nora.", "Good morning! I'm Adriano, I'm here for Nora."),
    say("A2", "Buongiorno, La aspettavamo. Mi fa vedere un documento, per favore?", "Good morning, we were expecting you. Could you show me some ID, please?"),
    hear("B1", "L'ho lasciato in macchina. Ma guardi come mi saluta Nora, non basta?", "I left it in the car. But look how Nora is waving to me, isn't that enough?"),
    say("B1", "La conosce, lo vedo. Però chiediamo il documento a tutti. Lo vada a prendere, intanto le metto la giacca.", "She knows you, I can see that. But we ask everybody for ID. Go and get it, and I'll put her jacket on in the meantime."),
    hear("A2", "Ha ragione, fate bene. Ecco la carta d'identità.", "You're right, it's good that you do. Here's my identity card."),
    say("A2", "Grazie, è tutto a posto. Ciao Nora, guarisci presto! Il coniglio è nello zaino.", "Thank you, everything's in order. Bye, Nora, get well soon! The rabbit is in the backpack."),
  ],
  [
    { id: "send-neighbour", heard: 1, right: 2, wrong: [["parents-talk", 8], ["patient-arrival", 10], ["patient-pain", 5]], lesson: "yes-no", listen: { word: "il mio vicino", means: "my neighbour" } },
    { id: "in-writing", heard: 5, right: 6, wrong: [8, ["parents-talk", 8], ["parents-talk", 12]], lesson: "yes-no", listen: { word: "di scritto", means: "in writing" } },
    { id: "is-she-crying", heard: 7, right: 8, wrong: [4, 6, 12], lesson: "yes-no", listen: { word: "piange", means: "is crying" } },
  ],
);
