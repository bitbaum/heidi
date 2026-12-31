import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lead",
  [
    hear("B2", "Vous avez déjà dirigé une équipe. Qu'est-ce que vos gens diraient de vous ?", "You've already led a team. What would your people say about you?"),
    say("B2", "Que je demande beaucoup, mais que je suis sur le quai avec eux quand un camion a du retard.", "That I ask a lot, but that I'm out on the loading bay with them when a lorry is late."),
    hear("B2", "Ici, ce serait huit personnes. Deux d'entre elles ne se parlent plus.", "Here it would be eight people. Two of them no longer speak to each other."),
    say("B2", "Je les verrais d'abord séparément. Souvent, il y a derrière une vieille histoire de vacances ou d'horaires.", "I'd see them separately first. Often there's an old story about holidays or shifts behind it."),
    hear("B2", "Et si ça ne suffit pas ?", "And if that isn't enough?"),
    say("B2", "Alors on s'assied à trois et on fixe des règles. On n'est pas obligé de s'aimer pour se passer les informations.", "Then the three of us sit down and set some rules. You don't have to like each other to pass on information."),
    hear("B2", "Parlez-moi d'une décision que vous regrettez.", "Tell me about a decision you regret."),
    say("B2", "J'ai changé les horaires sans demander l'avis de personne. En un mois, deux collègues ont donné leur congé.", "I changed the shifts without asking anybody. Within a month, two colleagues handed in their notice."),
    hear("B1", "Et qu'est-ce que vous faites autrement aujourd'hui ?", "And what do you do differently today?"),
    say("B2", "Je présente toujours deux variantes et je laisse une semaine à l'équipe pour réagir.", "I always present two options and give the team a week to respond."),
    hear("B2", "Que feriez-vous pendant les trois premiers mois ?", "What would you do in the first three months?"),
    say("B2", "D'abord écouter, et travailler une journée à chaque poste. Ensuite, changer une chose, pas dix.", "First listen, and work a day in every position. Then change one thing, not ten."),
    hear("B2", "La direction attend vingt pour cent de commandes en plus d'ici la fin de l'année. Vous nous le promettez ?", "Management expects twenty per cent more orders by the end of the year. Can you promise us that?"),
    say("B2", "Non, pas sans connaître les chiffres. Ce que je peux promettre, c'est un plan honnête après un mois.", "No, not without knowing the figures. What I can promise is an honest plan after one month."),
    hear("B1", "C'est franc, ça me plaît. On aimerait vous présenter l'équipe jeudi.", "That's frank, I like it. We'd like to introduce you to the team on Thursday."),
    say("B1", "Avec plaisir. J'aimerais voir une matinée tout à fait normale, si possible.", "I'd be glad to. I'd like to see a perfectly normal morning, if possible."),
  ],
  [
    { id: "vos-gens", heard: 0, right: 1, wrong: [11, 15, 13], lesson: "question-word", listen: { word: "diraient de vous", means: "would say about you" } },
    { id: "decision-regrettee", heard: 6, right: 7, wrong: [3, 13, 11], lesson: "question-word", listen: { word: "regrettez", means: "regret" } },
    { id: "trois-premiers-mois", heard: 10, right: 11, wrong: [1, 7, ["salary-offer", 5]], lesson: "question-word", listen: { word: "feriez", means: "would do" } },
    { id: "promettre", heard: 12, right: 13, wrong: [1, 7, 9], lesson: "yes-no", listen: { word: "promettez", means: "promise" } },
  ],
);
