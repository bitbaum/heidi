import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "parents-talk",
  [
    say("B1", "Grazie di essere qui tutti e due. Comincio da quello che Elia sa fare bene: in matematica è veloce, e aiuta chi non ha capito.", "Thank you both for coming. I'll start with what Elia is good at: he's quick at maths, and he helps those who haven't understood."),
    hear("A2", "Che bello! A casa conta tutto, anche le scale.", "How nice! At home he counts everything, even the stairs."),
    say("B1", "A leggere invece fa ancora fatica. Per una pagina gli servono dieci minuti, agli altri quattro.", "Reading, though, is still hard for him. He needs ten minutes for a page, the others four."),
    hear("B1", "Dieci minuti? A me non ha mai detto niente!", "Ten minutes? He's never said anything to me!"),
    say("B2", "Si vergogna quando deve leggere davanti alla classe. Per questo adesso legge ad alta voce solo con me, a quattr'occhi.", "He's embarrassed when he has to read in front of the class. That's why he now reads aloud only with me, one to one."),
    hear("B1", "Io lo sospettavo. La sera, davanti al libro, è sempre troppo stanco.", "I had a feeling. In the evening, with a book in front of him, he's always too tired."),
    say("B1", "E quando leggete insieme, come va?", "And when you read together, how does it go?"),
    hear("B1", "Legge lui e io correggo. Dopo cinque minuti litighiamo.", "He reads and I correct him. After five minutes we're arguing."),
    say("B1", "Provate a dividere: una frase la legge uno di voi, una lui. Dieci minuti, non di più, e il libro lo sceglie Elia.", "Try sharing it: one of you reads one sentence, he reads the next. Ten minutes, no more, and Elia chooses the book."),
    hear("B1", "A casa parliamo albanese. Dipende da quello?", "At home we speak Albanian. Is it because of that?"),
    say("B2", "Non credo, continuate pure. Quando ascolta una storia, capisce ogni parola. È decifrare le lettere che gli costa fatica.", "I don't think so, do carry on. When he listens to a story, he understands every word. It's working out the letters that he finds hard."),
    hear("A2", "E a scuola, che cosa fate?", "And at school, what will you do?"),
    say("B1", "Due volte alla settimana legge con la docente di sostegno, in un gruppo di tre bambini.", "Twice a week he reads with the support teacher, in a group of three children."),
    hear("B1", "E come facciamo a sapere se serve?", "And how will we know if it helps?"),
    say("B1", "Tra sei settimane legge la stessa pagina e guardiamo insieme. Fino ad allora: dieci minuti a casa ogni sera, due volte alla settimana qui. D'accordo?", "In six weeks he reads the same page and we look at it together. Until then: ten minutes at home every evening, twice a week here. Agreed?"),
  ],
  [
    { id: "home-language", heard: 9, right: 10, wrong: [2, 8, 14], lesson: "yes-no", listen: { word: "Dipende da quello", means: "is it because of that" } },
    { id: "at-school", heard: 11, right: 12, wrong: [6, 8, 10], lesson: "question-word", listen: { word: "a scuola", means: "at school" } },
    { id: "does-it-help", heard: 13, right: 14, wrong: [2, 4, 10], lesson: "question-word", listen: { word: "serve", means: "helps, is of use" } },
  ],
);
