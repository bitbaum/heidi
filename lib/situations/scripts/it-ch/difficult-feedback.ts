import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "difficult-feedback",
  [
    say("B1", "Elena, hai dieci minuti? Vorrei parlarti dei rapporti del venerdì, a quattr'occhi.", "Elena, have you got ten minutes? I'd like to talk to you about the Friday reports, just the two of us."),
    hear("A2", "Sì, certo. È successo qualcosa?", "Yes, of course. Has something happened?"),
    say("B2", "Nell'ultimo mese il rapporto è arrivato tre volte dopo le sei di sera, e io lo devo aspettare per chiudere i conti.", "In the last month the report has come in after six in the evening three times, and I have to wait for it to close the accounts."),
    hear("B2", "Dai, tre volte! Che problema c'è?", "Come on, three times! What's the problem?"),
    say("B2", "Per te è poco, lo so. Io però quelle sere esco alle otto, e due volte mio figlio dormiva già.", "I know it's not much to you. But on those evenings I leave at eight, and twice my son was already asleep."),
    hear("B1", "Questo non lo sapevo. Perché non me l'hai detto prima?", "I didn't know that. Why didn't you tell me before?"),
    say("B2", "Speravo che la cosa si risolvesse da sé, e ho sbagliato. Per questo te lo dico adesso.", "I was hoping it would sort itself out, and that was a mistake. That's why I'm telling you now."),
    hear("B1", "Guarda, da gennaio faccio anche il lavoro di Dario. Non so più da che parte cominciare.", "Look, since January I've been doing Dario's work too. I don't know where to start any more."),
    say("B1", "Mi dispiace, è troppo per una persona sola. Che cosa ti prende più tempo nel rapporto?", "I'm sorry, that's too much for one person. What takes you the longest in the report?"),
    hear("B1", "Le ore dei collaboratori esterni: ognuno me le manda in un formato diverso. Tu come faresti?", "The freelancers' hours: everyone sends them to me in a different format. What would you do?"),
    say("B2", "Preparo io una tabella uguale per tutti, così le ore arrivano già in ordine. E tu mi mandi il rapporto entro le tre.", "I'll make one table for everybody, so the hours arrive in the right order. And you send me the report by three."),
    hear("B1", "Alle tre non ce la faccio. Possiamo dire alle quattro?", "I can't manage three. Can we say four?"),
    say("B1", "Sì, va bene. Se vedi che non ci riesci, però, scrivimi a mezzogiorno.", "Yes, that's fine. But if you see you won't manage, message me at noon."),
    hear("B1", "Promesso. E di Dario parlo con la capa: così non può andare avanti. Mi accompagni?", "I promise. And I'll talk to the boss about Dario: it can't go on like this. Will you come with me?"),
    say("B1", "Certo, vengo anch'io. E tra due settimane ne riparliamo davanti a un caffè.", "Of course, I'll come too. And in two weeks we'll talk about it again over a coffee."),
  ],
  [
    { id: "whats-the-problem", heard: 3, right: 4, wrong: [["status-update", 7], 12, ["dinner-guests", 6]], lesson: "question-word", listen: { word: "Che problema c'è", means: "what's the problem" } },
    { id: "why-not-before", heard: 5, right: 6, wrong: [10, ["dinner-guests", 4], ["status-update", 9]], lesson: "question-word", listen: { word: "Perché", means: "why" } },
    { id: "say-four", heard: 11, right: 12, wrong: [["status-update", 13], ["at-work", 10], ["disagree-meeting", 7]], lesson: "yes-no", listen: { word: "alle quattro", means: "at four" } },
    { id: "come-with-me", heard: 13, right: 14, wrong: [["disagree-meeting", 7], ["at-work", 10], 6], lesson: "yes-no", listen: { word: "Mi accompagni", means: "will you come with me" } },
  ],
);
