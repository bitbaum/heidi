import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-refusal",
  [
    hear("B1", "Le délai était hier, je sais. Mais vous pouvez bien mettre la date d'hier, non ?", "The deadline was yesterday, I know. But surely you can put yesterday's date, can't you?"),
    say("B1", "Non, ça, je ne peux pas le faire. Le délai est passé, et je n'ai pas le droit de le changer.", "No, I can't do that. The deadline has passed, and I'm not allowed to change it."),
    hear("B1", "Au téléphone, on m'a dit que deux jours de plus, ce n'était pas grave ! Vous ne me croyez pas ?", "On the phone they told me two more days didn't matter! Don't you believe me?"),
    say("B1", "Si, je vous crois. Vous savez encore quel jour vous avez appelé, et à qui vous avez parlé ?", "Yes, I do believe you. Do you remember what day you called, and who you spoke to?"),
    hear("B1", "Mardi passé. Le nom, je ne l'ai pas noté. Vous êtes tous pareils, ici !", "Last Tuesday. I didn't write down the name. You're all the same here!"),
    say("B1", "Je vois que ça vous met en colère. Regardons ce que vous pouvez encore faire.", "I can see that this makes you angry. Let's look at what you can still do."),
    hear("B1", "Et pourquoi pas une petite exception ? Un seul jour !", "And why not make a small exception? Just one day!"),
    say("B2", "Parce que la même date vaut pour tout le monde. Si je la change pour vous, ce n'est pas juste pour les autres.", "Because the same date applies to everybody. If I change it for you, it isn't fair to the others."),
    hear("B1", "Alors je fais quoi, moi ?", "So what am I supposed to do?"),
    say("B1", "Vous écrivez une lettre, aujourd'hui encore : pourquoi vous avez du retard, et ce qu'on vous a dit au téléphone.", "You write a letter, today: why you're late, and what you were told on the phone."),
    hear("B1", "Et ça sert à quelque chose, une lettre ?", "And is a letter any use?"),
    say("B1", "Je ne peux rien vous promettre. Mais la commission lit chaque lettre, et c'est elle qui décide.", "I can't promise you anything. But the committee reads every letter, and it's the one that decides."),
    hear("B1", "Écrire, ce n'est pas mon fort. J'étais à l'hôpital, voilà tout. Ça suffit, comme raison ?", "Writing isn't my strong point. I was in hospital, that's all. Is that enough of a reason?"),
    say("B1", "Écrivez exactement ça, en trois phrases, et joignez le papier de l'hôpital. Vous pouvez vous asseoir à cette table.", "Write exactly that, in three sentences, and enclose the paper from the hospital. You can sit at this table."),
    hear("A2", "Bon… Vous me prêtez un stylo ?", "All right… Can you lend me a pen?"),
  ],
  [
    { id: "la-date-d-hier", heard: 0, right: 1, wrong: [3, 13, ["counter-request", 3]], lesson: "yes-no", listen: { word: "hier", means: "yesterday" } },
    { id: "une-exception", heard: 6, right: 7, wrong: [3, 13, ["counter-request", 3]], lesson: "question-word", listen: { word: "exception", means: "exception" } },
    { id: "je-fais-quoi", heard: 8, right: 9, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "fais", means: "do" } },
    { id: "une-lettre-utile", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "sert", means: "is any use" } },
  ],
);
