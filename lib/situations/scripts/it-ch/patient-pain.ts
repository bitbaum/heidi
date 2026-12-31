import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-pain",
  [
    hear("A2", "Non è niente, davvero. Passerà.", "It's nothing, really. It'll pass."),
    say("A2", "Però tiene la mano sulla pancia. Dove Le fa male di preciso?", "But you're holding your stomach. Where exactly does it hurt?"),
    hear("A2", "Qui, a destra, in basso. Ma non voglio disturbare, avete già tanto da fare.", "Here, on the right, low down. But I don't want to bother anybody, you have so much to do already."),
    say("A2", "Non disturba, sono qui per questo. Da quando ha questo dolore?", "You're not bothering me, that's what I'm here for. How long have you had this pain?"),
    hear("A2", "Da stanotte, verso le due. Ho pensato: aspetto la mattina.", "Since last night, about two. I thought: I'll wait till morning."),
    say("B1", "Da zero a dieci, quanto è forte? Dieci è il dolore peggiore che riesce a immaginare.", "From zero to ten, how bad is it? Ten is the worst pain you can imagine."),
    hear("B1", "Adesso sei. Quando mi giro, otto.", "Six now. When I turn over, eight."),
    say("A2", "Otto è tanto, ha fatto bene a dirmelo. C'è una posizione in cui va meglio?", "Eight is a lot, it's good that you told me. Is there a position where it's better?"),
    hear("B1", "Con le gambe piegate, un po'. Se tossisco, invece, è terribile.", "With my legs bent, a little. But when I cough, it's terrible."),
    say("A2", "Ha anche la nausea? E stamattina ha mangiato qualcosa?", "Do you feel sick as well? And have you eaten anything this morning?"),
    hear("A2", "Solo un tè, e poi mi veniva da vomitare. Mi dà qualcosa contro il male?", "Only a cup of tea, and then I felt like throwing up. Can you give me something for the pain?"),
    say("B1", "Questo lo decide la dottoressa, la chiamo subito. Finché non arriva, per favore, non mangi e non beva niente.", "The doctor decides that, I'm calling her now. Until she comes, please don't eat or drink anything."),
    hear("B1", "Così mi fa paura. È una cosa grave?", "You're scaring me now. Is it something serious?"),
    say("B1", "Non lo so, e per questo voglio che La veda presto. Torno tra cinque minuti. Se il male aumenta, suoni qui.", "I don't know, and that's why I want her to see you soon. I'll be back in five minutes. If the pain gets worse, ring here."),
    hear("A2", "Io il campanello non lo uso mai. Ma stavolta suono, promesso.", "I never use the bell. But this time I'll ring, I promise."),
  ],
  [
    { id: "for-the-pain", heard: 10, right: 11, wrong: [["child-pickup", 4], ["patient-arrival", 4], ["relatives-call", 11]], lesson: "yes-no", listen: { word: "contro il male", means: "for the pain" } },
    { id: "is-it-serious", heard: 12, right: 13, wrong: [3, 9, ["patient-arrival", 12]], lesson: "yes-no", listen: { word: "grave", means: "serious" } },
    { id: "not-bother", heard: 2, right: 3, wrong: [["patient-arrival", 12], ["patient-arrival", 14], ["child-pickup", 12]], lesson: "comfort", listen: { word: "disturbare", means: "to bother" } },
  ],
);
