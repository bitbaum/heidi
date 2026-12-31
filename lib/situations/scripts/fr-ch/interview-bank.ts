import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-bank",
  [
    hear("B1", "Pourquoi notre banque, et pas celle d'en face ?", "Why our bank, and not the one across the street?"),
    say("B2", "Parce que chez vous, la même personne suit ses clients pendant des années. J'aime mieux ça que de vendre le produit du mois.", "Because here the same person looks after their clients for years. I like that better than selling the product of the month."),
    hear("B1", "Aujourd'hui, vous êtes au guichet. Qu'est-ce qui vous attire dans le conseil ?", "At the moment you work at the counter. What attracts you to advising clients?"),
    say("B1", "Au guichet, j'ai trois minutes par personne. J'aimerais avoir le temps de comprendre un projet, par exemple l'achat d'une maison.", "At the counter I have three minutes per person. I'd like to have time to understand a plan, buying a house for example."),
    hear("B2", "Une cliente de septante ans veut tout mettre en actions, parce que son neveu a gagné beaucoup. Que faites-vous ?", "A client of seventy wants to put everything into shares because her nephew made a lot of money. What do you do?"),
    say("B2", "Je lui demande de quoi elle vivra si la moitié disparaît. Si elle n'a pas de réponse, je le lui déconseille, et je l'écris dans le dossier.", "I ask her what she'll live on if half of it disappears. If she has no answer, I advise her against it and put that in the file."),
    hear("B2", "Et si elle insiste quand même ?", "And if she still insists?"),
    say("B2", "Alors je lui propose de commencer avec une petite partie, et on en reparle à trois, avec ma responsable.", "Then I suggest starting with a small part, and the three of us talk about it again with my manager."),
    hear("B1", "Racontez-moi une erreur que vous avez faite.", "Tell me about a mistake you made."),
    say("B1", "Une fois, j'ai versé quatre mille francs sur le mauvais compte. J'ai vu l'erreur le soir, en contrôlant ma journée.", "Once I paid four thousand francs into the wrong account. I saw the mistake in the evening, when I was checking my day's work."),
    hear("B1", "Qui l'a su en premier ?", "Who was the first to know?"),
    say("B1", "Mon chef, cinq minutes après, puis le client. Depuis, je relis chaque numéro à haute voix.", "My boss, five minutes later, and then the client. Since then I read every number out loud."),
    hear("B1", "Il vous manque encore le certificat pour le conseil. Vous le feriez en cours d'emploi ?", "You still need the certificate for advising clients. Would you do it while working?"),
    say("B1", "Oui, volontiers. Est-ce que la banque me donnerait du temps pour les examens ?", "Yes, gladly. Would the bank give me time off for the exams?"),
    hear("B1", "Cinq jours par année, et elle paie le cours. On vous rappelle d'ici vendredi.", "Five days a year, and it pays for the course. We'll call you back by Friday."),
  ],
  [
    { id: "notre-banque", heard: 0, right: 1, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "Pourquoi", means: "why" } },
    { id: "tout-en-actions", heard: 4, right: 5, wrong: [1, 9, 13], lesson: "question-word", listen: { word: "actions", means: "shares" } },
    { id: "qui-l-a-su", heard: 10, right: 11, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "Qui", means: "who" } },
    { id: "en-cours-d-emploi", heard: 12, right: 13, wrong: [3, 9, 11], lesson: "yes-no", listen: { word: "en cours d'emploi", means: "while working" } },
  ],
);
