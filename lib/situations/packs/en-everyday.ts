import type { Situation } from "../pack.ts";
import { at } from "./en-lines.ts";

const A1 = at("A1");
const A2 = at("A2");
const B1 = at("B1");

/**
 * English on the way and among people: the airport, the hotel, the
 * restaurant, a doctor abroad, and the two that happen at home, a visitor
 * asking the way and a party where not everybody speaks German. No airline,
 * hotel or fare of any real company.
 */
export const EN_EVERYDAY_SCENES: readonly Situation[] = [
  {
    id: "small-talk",
    reasons: ["everyday", "work"],
    phrases: [
      A1.hear("Hi, I don't think we've met. I'm Sam.", "Hallo, ich glaube, wir kennen uns noch nicht. Ich bin Sam."),
      A1.say("Hi Sam, I'm Lea. How do you know Nina?", "Hallo Sam, ich bin Lea. Woher kennst du Nina?"),
      A2.hear("We used to share an apartment. And you?", "Wir haben früher zusammen gewohnt. Und du?"),
      A1.say("We work together.", "Wir arbeiten zusammen."),
      A1.hear("What do you do?", "Was machst du beruflich?"),
      A1.say("I'm a nurse. What about you?", "Ich bin Pflegefachfrau. Und du?"),
      A2.hear("I teach math, but I'm between jobs at the moment.", "Ich unterrichte Mathematik, aber zurzeit suche ich eine Stelle."),
      A2.say("Have you lived here long?", "Wohnst du schon lange hier?"),
      A2.hear("Going on three years. I still can't get over the lake.", "Bald drei Jahre. Der See begeistert mich immer noch."),
      A2.say("Me neither. Do you go swimming in the summer?", "Mich auch. Gehst du im Sommer schwimmen?", { acceptedAnswers: ["Me neither. Do you go swimming in summer?"] }),
      A2.hear("Whenever I can. Can I get you another drink?", "Wann immer ich kann. Kann ich dir noch etwas zu trinken holen?"),
      A1.say("Just some water, please.", "Nur etwas Wasser, bitte."),
      A2.hear("It's been great talking to you.", "Es war schön, mit dir zu reden."),
      A1.say("You too. See you around!", "Gleichfalls. Man sieht sich!"),
    ],
  },
  {
    id: "asking-the-way",
    reasons: ["everyday"],
    phrases: [
      A1.hear("Excuse me, do you speak English?", "Entschuldigung, sprechen Sie Englisch?"),
      A1.say("A little. How can I help?", "Ein bisschen. Wie kann ich helfen?"),
      A2.hear("We're trying to get to the castle, but we're a little lost.", "Wir möchten zum Schloss, aber wir haben uns etwas verlaufen."),
      A1.say("Go straight and turn left after the bridge.", "Gehen Sie geradeaus und nach der Brücke links.", { acceptedAnswers: ["Go straight on and turn left after the bridge.", "Go straight ahead and turn left after the bridge."] }),
      A2.hear("Is it within walking distance?", "Kann man zu Fuss hingehen?"),
      A1.say("Yes, it takes about ten minutes.", "Ja, es dauert etwa zehn Minuten."),
      A2.hear("What about the stroller? Is it steep?", "Und mit dem Kinderwagen? Ist es steil?"),
      A2.say("Yes, but there's an elevator behind the church.", "Ja, aber hinter der Kirche hat es einen Lift.", { acceptedAnswers: ["Yes, but there's a lift behind the church."] }),
      A2.hear("Great. And where could we get a bite to eat?", "Super. Und wo könnten wir eine Kleinigkeit essen?"),
      A2.say("There's a nice bakery on the corner, next to the station.", "An der Ecke neben dem Bahnhof gibt es eine schöne Bäckerei."),
      A2.hear("Do they take euros, do you know?", "Wissen Sie, ob man dort mit Euro zahlen kann?"),
      A2.say("I'm not sure. But you can pay by card.", "Ich bin nicht sicher. Aber Sie können mit Karte zahlen."),
      A1.hear("You've been very kind. Thanks a lot!", "Sie waren sehr nett. Danke!"),
      A1.say("You're welcome. Enjoy your day!", "Gern geschehen. Einen schönen Tag!"),
    ],
  },
  {
    id: "airport",
    reasons: ["everyday"],
    phrases: [
      A1.hear("Good morning. May I see your passport, please?", "Guten Morgen. Darf ich Ihren Pass sehen, bitte?"),
      A1.say("Here you are.", "Bitte sehr."),
      A2.hear("Are you checking any bags today?", "Geben Sie heute Gepäck auf?"),
      A1.say("Just this one. The small bag comes with me.", "Nur diesen Koffer. Die kleine Tasche nehme ich mit."),
      A2.hear("I'm afraid it's two kilos over.", "Er ist leider zwei Kilo zu schwer."),
      A2.say("Can I take something out?", "Kann ich etwas herausnehmen?"),
      A2.hear("Of course, take your time. Would you rather have an aisle seat or a window seat?", "Natürlich, lassen Sie sich Zeit. Möchten Sie lieber am Gang oder am Fenster sitzen?"),
      A1.say("By the window, please.", "Am Fenster, bitte."),
      A2.hear("Boarding is at ten past nine. The gate hasn't been announced yet.", "Einsteigen ist um zehn nach neun. Der Flugsteig ist noch nicht bekannt."),
      A2.say("Sorry, what time was that?", "Entschuldigung, um wie viel Uhr?", { skill: "clarify" }),
      A2.hear("Ten past nine. Keep an eye on the screens.", "Zehn nach neun. Achten Sie auf die Anzeigen."),
      A2.hear("Ladies and gentlemen, this flight is running forty minutes late.", "Meine Damen und Herren, dieser Flug hat vierzig Minuten Verspätung."),
      A2.say("Excuse me, I have a connection in London. Will I make it?", "Entschuldigung, ich habe einen Anschluss in London. Schaffe ich den?"),
      B1.hear("It'll be tight. If you miss it, they'll put you on the next one.", "Es wird knapp. Wenn Sie ihn verpassen, bucht man Sie auf den nächsten Flug um."),
      A2.say("All right, thanks for telling me.", "In Ordnung, danke für die Auskunft."),
    ],
  },
  {
    id: "hotel",
    reasons: ["everyday"],
    phrases: [
      A1.hear("Good evening. Are you checking in?", "Guten Abend. Möchten Sie einchecken?"),
      A1.say("Yes, I have a reservation for two nights. The name is Moser.", "Ja, ich habe für zwei Nächte gebucht. Mein Name ist Moser.", { acceptedAnswers: ["Yes, I have a booking for two nights. The name is Moser."] }),
      A2.hear("Bear with me a second. Here we are.", "Einen Moment bitte. Da haben wir es."),
      A2.hear("Could you fill this out for me?", "Könnten Sie das bitte ausfüllen?"),
      A1.say("Sure. Is breakfast included?", "Klar. Ist das Frühstück inbegriffen?"),
      A1.hear("It is. It's served downstairs starting at six thirty.", "Ja. Es gibt es unten ab halb sieben."),
      A2.say("Would it be possible to have a quiet room?", "Wäre es möglich, ein ruhiges Zimmer zu haben?"),
      A2.hear("I'll put you in the back, then. It overlooks the garden.", "Dann gebe ich Ihnen eines nach hinten hinaus. Es geht auf den Garten."),
      // Not a number: the American third floor is the Swiss second.
      A1.hear("You're on the top floor. The elevator is right around the corner.", "Sie sind im obersten Stock. Der Lift ist gleich um die Ecke."),
      A2.say("Thank you. What time is checkout?", "Danke. Bis wann muss ich auschecken?", { acceptedAnswers: ["Thank you. When do I have to check out?"] }),
      A2.hear("By eleven, but you can leave your luggage with us.", "Bis elf, aber Sie können das Gepäck bei uns lassen."),
      A2.say("Excuse me, the heat in my room isn't working.", "Entschuldigung, die Heizung in meinem Zimmer geht nicht.", { acceptedAnswers: ["Excuse me, the heating in my room isn't working."] }),
      A2.hear("Oh, I'm so sorry. I'll send somebody up right away.", "Oh, das tut mir sehr leid. Ich schicke sofort jemanden hinauf."),
      A1.say("Thank you, that's very kind.", "Danke, das ist sehr nett.", { acceptedAnswers: ["Thanks, that's very kind.", "Thank you, that's very nice."] }),
    ],
  },
  {
    id: "restaurant",
    reasons: ["everyday"],
    phrases: [
      A1.hear("Hello, do you have a reservation?", "Guten Abend, haben Sie reserviert?"),
      A1.say("Yes, a table for two at seven.", "Ja, einen Tisch für zwei um sieben."),
      A2.hear("Follow me, please. Can I get you any drinks to start?", "Folgen Sie mir bitte. Darf ich Ihnen schon etwas zu trinken bringen?"),
      A1.say("A glass of red wine and some tap water, please.", "Ein Glas Rotwein und Leitungswasser, bitte."),
      A2.hear("Are you ready to order, or do you need another minute?", "Haben Sie gewählt, oder brauchen Sie noch einen Moment?"),
      A1.say("What do you recommend?", "Was empfehlen Sie?"),
      A2.hear("The chef's fish pie is always popular.", "Die Fischpastete unseres Kochs ist immer beliebt."),
      A2.say("I'm allergic to nuts. Are there any in it?", "Ich bin gegen Nüsse allergisch. Hat es welche drin?"),
      A2.hear("Let me ask the kitchen. No, you're fine.", "Ich frage in der Küche nach. Nein, das geht."),
      A1.say("Then I'll have that, please.", "Dann nehme ich das, bitte."),
      A2.hear("How is everything so far?", "Ist bis jetzt alles recht?"),
      A1.say("It's delicious, thank you.", "Es schmeckt sehr gut, danke."),
      A1.say("Could we have the check, please?", "Könnten wir bitte die Rechnung haben?", { acceptedAnswers: ["Could we have the bill, please?"] }),
      A2.hear("Together or separately? Service isn't included.", "Zusammen oder getrennt? Die Bedienung ist nicht inbegriffen."),
      A1.say("Together. And keep the change.", "Zusammen. Und der Rest ist für Sie."),
    ],
  },
  {
    id: "doctor",
    reasons: ["everyday"],
    phrases: [
      A2.hear("Hello, what seems to be the trouble?", "Guten Tag, was fehlt Ihnen?"),
      A2.say("I've had a sore throat and a fever since yesterday.", "Ich habe seit gestern Halsschmerzen und Fieber."),
      A2.hear("Does it hurt when you swallow?", "Tut es weh, wenn Sie schlucken?"),
      A1.say("Yes, a lot.", "Ja, sehr."),
      A2.hear("Let me take a look. Open wide, please.", "Lassen Sie mich schauen. Bitte weit öffnen."),
      A2.hear("Are you taking anything for it?", "Nehmen Sie etwas dagegen?"),
      A2.say("Only something for the fever.", "Nur etwas gegen das Fieber."),
      A2.hear("Any allergies I should know about?", "Haben Sie Allergien, von denen ich wissen muss?"),
      A2.say("Yes, I'm allergic to penicillin.", "Ja, ich bin gegen Penicillin allergisch."),
      A2.hear("It's a good thing you told me. I'll write you a prescription for something else.", "Gut, dass Sie es sagen. Ich schreibe Ihnen ein Rezept für etwas anderes."),
      A2.say("How often do I have to take it?", "Wie oft muss ich es nehmen?"),
      A2.hear("One tablet twice a day, with food, for a week.", "Eine Tablette zweimal am Tag, zum Essen, eine Woche lang."),
      A2.say("Could you write that down for me, please?", "Könnten Sie mir das bitte aufschreiben?", { skill: "clarify" }),
      A2.hear("Of course. If you're not better by Friday, come back and see me.", "Natürlich. Wenn es bis Freitag nicht besser ist, kommen Sie wieder."),
      A2.say("Can I have a receipt for my insurance?", "Kann ich eine Quittung für meine Versicherung haben?"),
    ],
  },
];
