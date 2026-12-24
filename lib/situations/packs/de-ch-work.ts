import type { SituationPack } from "../pack.ts";
import { DE_CH_TAG, hear, say } from "./de-ch-lines.ts";
import { DE_CH_OFFICE_SCENES } from "./de-ch-office.ts";
import { EMPLOYERS_DOMAIN_WORDS } from "./employers-titles.ts";

/**
 * Work, in Swiss Standard German (fide fields «Arbeit» and «Arbeitssuche»):
 * the first day, the e-mail to a manager (calling in sick, asking for
 * holidays) and the job interview. «Pult», «Badge», «Kasten», «Velo»,
 * «parkieren», «Arztzeugnis» and «Ferien» are the Swiss words. The first day
 * is in a logistics firm, where a newcomer is on «du» from the start, as many
 * Swiss teams are; the interview and the e-mail stay with «Sie».
 */
export const DE_CH_WORK: SituationPack = {
  // The id every course shares for this sector, so an organisation's check finds it.
  id: "employers",
  words: EMPLOYERS_DOMAIN_WORDS,
  variety: DE_CH_TAG,
  provenance: { nativeReviewed: false },

  situations: [
    {
      /** The first day: «du», the tour, the hours, the bike, the gloves, one task shown twice, payday. */
      id: "first-workday",
      reasons: ["work"],
      phrases: [
        hear("Herzlich willkommen! Ich bin Marco, dein Teamleiter.", "A warm welcome! I'm Marco, your team leader.", "A2"),
        hear("Bei uns sagen alle du. Ist das in Ordnung?", "Everyone here says «du». Is that all right?", "A2"),
        say("Ja, gern. Ich bin Lina.", "Yes, sure. I'm Lina.", "A1"),
        hear("Komm, ich zeige dir zuerst alles.", "Come, I'll show you everything first.", "A2"),
        hear("Das ist dein Kasten für die Kleider, und hier ist dein Badge für den Eingang.", "This is your locker for your clothes, and here is your badge for the entrance.", "A2"),
        say("Um wie viel Uhr beginnt die Arbeit?", "What time does work start?", "A1"),
        hear("Wir beginnen um 7.30 Uhr. Die Pause ist um 9.30 Uhr.", "We start at 7.30. The break is at 9.30.", "A2"),
        say("Und wie lange ist die Mittagspause?", "And how long is the lunch break?", "A2"),
        hear("Eine Stunde. Die Kantine ist im Erdgeschoss.", "An hour. The canteen is on the ground floor.", "A2"),
        say("Wo kann ich mein Velo parkieren?", "Where can I park my bike?", "A2"),
        hear("Hinter dem Gebäude hat es einen Veloständer.", "There is a bike rack behind the building.", "A2"),
        hear("Hier sind die Schutzhandschuhe. Die trägst du in der Halle immer.", "Here are the protective gloves. You always wear them in the hall.", "A2"),
        say("Kannst du mir das bitte nochmals zeigen?", "Can you show me that again, please?", "A2", { skill: "clarify" }),
        hear("Klar. Zuerst scannst du das Paket, dann legst du es hier hin.", "Sure. First you scan the parcel, then you put it down here.", "A2"),
        say("Ich habe noch eine Frage: Wann bekomme ich den Lohn?", "I have one more question: when do I get paid?", "A2"),
        hear("Der Lohn kommt immer am 25. des Monats.", "The salary always comes on the 25th of the month.", "A2"),
        hear("Wenn du etwas nicht verstehst, frag einfach.", "If you don't understand something, just ask.", "A2"),
        say("Danke, das ist nett.", "Thanks, that's kind.", "A1"),
      ],
    },
    {
      /**
       * Two e-mails to a manager: calling in sick, then asking for holidays.
       * «Liebe Frau Brunner» is the opening for someone one knows well
       * (Merkblatt Behördenbriefe, «Anrede und Grussformel»). That this firm
       * wants a doctor's certificate from the third day is the manager's
       * rule for her team («bei uns»), not a law.
       */
      id: "email-to-manager",
      reasons: ["work"],
      beats: [8, 13],
      phrases: [
        say("Betreff: Krankmeldung", "Subject: Calling in sick", "A2"),
        say("Liebe Frau Brunner", "Dear Ms Brunner", "A2"),
        say("Leider bin ich krank und kann heute nicht zur Arbeit kommen.", "Unfortunately I am ill and cannot come to work today.", "B1"),
        say("Ich habe Fieber und gehe heute Nachmittag zum Arzt.", "I have a fever and I am going to the doctor this afternoon.", "A2"),
        say("Das Arztzeugnis schicke ich Ihnen, sobald ich es habe.", "I'll send you the doctor's certificate as soon as I have it.", "B1"),
        say("Die Bestellung für die Firma Gerber ist fertig; sie liegt auf meinem Pult.", "The order for the Gerber company is ready; it is on my desk.", "B1"),
        say("Herr Steiner weiss Bescheid.", "Mr Steiner knows about it.", "B1"),
        say("Freundliche Grüsse, Mira Novak", "Kind regards, Mira Novak", "A2"),
        hear("Liebe Frau Novak", "Dear Ms Novak", "A2"),
        hear("Danke für Ihre Nachricht. Gute Besserung!", "Thank you for your message. Get well soon!", "A2"),
        hear("Bei uns brauchen wir ab dem dritten Krankheitstag ein Arztzeugnis.", "Here we need a doctor's certificate from the third day of illness.", "B1"),
        hear("Bleiben Sie zu Hause, bis Sie wieder gesund sind.", "Stay at home until you are well again.", "B1"),
        hear("Herr Steiner übernimmt diese Woche Ihre Termine.", "Mr Steiner is taking over your appointments this week.", "B1"),
        say("Betreff: Ferien im Juli", "Subject: Holidays in July", "A2"),
        say("Ich möchte gern vom 13. bis 24. Juli Ferien nehmen.", "I would like to take holidays from 13 to 24 July.", "B1"),
        say("Ist das für das Team möglich?", "Is that possible for the team?", "A2"),
        hear("Das passt. Tragen Sie die Ferien bitte im Kalender ein.", "That works. Please enter the holidays in the calendar.", "B1"),
      ],
    },
    {
      /** The job interview: about yourself, why here, languages, strengths, shifts, notice, your own question. */
      id: "job-interview",
      reasons: ["work"],
      phrases: [
        hear("Guten Tag, Herr Costa. Willkommen zum Vorstellungsgespräch. Haben Sie uns gut gefunden?", "Hello, Mr Costa. Welcome to the interview. Did you find us all right?", "B1"),
        say("Ja, danke. Ich bin mit dem Tram gekommen.", "Yes, thank you. I came by tram.", "A2"),
        hear("Erzählen Sie uns bitte etwas über sich.", "Please tell us a little about yourself.", "B1"),
        say("Ich bin Logistiker und habe sechs Jahre in einem Lager gearbeitet.", "I'm a logistics worker and I have worked in a warehouse for six years.", "B1"),
        hear("Warum möchten Sie bei uns arbeiten?", "Why would you like to work for us?", "B1"),
        say("Ich arbeite gern im Team, und bei Ihnen kann ich mich weiterbilden.", "I like working in a team, and with you I can train further.", "B1"),
        hear("Welche Sprachen sprechen Sie?", "Which languages do you speak?", "A2"),
        say("Portugiesisch, Englisch und etwas Deutsch. Ich besuche einen Deutschkurs.", "Portuguese, English and some German. I'm taking a German course.", "B1"),
        hear("Wo sehen Sie Ihre Stärken?", "Where do you see your strengths?", "B1"),
        say("Ich bin zuverlässig und lerne schnell.", "I am reliable and I learn quickly.", "B1"),
        hear("Bei uns arbeiten Sie im Schichtbetrieb, zum Teil auch am Samstag.", "Here you work in shifts, sometimes on Saturdays too.", "B1"),
        say("Das ist für mich kein Problem.", "That's no problem for me.", "A2"),
        hear("Wann könnten Sie anfangen?", "When could you start?", "B1"),
        say("Meine Kündigungsfrist beträgt einen Monat.", "My notice period is one month.", "B1"),
        hear("Haben Sie noch Fragen an uns?", "Do you have any questions for us?", "B1"),
        say("Ja: Wie sieht ein normaler Arbeitstag aus?", "Yes: what does a normal working day look like?", "B1"),
        hear("Wir melden uns bis Ende nächster Woche bei Ihnen.", "We will get back to you by the end of next week.", "B1"),
        say("Vielen Dank für das Gespräch. Ich freue mich auf Ihre Antwort.", "Thank you very much for the interview. I look forward to hearing from you.", "B1"),
      ],
    },
    ...DE_CH_OFFICE_SCENES,
  ],
};
