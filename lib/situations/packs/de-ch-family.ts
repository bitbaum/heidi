import type { SituationPack } from "../pack.ts";
import { DE_CH_TAG, hear, say } from "./de-ch-lines.ts";
import { DE_CH_SCHOOL_SCENES } from "./de-ch-school.ts";
import { SCHOOL_DOMAIN_WORDS } from "./school-titles.ts";

/**
 * Children, school and day care, in Swiss Standard German (fide field
 * «Kinder»): the talk with the teacher, and an appointment e-mail answered in
 * writing (the fide test's «answer an appointment e-mail» task).
 * «Schulreise», «innert» and «das E-Mail» are the Swiss words.
 */
export const DE_CH_FAMILY: SituationPack = {
  // The id every course shares for this sector, so an organisation's check finds it.
  id: "schools",
  words: SCHOOL_DOMAIN_WORDS,
  variety: DE_CH_TAG,
  provenance: { nativeReviewed: false },

  situations: [
    {
      /** The parent–teacher talk: settling in, German, reading at home, homework, the school trip, how to reach her. */
      id: "parent-teacher-talk",
      reasons: ["family"],
      phrases: [
        hear("Guten Abend, Frau Haddad. Ich bin Frau Weber, Leas Lehrerin.", "Good evening, Mrs Haddad. I'm Ms Weber, Lea's teacher.", "A2"),
        say("Guten Abend. Danke für die Einladung.", "Good evening. Thank you for the invitation.", "A2"),
        hear("Ihre Tochter Lea hat sich gut in der Klasse eingelebt.", "Your daughter Lea has settled in well in the class.", "B1"),
        hear("Sie hat schon viele Freundinnen.", "She already has lots of friends.", "A2"),
        say("Das freut mich. Und wie geht es mit Deutsch?", "I'm glad. And how is her German going?", "A2"),
        hear("Sie macht grosse Fortschritte, vor allem beim Sprechen.", "She is making great progress, especially in speaking.", "B1"),
        hear("Beim Lesen braucht sie noch etwas Unterstützung.", "With reading she still needs some support.", "B1"),
        say("Was können wir zu Hause machen?", "What can we do at home?", "A2"),
        hear("Lesen Sie jeden Abend zehn Minuten zusammen, gern auch in Ihrer Sprache.", "Read together for ten minutes every evening, in your own language too.", "B1"),
        hear("Im Rechnen ist sie sehr stark.", "She is very good at maths.", "A2"),
        say("Macht sie die Hausaufgaben regelmässig?", "Does she do her homework regularly?", "A2"),
        hear("Meistens ja. Manchmal vergisst sie das Heft.", "Mostly, yes. Sometimes she forgets her exercise book.", "A2"),
        hear("Im Juni gehen wir auf die Schulreise.", "In June we are going on the school trip.", "A2"),
        say("Was muss sie mitnehmen?", "What does she need to bring?", "A2"),
        hear("Einen Rucksack, etwas zu essen und gute Schuhe.", "A backpack, something to eat and good shoes.", "A2"),
        say("Wie kann ich Sie am besten erreichen?", "What is the best way to reach you?", "A2"),
        hear("Am besten per E-Mail. Ich antworte innert zwei Tagen.", "Best by e-mail. I reply within two days.", "B1"),
        say("Vielen Dank für das Gespräch.", "Thank you very much for the talk.", "A2"),
      ],
    },
    {
      /**
       * An e-mail from the day-care centre proposes an appointment; the
       * learner cannot come and proposes another, then the confirmation.
       * «Vielen Dank für Ihr E-Mail»: «das E-Mail» is the Swiss gender
       * (Schreibweisungen Rz. 362). 12 and 14 January 2027 are a Tuesday and
       * a Thursday.
       */
      id: "appointment-email",
      reasons: ["family", "everyday", "work"],
      beats: [7, 13],
      phrases: [
        hear("Betreff: Termin für ein Gespräch", "Subject: Appointment for a meeting", "A2"),
        hear("Sehr geehrter Herr Costa", "Dear Mr Costa", "A2"),
        hear("Gern möchten wir mit Ihnen über den Start Ihres Sohnes in der Kita sprechen.", "We would like to talk with you about your son's start at the day-care centre.", "B1"),
        hear("Wir schlagen Dienstag, 12. Januar 2027, um 16.30 Uhr vor.", "We suggest Tuesday, 12 January 2027, at 16.30.", "B1"),
        hear("Passt Ihnen dieser Termin?", "Does this appointment suit you?", "A2"),
        hear("Bitte geben Sie uns bis Freitag Bescheid.", "Please let us know by Friday.", "B1"),
        hear("Freundliche Grüsse, Petra Huber", "Kind regards, Petra Huber", "A2"),
        say("Sehr geehrte Frau Huber", "Dear Ms Huber", "A2"),
        say("Vielen Dank für Ihr E-Mail.", "Thank you very much for your e-mail.", "A2"),
        say("Leider kann ich am Dienstag nicht, weil ich bis 17 Uhr arbeite.", "Unfortunately I can't make Tuesday, because I work until 17.00.", "B1"),
        say("Wäre auch Donnerstag, 14. Januar, um 17.30 Uhr möglich?", "Would Thursday, 14 January, at 17.30 also be possible?", "B1"),
        say("Meine Frau kommt auch mit.", "My wife is coming too.", "A2"),
        say("Freundliche Grüsse, Daniel Costa", "Kind regards, Daniel Costa", "A2"),
        hear("Vielen Dank für Ihre Antwort.", "Thank you for your reply.", "A2"),
        hear("Donnerstag um 17.30 Uhr passt uns gut.", "Thursday at 17.30 suits us well.", "A2"),
        hear("Bitte melden Sie sich am Empfang im Erdgeschoss.", "Please report to reception on the ground floor.", "B1"),
        say("Vielen Dank, ich bestätige den Termin.", "Thank you, I confirm the appointment.", "B1"),
      ],
    },
    ...DE_CH_SCHOOL_SCENES,
  ],
};
