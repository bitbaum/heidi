import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "noise-neighbour",
  [
    hear("A2", "Sì? Chi è?", "Yes? Who is it?"),
    say("A2", "Buonasera, abito qui sotto, al secondo piano. Mi scusi per l'ora.", "Good evening, I live just below, on the second floor. Sorry to come at this hour."),
    hear("A2", "Ma si figuri, entri! Compio quarant'anni. Vuole una fetta di torta?", "Not at all, come in! I'm turning forty. Would you like a slice of cake?"),
    say("B1", "Tanti auguri! La torta domani, volentieri. Stasera volevo chiederle della musica: mi alzo alle cinque.", "Happy birthday! I'd love some cake tomorrow. Tonight I wanted to ask you about the music: I get up at five."),
    hear("B1", "Davvero si sente così tanto? Qui non mi sembra forte.", "Can you really hear it that much? It doesn't seem loud up here."),
    say("B1", "Purtroppo sì, soprattutto i bassi. In cucina mi tremano i bicchieri.", "I'm afraid so, especially the bass. The glasses are shaking in my kitchen."),
    hear("B1", "Che figura, mi dispiace! Ma gli ospiti sono appena arrivati. Li devo mandare via?", "How embarrassing, I'm sorry! But the guests have only just arrived. Do I have to send them away?"),
    say("B1", "No, ci mancherebbe! Basta abbassare la musica e chiudere la porta del balcone.", "No, of course not! It's enough to turn the music down and close the balcony door."),
    hear("B1", "Mia sorella vuole ballare ancora un po'. Fino a mezzanotte può andare?", "My sister wants to dance a little longer. Would until midnight be all right?"),
    say("B1", "Per me è tardi. Facciamo fino alle undici, e poi solo chiacchiere?", "That's late for me. Shall we say until eleven, and after that only talking?"),
    hear("B1", "Va bene, alle undici spengo. Le lascio il mio numero: se è ancora troppo forte, mi scriva.", "All right, I'll turn it off at eleven. I'll give you my number: if it's still too loud, message me."),
    say("B1", "Grazie, così non devo salire le scale in pigiama.", "Thank you, then I won't have to climb the stairs in my pyjamas."),
    hear("A2", "La prossima volta avviso prima, con un biglietto all'entrata.", "Next time I'll tell people beforehand, with a note in the entrance hall."),
    say("A2", "Ottima idea. Allora buona festa, e a domani per la torta!", "Great idea. Enjoy the party, then, and see you tomorrow for the cake!"),
  ],
  [
    { id: "really-hear-it", heard: 4, right: 5, wrong: [1, ["apartment-viewing", 8], ["networking", 0]], lesson: "yes-no", listen: { word: "si sente", means: "can be heard" } },
    { id: "send-them-away", heard: 6, right: 7, wrong: [["neighbours", 5], 3, ["neighbours", 0]], lesson: "yes-no", listen: { word: "mandare via", means: "send away" } },
    { id: "until-midnight", heard: 8, right: 9, wrong: [["networking", 6], 5, ["cancel-contract", 9]], lesson: "yes-no", listen: { word: "mezzanotte", means: "midnight" } },
  ],
);
