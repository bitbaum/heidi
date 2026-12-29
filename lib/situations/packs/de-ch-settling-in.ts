import type { SituationPack } from "../pack.ts";
import { DE_CH_TAG, hear, say } from "./de-ch-lines.ts";

/**
 * The first weeks, in Swiss Standard German: the doors almost everybody who
 * moves to German-speaking Switzerland goes through (fide fields «Behörden»,
 * «Einkäufe», «Wohnumgebung», «Verkehr», «Post/Bank/Versicherungen»).
 *
 * Ordered by level: the registration office and the supermarket are A1 and
 * nearly every line is a short question or answer; the post office and the
 * bank add A2 sentences with a reason in them.
 */
export const DE_CH_SETTLING_IN: SituationPack = {
  id: "settling-in",
  variety: DE_CH_TAG,
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * Registering at the municipality's residents' office. What the clerk
       * asks for (passport, rental agreement, address, civil status) is what
       * a person in this moment is asked; no fee and no deadline is stated,
       * because those differ from commune to commune.
       */
      id: "registration-office",
      reasons: ["moving", "everyday"],
      phrases: [
        hear("Einwohnerkontrolle, guten Tag. Was kann ich für Sie tun?", "Residents' office, hello. What can I do for you?", "A1"),
        say("Guten Tag. Ich möchte mich anmelden.", "Hello. I would like to register.", "A1"),
        hear("Sind Sie neu in der Gemeinde?", "Are you new in the municipality?", "A1"),
        say("Ja, ich wohne seit Montag hier.", "Yes, I have lived here since Monday.", "A1"),
        hear("Willkommen! Haben Sie Ihren Pass dabei?", "Welcome! Do you have your passport with you?", "A1"),
        say("Ja, hier ist mein Pass.", "Yes, here is my passport.", "A1"),
        hear("Und den Mietvertrag, bitte.", "And the rental agreement, please.", "A1"),
        hear("Wie ist Ihre neue Adresse?", "What is your new address?", "A1"),
        say("Bahnhofstrasse 12, im dritten Stock.", "Bahnhofstrasse 12, on the third floor.", "A1"),
        hear("Wie schreibt man Ihren Namen?", "How do you spell your name?", "A1"),
        say("Entschuldigung, können Sie das bitte wiederholen?", "Sorry, can you repeat that, please?", "A1", { skill: "clarify" }),
        hear("Natürlich. Bitte buchstabieren Sie Ihren Namen.", "Of course. Please spell your name.", "A1"),
        hear("Sind Sie verheiratet oder ledig?", "Are you married or single?", "A1"),
        say("Ich bin verheiratet. Wir haben zwei Kinder.", "I am married. We have two children.", "A1"),
        hear("Bitte füllen Sie dieses Formular aus.", "Please fill in this form.", "A1"),
        hear("Hier unterschreiben, bitte. Mit Datum.", "Sign here, please. With the date.", "A1"),
        say("Brauchen Sie auch meine Handynummer?", "Do you also need my mobile number?", "A1"),
        hear("Ja, gern. Hier ist Ihre Bestätigung. Einen schönen Tag!", "Yes, please. Here is your confirmation. Have a nice day!", "A1"),
      ],
    },
    {
      /**
       * The supermarket: the shelf, then the till. «Aktion» (special offer),
       * «Sack» (bag) and «Quittung» (receipt) are the Swiss words; prices are
       * this shop's.
       */
      id: "supermarket",
      reasons: ["everyday", "moving"],
      phrases: [
        say("Entschuldigung, wo finde ich die Milch?", "Excuse me, where can I find the milk?", "A1"),
        hear("Die Milch ist im Gang drei, links.", "The milk is in aisle three, on the left.", "A1"),
        say("Und das Brot?", "And the bread?", "A1"),
        hear("Das Brot ist gleich beim Eingang.", "The bread is right by the entrance.", "A1"),
        hear("Die Äpfel sind diese Woche in Aktion.", "The apples are on special offer this week.", "A1"),
        say("Was kostet ein Kilo?", "How much is a kilo?", "A1"),
        hear("Ein Kilo kostet Fr. 3.20.", "A kilo costs 3 francs 20.", "A1"),
        hear("Guten Tag. Haben Sie eine Kundenkarte?", "Hello. Do you have a loyalty card?", "A1"),
        say("Nein, ich habe keine.", "No, I don't have one.", "A1"),
        hear("Brauchen Sie einen Sack?", "Do you need a bag?", "A1"),
        say("Ja, bitte, einen kleinen.", "Yes, please, a small one.", "A1"),
        hear("Das macht Fr. 23.40.", "That comes to 23 francs 40.", "A1"),
        say("Kann ich mit Karte zahlen?", "Can I pay by card?", "A1"),
        hear("Ja, natürlich. Halten Sie die Karte einfach hier hin.", "Yes, of course. Just hold the card here.", "A1"),
        hear("Möchten Sie die Quittung?", "Would you like the receipt?", "A1"),
        say("Nein, danke.", "No, thank you.", "A1"),
        hear("Einen schönen Tag noch!", "Have a nice day!", "A1"),
        say("Danke, gleichfalls!", "Thanks, you too!", "A1", { acceptedAnswers: ["Danke, ebenfalls!"] }),
      ],
    },
    {
      /**
       * Meeting a neighbour in the stairwell: names, where from, the laundry
       * room and its day, the rubbish, quiet hours. The house rules are this
       * building's, said by the neighbour, not a law.
       */
      id: "new-neighbours",
      reasons: ["everyday", "moving", "family"],
      phrases: [
        say("Guten Abend. Ich bin neu hier im Haus.", "Good evening. I'm new here in the building.", "A1"),
        hear("Ah, willkommen! Ich heisse Ruth Keller.", "Ah, welcome! My name is Ruth Keller.", "A1"),
        say("Freut mich. Ich heisse Amira.", "Nice to meet you. My name is Amira.", "A1"),
        hear("Woher kommen Sie?", "Where are you from?", "A1"),
        say("Ich komme aus Portugal. Und Sie?", "I'm from Portugal. And you?", "A1"),
        hear("Ich wohne schon zwanzig Jahre hier.", "I've lived here for twenty years.", "A1"),
        hear("Die Waschküche ist im Keller.", "The laundry room is in the basement.", "A1"),
        hear("Ihr Waschtag ist der Dienstag.", "Your laundry day is Tuesday.", "A1"),
        say("Danke. Und wohin kommt der Abfall?", "Thanks. And where does the rubbish go?", "A1"),
        hear("Den Abfall bringt man am Montagmorgen an die Strasse.", "You put the rubbish out on the street on Monday morning.", "A2"),
        hear("Aber nur in den offiziellen Säcken der Gemeinde.", "But only in the municipality's official bags.", "A2"),
        say("Wo kann ich die Säcke kaufen?", "Where can I buy the bags?", "A1"),
        hear("Im Supermarkt, an der Kasse.", "At the supermarket, at the till.", "A1"),
        hear("In unserem Haus ist ab 22 Uhr Ruhe.", "In our building it is quiet from 10 pm.", "A1"),
        say("Gut zu wissen. Vielen Dank!", "Good to know. Thank you very much!", "A1"),
        hear("Gern geschehen. Wenn Sie etwas brauchen, klingeln Sie einfach.", "You're welcome. If you need anything, just ring the bell.", "A2"),
      ],
    },
    {
      /**
       * At the train station counter, then on the platform. «Billett» and
       * «retour» are the Swiss words. Of the half-fare travelcard the clerk
       * says only that it halves the price of many tickets, which it does;
       * the times and the platform are this station's.
       */
      id: "train-counter",
      reasons: ["everyday", "moving", "work"],
      phrases: [
        say("Guten Tag. Ein Billett nach Bern, bitte.", "Hello. A ticket to Bern, please.", "A1"),
        hear("Einfach oder retour?", "One way or return?", "A1"),
        say("Retour, bitte.", "Return, please.", "A1"),
        hear("Erste oder zweite Klasse?", "First or second class?", "A1"),
        say("Zweite Klasse.", "Second class.", "A1"),
        hear("Haben Sie ein Halbtax?", "Do you have a half-fare travelcard?", "A1"),
        say("Nein. Was ist das?", "No. What is that?", "A1"),
        hear("Mit dem Halbtax bezahlen Sie für viele Billette nur die Hälfte.", "With the half-fare card you pay only half for many tickets.", "A2"),
        hear("Möchten Sie heute fahren?", "Would you like to travel today?", "A1"),
        say("Ja, mit dem nächsten Zug.", "Yes, on the next train.", "A1"),
        hear("Der nächste Zug fährt um 10.02 Uhr auf Gleis 7.", "The next train leaves at 10.02 from platform 7.", "A1"),
        say("Muss ich umsteigen?", "Do I have to change trains?", "A1"),
        hear("Nein, der Zug fährt direkt.", "No, the train goes direct.", "A1"),
        say("Ich zahle mit Karte.", "I'll pay by card.", "A1"),
        hear("Bitte sehr. Hier ist Ihr Billett. Gute Reise!", "Here you are. Here is your ticket. Have a good trip!", "A1"),
        hear("Achtung auf Gleis 7: Der Zug nach Bern hat etwa fünf Minuten Verspätung.", "Attention on platform 7: the train to Bern is about five minutes late.", "A2"),
        say("Entschuldigung, fährt dieser Zug nach Bern?", "Excuse me, does this train go to Bern?", "A1"),
        hear("Ja, aber nur der vordere Teil. Steigen Sie vorne ein.", "Yes, but only the front part. Get on at the front.", "A2"),
      ],
    },
    {
      /**
       * The post office: collecting a parcel with the notice from the
       * letterbox («Abholungseinladung»), then sending a letter. That A-Post
       * arrives the next working day and B-Post later is how Swiss Post
       * divides letters; no price is stated.
       */
      id: "parcel-pickup",
      reasons: ["everyday", "moving"],
      phrases: [
        say("Guten Tag. Ich habe diesen Zettel im Briefkasten gefunden.", "Hello. I found this slip in my letterbox.", "A2"),
        hear("Das ist eine Abholungseinladung. Darf ich Ihren Ausweis sehen?", "That's a collection notice. May I see your ID?", "A2"),
        say("Hier, bitte.", "Here you are.", "A1"),
        hear("Danke. Einen Moment, ich hole das Paket.", "Thanks. One moment, I'll get the parcel.", "A1"),
        hear("Unterschreiben Sie bitte hier auf dem Bildschirm.", "Please sign here on the screen.", "A2"),
        say("Ich möchte auch diesen Brief schicken.", "I would also like to send this letter.", "A1"),
        hear("Mit A-Post oder B-Post?", "By A-Post (priority) or B-Post (standard)?", "A1"),
        say("Was ist der Unterschied?", "What's the difference?", "A1"),
        hear("Mit A-Post ist der Brief schon am nächsten Werktag da.", "With A-Post the letter is there the next working day.", "A2"),
        say("Dann A-Post, bitte.", "Then A-Post, please.", "A1"),
        hear("Möchten Sie ihn eingeschrieben schicken?", "Would you like to send it by registered mail?", "A2"),
        say("Ja, bitte. Es ist ein wichtiger Brief.", "Yes, please. It's an important letter.", "A1"),
        hear("Dann bekommen Sie eine Quittung mit einer Nummer.", "Then you get a receipt with a number.", "A2"),
        hear("Mit dieser Nummer können Sie den Brief online verfolgen.", "With this number you can track the letter online.", "A2"),
        say("Haben Sie auch Briefmarken?", "Do you also have stamps?", "A1"),
        hear("Ja. Wie viele möchten Sie?", "Yes. How many would you like?", "A1"),
        say("Zehn Stück für A-Post, bitte.", "Ten for A-Post, please.", "A1"),
      ],
    },
    {
      /**
       * Opening a bank account for a first salary. «einen Termin abmachen»
       * (to make an appointment) is Swiss. The account price is this bank's;
       * that a salary is paid to an IBAN is how employers pay.
       */
      id: "bank-account",
      reasons: ["moving", "work", "everyday"],
      phrases: [
        say("Guten Tag. Ich möchte ein Konto eröffnen.", "Hello. I would like to open an account.", "A2"),
        hear("Gern. Haben Sie einen Termin?", "Certainly. Do you have an appointment?", "A1"),
        say("Nein. Muss ich einen Termin abmachen?", "No. Do I have to make an appointment?", "A2"),
        hear("Nein, ich habe gerade Zeit. Nehmen Sie bitte Platz.", "No, I have time right now. Please take a seat.", "A2"),
        hear("Möchten Sie ein Privatkonto oder ein Sparkonto?", "Would you like a personal account or a savings account?", "A2"),
        say("Ein Privatkonto für meinen Lohn.", "A personal account for my salary.", "A2"),
        hear("Wir brauchen Ihren Pass oder Ihren Ausländerausweis.", "We need your passport or your foreign national ID card.", "A2"),
        hear("Und Ihre Adresse in der Schweiz.", "And your address in Switzerland.", "A1"),
        say("Ich arbeite seit Januar hier. Mein Arbeitgeber braucht meine IBAN.", "I have been working here since January. My employer needs my IBAN.", "A2"),
        hear("Die IBAN bekommen Sie heute schon.", "You will get the IBAN today.", "A2"),
        hear("Möchten Sie auch eine Debitkarte?", "Would you also like a debit card?", "A2"),
        say("Ja. Kostet das Konto etwas?", "Yes. Does the account cost anything?", "A2"),
        hear("Das Konto mit Karte kostet Fr. 4.– im Monat.", "The account with a card costs 4 francs a month.", "A2"),
        hear("Die Karte kommt in etwa einer Woche per Post.", "The card arrives by post in about a week.", "A2"),
        hear("Den PIN-Code schicken wir Ihnen separat.", "We will send you the PIN separately.", "A2"),
        say("Kann ich auch E-Banking haben?", "Can I have e-banking too?", "A2"),
        hear("Ja, die Zugangsdaten bekommen Sie auch per Post.", "Yes, you will also get the login details by post.", "A2"),
        say("Gut. Wo muss ich unterschreiben?", "Good. Where do I have to sign?", "A2"),
      ],
    },
  ],
};
