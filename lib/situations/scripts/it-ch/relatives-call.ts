import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "relatives-call",
  [
    hear("B1", "Sono la figlia della signora Galli. Mia madre ieri è scivolata, e io lo vengo a sapere da mia cugina!", "I'm Mrs Galli's daughter. My mother slipped yesterday, and I have to hear it from my cousin!"),
    say("B1", "Capisco lo spavento. Stamattina c'ero io con Sua madre, Le racconto com'è andata.", "I understand the shock. I was with your mother this morning, I'll tell you how it went."),
    hear("A2", "È a letto? Ha male?", "Is she in bed? Is she in pain?"),
    say("B1", "No, è in piedi. Ha fatto colazione con le altre, ha mangiato due fette di pane e si è lamentata del caffè.", "No, she's up. She had breakfast with the others, ate two slices of bread and complained about the coffee."),
    hear("B1", "Del caffè si lamenta sempre, allora è lei. Ma perché nessuno mi ha telefonato?", "She always complains about the coffee, so she's herself. But why did nobody phone me?"),
    say("B1", "Non lo so, e mi dispiace. Lo chiedo all'infermiera, così glielo spiega lei.", "I don't know, and I'm sorry. I'll ask the nurse, so that she can explain it to you."),
    hear("B1", "E i medicamenti? Li avete cambiati? Secondo me è scivolata per quello!", "And her medication? Have you changed it? I think that's why she slipped!"),
    say("B1", "Di questo non posso parlare io, lo fa l'infermiera. Scrivo la Sua domanda parola per parola e gliela porto.", "I'm not the one who can talk about that, the nurse does. I'll write your question down word for word and take it to her."),
    hear("B2", "Lei però qualcosa lo sa. Mi dica almeno sì o no!", "But you do know something. At least tell me yes or no!"),
    say("B2", "Su una cosa così importante non voglio tirare a indovinare. La signora Cattaneo ha la cartella davanti, e da lei avrà una risposta sicura.", "I don't want to guess about something this important. Mrs Cattaneo has the file in front of her, and from her you'll get a reliable answer."),
    hear("B1", "E quando mi chiama? Dalle due in poi sono in riunione.", "And when will she call me? From two o'clock on I'm in a meeting."),
    say("A2", "Adesso è in visita con la dottoressa. Le va bene tra mezzogiorno e l'una?", "She's doing rounds with the doctor now. Would between twelve and one suit you?"),
    hear("A2", "Sì, sul Natel. E adesso posso parlare un momento con mia madre?", "Yes, on my mobile. And can I talk to my mother for a moment now?"),
    say("A2", "Certo, è in giardino. Le porto il telefono, resti in linea.", "Of course, she's in the garden. I'll take the phone to her, stay on the line."),
  ],
  [
    { id: "in-bed", heard: 2, right: 3, wrong: [11, ["child-pickup", 6], ["child-pickup", 12]], lesson: "yes-no", listen: { word: "a letto", means: "in bed" } },
    { id: "nobody-phoned", heard: 4, right: 5, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "perché nessuno", means: "why nobody" } },
    { id: "medication", heard: 6, right: 7, wrong: [3, 11, 13], lesson: "yes-no", listen: { word: "medicamenti", means: "medication" } },
    { id: "when-she-calls", heard: 10, right: 11, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "quando", means: "when" } },
  ],
);
