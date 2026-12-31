import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-arrival",
  [
    say("A1", "Buongiorno. Come si chiama, per favore?", "Good morning. What's your name, please?"),
    hear("A2", "Come dice? Parli più forte, da questo orecchio non sento.", "What was that? Speak up, I can't hear on this side."),
    say("A2", "Il Suo nome, per favore! E la data di nascita!", "Your name, please! And your date of birth!"),
    hear("A2", "Ah, il nome! Aldo Fontana. Sono nato il tre maggio del Quarantaquattro.", "Ah, my name! Aldo Fontana. I was born on the third of May, forty-four."),
    say("A2", "Ripeto: Aldo Fontana, tre maggio 1944. Che disturbi ha?", "Let me repeat: Aldo Fontana, the third of May 1944. What's the trouble?"),
    hear("A2", "Ho la febbre, 38 e mezzo, e tanto freddo.", "I have a temperature, 38 and a half, and I feel very cold."),
    say("A1", "Da quanti giorni?", "For how many days?"),
    hear("A2", "Da domenica. No, da sabato: c'era la partita.", "Since Sunday. No, since Saturday: the match was on."),
    say("B1", "Quindi da sabato. Prende dei medicamenti? Lo chiedo perché la dottoressa deve sapere che cosa può aggiungere.", "So since Saturday. Are you taking any medication? I ask because the doctor needs to know what she can add."),
    hear("A2", "Una pastiglia bianca la mattina e una rosa la sera. Il nome non lo so.", "One white pill in the morning and one pink one in the evening. I don't know what they're called."),
    say("A2", "Non importa, lo troviamo insieme. C'è qualcuno a casa che può leggere le scatole?", "Never mind, we'll find out together. Is there anybody at home who can read the boxes?"),
    hear("A2", "Mia moglie! Ecco, la sto chiamando. Le dica Lei che cosa deve leggere.", "My wife! There, I'm calling her. You tell her what to read."),
    say("B1", "Buongiorno, signora! Mi legge i due nomi, piano, lettera per lettera? E sa se Suo marito ha qualche allergia?", "Good morning! Could you read me the two names, slowly, letter by letter? And do you know if your husband has any allergies?"),
    hear("A2", "Solo alle api, questo lo so anch'io! Devo aspettare molto?", "Only to bees, even I know that! Do I have to wait long?"),
    say("A2", "Una ventina di minuti. Si sieda vicino alla porta: La vengo a prendere io, così non deve ascoltare se La chiamano.", "About twenty minutes. Sit near the door: I'll come and get you, so you don't have to listen for your name."),
  ],
  [
    { id: "speak-up", heard: 1, right: 2, wrong: [8, 10, 14], lesson: "request", listen: { word: "più forte", means: "louder" } },
    { id: "which-pills", heard: 9, right: 10, wrong: [14, ["patient-pain", 1], ["patient-pain", 7]], lesson: "word", listen: { word: "pastiglia", means: "pill" } },
    { id: "long-wait", heard: 13, right: 14, wrong: [4, 10, 12], lesson: "yes-no", listen: { word: "aspettare", means: "to wait" } },
  ],
);
