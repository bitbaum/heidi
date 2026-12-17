import type { SituationPack } from "../pack.ts";
import { DE_CH_TAG, hear, say } from "./de-ch-lines.ts";

/**
 * Health, in Swiss Standard German (fide field «Gesundheit», and the
 * insurance half of «Post/Bank/Versicherungen»): the call for an
 * appointment, the pharmacy, the health insurer's letter and the call about
 * it. «Versichertenkarte» (insurance card), «Franchise» (deductible) and
 * «Offerte» (quote) are the Swiss words.
 */
export const DE_CH_HEALTH: SituationPack = {
  id: "health",
  variety: DE_CH_TAG,
  provenance: { nativeReviewed: false },

  situations: [
    {
      /** Phoning the family doctor's practice: symptoms, since when, a time, what to bring. */
      id: "doctor-by-phone",
      reasons: ["everyday", "family", "moving"],
      phrases: [
        hear("Praxis Dr. Meier, Sandra Frei am Apparat. Guten Morgen.", "Dr Meier's practice, Sandra Frei speaking. Good morning.", "A2"),
        say("Guten Morgen. Ich hätte gern einen Termin.", "Good morning. I would like an appointment.", "A2"),
        hear("Sind Sie schon Patient bei uns?", "Are you already a patient with us?", "A2"),
        say("Ja, mein Name ist Daniel Costa.", "Yes, my name is Daniel Costa.", "A1"),
        hear("Was fehlt Ihnen denn?", "What seems to be the problem?", "A2"),
        say("Ich habe Halsschmerzen und Fieber.", "I have a sore throat and a fever.", "A1"),
        hear("Seit wann haben Sie Fieber?", "Since when have you had a fever?", "A2"),
        say("Seit gestern Abend.", "Since yesterday evening.", "A1"),
        hear("Wie hoch ist das Fieber?", "How high is the fever?", "A2"),
        say("Heute Morgen waren es 38,5 Grad.", "This morning it was 38.5 degrees.", "A2"),
        hear("Können Sie heute um 11.15 Uhr kommen?", "Can you come today at 11.15?", "A2"),
        say("Entschuldigung, um wie viel Uhr?", "Sorry, at what time?", "A1", { skill: "clarify" }),
        hear("Um Viertel nach elf.", "At a quarter past eleven.", "A2"),
        say("Ja, das geht.", "Yes, that works.", "A1"),
        hear("Bringen Sie bitte Ihre Versichertenkarte mit.", "Please bring your health insurance card.", "A2"),
        hear("Und wenn es schlimmer wird, rufen Sie sofort wieder an.", "And if it gets worse, call again straight away.", "A2"),
        say("Vielen Dank. Bis später.", "Thank you very much. See you later.", "A1"),
      ],
    },
    {
      /**
       * The pharmacy: a prescription, a medicine not in stock, a generic with
       * the same active ingredient, how to take it. The questions about
       * allergies and other medicines are what a pharmacist asks.
       */
      id: "pharmacy-counter",
      reasons: ["everyday", "family"],
      phrases: [
        say("Guten Tag. Ich habe ein Rezept vom Arzt.", "Hello. I have a prescription from the doctor.", "A1"),
        hear("Danke. Haben Sie Ihre Versichertenkarte dabei?", "Thank you. Do you have your insurance card with you?", "A2"),
        say("Ja, hier ist sie.", "Yes, here it is.", "A1"),
        hear("Dieses Medikament haben wir leider nicht an Lager.", "Unfortunately we don't have this medicine in stock.", "A2"),
        hear("Wir bestellen es, und morgen Nachmittag ist es in der Apotheke.", "We will order it, and tomorrow afternoon it will be at the pharmacy.", "A2"),
        say("Gibt es kein anderes Medikament?", "Isn't there another medicine?", "A2"),
        hear("Doch, es gibt ein Generikum mit dem gleichen Wirkstoff.", "Yes, there is a generic with the same active ingredient.", "B1"),
        hear("Es ist auch etwas günstiger.", "It's also a bit cheaper.", "A2"),
        say("Gut, dann nehme ich das.", "Good, then I'll take that.", "A1"),
        hear("Nehmen Sie dreimal täglich eine Tablette, nach dem Essen.", "Take one tablet three times a day, after meals.", "A2"),
        say("Kann ich die Tabletten mit Milch nehmen?", "Can I take the tablets with milk?", "A2"),
        hear("Besser mit Wasser.", "Better with water.", "A1"),
        hear("Haben Sie Allergien?", "Do you have any allergies?", "A2"),
        say("Nein, keine.", "No, none.", "A1"),
        hear("Und nehmen Sie noch andere Medikamente?", "And are you taking any other medicines?", "A2"),
        say("Nur manchmal etwas gegen Kopfschmerzen.", "Only sometimes something for headaches.", "A2"),
        hear("Das ist kein Problem. Gute Besserung!", "That's no problem. Get well soon!", "A1"),
      ],
    },
    {
      /**
       * The health insurer's yearly letter, then the call about it (B1). The
       * premium, the deductible and the name are this letter's. What the
       * adviser says of the deductible — paid yourself each year before the
       * insurer contributes, and a higher one lowers the premium — is how
       * Swiss basic insurance works; no change deadline is stated.
       */
      id: "insurer-letter",
      reasons: ["moving", "everyday", "family"],
      beats: [7],
      phrases: [
        hear("Ihre Prämie für das Jahr 2027", "Your premium for 2027", "B1"),
        hear("Sehr geehrter Herr Costa", "Dear Mr Costa", "A2"),
        hear("Ab dem 1. Januar 2027 beträgt Ihre monatliche Prämie Fr. 398.60.", "From 1 January 2027 your monthly premium is 398 francs 60.", "B1"),
        hear("Ihre Franchise bleibt bei Fr. 300.–.", "Your deductible stays at 300 francs.", "B1"),
        hear("Die neue Police liegt diesem Brief bei.", "The new policy is enclosed with this letter.", "B1"),
        hear("Bitte prüfen Sie Ihre Angaben.", "Please check your details.", "B1"),
        hear("Wenn Sie Fragen haben, rufen Sie uns an.", "If you have any questions, call us.", "A2"),
        hear("Krankenkasse, Kundendienst, guten Tag.", "Health insurer, customer service, hello.", "A2"),
        say("Guten Tag. Ich habe Ihren Brief zur Prämie bekommen.", "Hello. I have received your letter about the premium.", "B1"),
        say("Ich verstehe ein Wort nicht: Was ist die Franchise?", "There is one word I don't understand: what is the deductible?", "B1", { skill: "clarify" }),
        hear("Die Franchise ist der Betrag, den Sie jedes Jahr selbst bezahlen, bevor wir uns an den Kosten beteiligen.", "The deductible is the amount you pay yourself each year before we contribute to the costs.", "B1"),
        say("Und wenn ich eine höhere Franchise wähle?", "And if I choose a higher deductible?", "B1"),
        hear("Dann wird die Prämie günstiger, aber Sie bezahlen beim Arzt mehr selbst.", "Then the premium gets cheaper, but you pay more yourself at the doctor's.", "B1"),
        say("Können Sie mir eine Offerte schicken?", "Can you send me a quote?", "B1"),
        hear("Gern. Ich schicke Ihnen die Offerte per E-Mail.", "Certainly. I'll send you the quote by e-mail.", "A2"),
        say("Vielen Dank für Ihre Hilfe.", "Thank you very much for your help.", "A2"),
      ],
    },
  ],
};
