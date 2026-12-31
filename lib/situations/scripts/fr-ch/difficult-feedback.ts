import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "difficult-feedback",
  [
    say("B1", "Tu as un quart d'heure ? J'aimerais te parler de quelque chose qui me pèse.", "Do you have a quarter of an hour? I'd like to talk to you about something that's weighing on me."),
    hear("B1", "Oh là, ça a l'air sérieux. Qu'est-ce qu'il y a ?", "Oh dear, that sounds serious. What is it?"),
    say("B2", "Ces trois dernières semaines, ton rapport est arrivé le vendredi soir au lieu du jeudi. Du coup, j'ai travaillé trois dimanches.", "For the last three weeks your report has come in on Friday evening instead of Thursday. So I've worked three Sundays."),
    hear("B1", "Trois dimanches ? Mais pourquoi tu ne me l'as pas dit plus tôt ?", "Three Sundays? But why didn't you tell me sooner?"),
    say("B2", "J'espérais que ça s'arrangerait. J'aurais mieux fait d'en parler la première fois.", "I was hoping it would sort itself out. I should have brought it up the first time."),
    hear("B2", "Franchement, je n'y arrive plus. Depuis que Nadia est partie, je fais son travail en plus du mien.", "To be honest, I can't keep up any more. Since Nadia left, I've been doing her work on top of mine."),
    say("B2", "Je ne savais pas que tu avais tout repris. Qu'est-ce qui te prend le plus de temps ?", "I didn't know you'd taken it all on. What takes up most of your time?"),
    hear("B1", "Les tableaux pour Berne. Personne ne m'a montré comment les faire.", "The tables for Bern. Nobody showed me how to do them."),
    say("B1", "Je les ai faits pendant un an. On regarde ça ensemble mercredi, une petite heure ?", "I did them for a year. Shall we go through them together on Wednesday, for an hour or so?"),
    hear("B1", "Volontiers. Mais ça ne règle pas tout, il y a trop de travail pour une personne.", "I'd like that. But it doesn't solve everything, there's too much work for one person."),
    say("B2", "Alors on va voir la cheffe à deux, avec une liste. Ce n'est pas à toi de porter ça tout seul.", "Then let's go and see the boss together, with a list. You shouldn't have to carry this alone."),
    hear("B1", "Merci. Et toi, qu'est-ce qu'il te faut exactement ?", "Thank you. And you, what exactly do you need?"),
    say("B1", "Le rapport le jeudi à midi. Et si ça coince, un petit message le mercredi.", "The report on Thursday at noon. And if there's a problem, a quick message on Wednesday."),
    hear("A2", "Jeudi midi, ça, je peux te le promettre.", "Thursday noon, that I can promise you."),
    say("B1", "Super. On en reparle dans deux semaines, pour voir si ça marche ?", "Great. Shall we talk about it again in two weeks, to see if it's working?"),
    hear("A2", "Oui, et c'est moi qui offre le café.", "Yes, and the coffee's on me."),
  ],
  [
    { id: "qu-est-ce-qu-il-y-a", heard: 1, right: 2, wrong: [8, 14, ["status-update", 13]], lesson: "question-word", listen: { word: "Qu'est-ce qu'il y a", means: "what's the matter" } },
    { id: "pas-dit-plus-tot", heard: 3, right: 4, wrong: [8, 12, 14], lesson: "question-word", listen: { word: "pourquoi", means: "why" } },
    { id: "il-te-faut", heard: 11, right: 12, wrong: [4, 8, ["status-update", 3]], lesson: "question-word", listen: { word: "il te faut", means: "you need" } },
  ],
);
