import type { SituationPack } from "../pack.ts";
import { DE_CH_TAG, hear, say } from "./de-ch-lines.ts";
import { DE_CH_RELOCATION_SCENES } from "./de-ch-relocation.ts";
import { RELOCATION_DOMAIN_WORDS } from "./relocation-titles.ts";

/**
 * A flat, in Swiss Standard German (fide field «Wohnen»): the viewing, then
 * the letter to the property management when something breaks, and its
 * answer. «dreieinhalb Zimmer», «Waschküche», «Einstellhalle»,
 * «Betreibungsregisterauszug», «Abwart» and «an der Bahnhofstrasse» are how
 * Switzerland says it.
 */
export const DE_CH_HOUSING: SituationPack = {
  // The id every course shares for this sector, so an organisation's check finds it.
  id: "relocation",
  words: RELOCATION_DOMAIN_WORDS,
  variety: DE_CH_TAG,
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * The viewing: rooms, rent and service charges, from when, the laundry
       * room, parking, pets, the application form and the debt-collection
       * extract, which comes from the debt enforcement office where one lives.
       * Rent and prices are this flat's.
       */
      id: "flat-viewing",
      reasons: ["moving", "family"],
      phrases: [
        hear("Guten Tag. Sie kommen wegen der Wohnung?", "Hello. Are you here about the flat?", "A2"),
        say("Ja, genau. Wir haben um 17.30 Uhr einen Termin.", "Yes, exactly. We have an appointment at 17.30.", "A2"),
        hear("Kommen Sie herein. Das ist die Küche, alles ist neu.", "Come in. This is the kitchen, everything is new.", "A2"),
        hear("Die Wohnung hat dreieinhalb Zimmer.", "The flat has three and a half rooms.", "A2"),
        say("Wie hoch ist die Miete?", "How high is the rent?", "A2"),
        hear("Die Miete beträgt Fr. 1850.– plus Fr. 180.– Nebenkosten.", "The rent is 1850 francs plus 180 francs service charges.", "A2"),
        say("Ab wann ist die Wohnung frei?", "From when is the flat available?", "A2"),
        hear("Ab dem 1. Februar.", "From 1 February.", "A2"),
        say("Hat es eine Waschküche?", "Is there a laundry room?", "A2"),
        hear("Ja, im Keller. Dort ist auch Ihr Kellerabteil.", "Yes, in the basement. Your storage compartment is there too.", "A2"),
        say("Gibt es einen Parkplatz?", "Is there a parking space?", "A2"),
        hear("In der Einstellhalle, für Fr. 120.– im Monat.", "In the underground garage, for 120 francs a month.", "A2"),
        say("Sind Haustiere erlaubt?", "Are pets allowed?", "A2"),
        hear("Eine Katze ist kein Problem, ein Hund nur nach Absprache.", "A cat is no problem, a dog only by arrangement.", "B1"),
        hear("Wenn Sie Interesse haben, füllen Sie bitte das Anmeldeformular aus und schicken es an die Verwaltung.", "If you are interested, please fill in the application form and send it to the property management.", "B1"),
        hear("Wir brauchen auch einen Betreibungsregisterauszug.", "We also need an extract from the debt collection register.", "B1"),
        say("Wo bekomme ich diesen Auszug?", "Where do I get this extract?", "A2"),
        hear("Beim Betreibungsamt dort, wo Sie jetzt wohnen.", "At the debt enforcement office where you live now.", "B1"),
      ],
    },
    {
      /**
       * Writing to the property management: a written task of the fide test's
       * kind (a formal letter to guiding points). The learner's letter opens
       * «Sehr geehrte Damen und Herren» and closes «Freundliche Grüsse», the
       * date written out (Schreibweisungen Rz. 534–536); then the reply.
       * Here «say» is what the learner writes and «hear» what they read.
       */
      id: "landlord-letter",
      reasons: ["moving", "everyday"],
      beats: [9],
      phrases: [
        say("Betreff: Heizung im Schlafzimmer defekt", "Subject: Heating in the bedroom broken", "A2"),
        say("Sehr geehrte Damen und Herren", "Dear Sir or Madam", "A2"),
        say("Ich wohne an der Bahnhofstrasse 12 im dritten Stock.", "I live at Bahnhofstrasse 12 on the third floor.", "A2"),
        say("Seit dem 3. Dezember 2026 funktioniert die Heizung im Schlafzimmer nicht mehr.", "Since 3 December 2026 the heating in the bedroom has not been working.", "B1"),
        say("Am Morgen ist es im Zimmer nur 15 Grad warm.", "In the morning it is only 15 degrees in the room.", "A2"),
        say("Bitte schicken Sie so bald wie möglich einen Handwerker.", "Please send a tradesperson as soon as possible.", "B1"),
        say("Ich bin am Morgen bis 8 Uhr und am Abend ab 17 Uhr zu Hause.", "I am at home in the morning until 8 and in the evening from 5.", "B1"),
        say("Sie erreichen mich unter der Nummer 079 123 45 67.", "You can reach me on 079 123 45 67.", "A2"),
        say("Freundliche Grüsse", "Kind regards", "A2"),
        hear("Sehr geehrte Frau Haddad", "Dear Ms Haddad", "A2"),
        hear("Vielen Dank für Ihre Meldung.", "Thank you for letting us know.", "B1"),
        hear("Der Heizungsmonteur kommt am Donnerstag zwischen 8 und 12 Uhr.", "The heating engineer is coming on Thursday between 8 and 12.", "B1"),
        hear("Falls Sie nicht zu Hause sind, öffnet ihm der Abwart die Wohnung.", "If you are not at home, the caretaker will open the flat for him.", "B1"),
        hear("Bitte teilen Sie uns mit, ob das für Sie in Ordnung ist.", "Please let us know whether that is all right for you.", "B1"),
        say("Ja, das ist in Ordnung. Ich lasse den Schlüssel beim Abwart.", "Yes, that's fine. I'll leave the key with the caretaker.", "B1"),
      ],
    },
    ...DE_CH_RELOCATION_SCENES,
  ],
};
