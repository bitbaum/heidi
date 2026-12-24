import type { Situation } from "../pack.ts";
import { hear, say } from "./de-ch-lines.ts";
import { EMPLOYERS_SCENE_WORDS } from "./employers-titles.ts";

/**
 * The office, in Swiss Standard German: the coffee break, the phone, the
 * meeting, the yearly review. The same moments line by line as in the French
 * course (`fr-ch-work.ts`), so one list of readings checks both
 * (`authored/employers-gist.ts`). The team says «du», the caller «Sie».
 */
export const DE_CH_OFFICE_SCENES: readonly Situation[] = [
  {
    id: "coffee-break",
    words: EMPLOYERS_SCENE_WORDS["coffee-break"],
    reasons: ["work"],
    beats: [9],
    phrases: [
      hear("Nimmst du auch einen Kaffee?", "Are you having a coffee too?", "A1", { register: "informal" }),
      say("Ja, gern. Einen Kaffee mit Rahm, bitte.", "Yes, please. A coffee with cream.", "A1"),
      hear("Hattest du ein schönes Wochenende?", "Did you have a nice weekend?", "A2", { register: "informal" }),
      say("Ja, wir waren am See spazieren.", "Yes, we went for a walk by the lake.", "A2"),
      hear("Das Wetter war super, oder? Bei dem Föhn hat man die Alpen gut gesehen.", "The weather was great, wasn't it? With the foehn wind you could see the Alps well.", "B1"),
      say("Ja, es war sehr schön. Und du?", "Yes, it was very beautiful. And you?", "A1", { register: "informal" }),
      hear("Ich war bei meinen Eltern in Freiburg. Wir haben Fondue gemacht.", "I was at my parents' in Fribourg. We made a fondue.", "A2"),
      say("Halb Greyerzer, halb Vacherin?", "Half Gruyère, half Vacherin?", "A2"),
      hear("Natürlich! Bei uns gibt es kein anderes.", "Of course! There is no other kind where I'm from.", "A2"),
      hear("Hast du gesehen? Am Sonntag wird abgestimmt.", "Did you see? There's a vote on Sunday.", "B1", { register: "informal" }),
      say("Ich darf nicht abstimmen, aber es interessiert mich. Worum geht es?", "I'm not allowed to vote, but I'm interested. What is it about?", "B1"),
      hear("Um den Verkehr. Ich erkläre es dir beim Mittagessen.", "About transport. I'll explain it to you over lunch.", "A2", { register: "informal" }),
      hear("So, gehen wir zurück? Ich habe um halb elf eine Sitzung.", "Right, shall we go back? I have a meeting at half past ten.", "A2"),
      say("Ja, ich auch. Bis später!", "Yes, me too. See you later!", "A1"),
    ],
  },
  {
    id: "office-phone",
    words: EMPLOYERS_SCENE_WORDS["office-phone"],
    reasons: ["work"],
    beats: [5],
    phrases: [
      say("Firma Martin, guten Tag, Ana Silva am Apparat.", "Martin company, hello, Ana Silva speaking.", "A2"),
      hear("Guten Tag, ich möchte bitte mit Herrn Berset sprechen.", "Hello, I'd like to speak to Mr Berset, please.", "A2"),
      say("Einen Moment, ich verbinde Sie.", "One moment, I'll put you through.", "A2"),
      say("Es tut mir leid, er ist in einer Sitzung. Möchten Sie eine Nachricht hinterlassen?", "I'm sorry, he's in a meeting. Would you like to leave a message?", "B1"),
      hear("Ja, sagen Sie ihm bitte, dass Frau Chappuis wegen der Rechnung angerufen hat.", "Yes, please tell him that Mrs Chappuis called about the invoice.", "B1"),
      say("Entschuldigung, können Sie Ihren Namen buchstabieren?", "Sorry, could you spell your name?", "A2", { skill: "clarify" }),
      hear("C, H, A, zweimal P, U, I, S. Chappuis.", "C, H, A, double P, U, I, S. Chappuis.", "A2"),
      say("Und Ihre Telefonnummer?", "And your phone number?", "A1"),
      hear("Null zwei eins, drei eins zwei, achtundsiebzig, neunzig.", "Zero two one, three one two, seventy-eight, ninety.", "A2"),
      say("Ich wiederhole: null zwei eins, drei eins zwei, achtundsiebzig, neunzig. Stimmt das?", "Let me repeat: zero two one, three one two, seventy-eight, ninety. Is that right?", "A2"),
      hear("Ja, genau. Kann er mich noch vor dem Mittag zurückrufen?", "Yes, exactly. Can he call me back before noon?", "B1"),
      say("Ich richte es ihm aus, sobald er aus der Sitzung kommt.", "I'll tell him as soon as he comes out of the meeting.", "B1"),
      hear("Vielen Dank. Auf Wiederhören.", "Thank you very much. Goodbye.", "A1"),
      say("Gern geschehen. Auf Wiederhören.", "You're welcome. Goodbye.", "A1"),
    ],
  },
  {
    id: "team-meeting",
    words: EMPLOYERS_SCENE_WORDS["team-meeting"],
    reasons: ["work"],
    beats: [6],
    phrases: [
      hear("Guten Morgen zusammen, fangen wir an? Wir haben heute vier Punkte.", "Good morning, everyone, shall we start? We have four items today.", "A2"),
      hear("Der erste Punkt ist die Planung für den Dezember.", "The first item is the planning for December.", "A2"),
      hear("Ana, kannst du uns sagen, wo wir beim Kunden in Genf stehen?", "Ana, can you tell us where we stand with the client in Geneva?", "B1", { register: "informal" }),
      say("Ja. Ich habe die Offerte gestern geschickt und warte auf die Antwort.", "Yes. I sent the quote yesterday and I'm waiting for the answer.", "A2"),
      hear("Sehr gut. Kannst du am Freitag nachfragen, falls bis dann nichts kommt?", "Very good. Can you ask again on Friday if nothing comes by then?", "B1", { register: "informal" }),
      say("In Ordnung, ich kümmere mich darum.", "All right, I'll take care of it.", "B1"),
      hear("Der zweite Punkt sind die Ferien. Schickt mir eure Daten bis Ende Monat.", "The second item is holidays. Send me your dates by the end of the month.", "B1", { register: "informal" }),
      say("Ich möchte im Februar zwei Wochen nehmen.", "I'd like to take two weeks in February.", "A2"),
      hear("Der Februar wird schwierig: Zuerst müssen wir das Projekt abschliessen.", "February will be difficult: we have to finish the project first.", "B1"),
      say("Das verstehe ich. Können wir nach der Sitzung darüber reden?", "I understand. Can we talk about it after the meeting?", "B1"),
      hear("Gute Idee. Machen wir für nächste Woche einen Termin ab.", "Good idea. Let's arrange a time for next week.", "B1"),
      say("Der Dienstagmorgen passt mir.", "Tuesday morning suits me.", "A2"),
      hear("Perfekt. Wer schreibt heute das Protokoll?", "Perfect. Who's writing the minutes today?", "A2"),
      say("Das kann ich machen, wenn du willst.", "I can do that, if you like.", "A2", { register: "informal" }),
      hear("Danke, Ana. Schickst du es bis morgen Mittag an alle?", "Thanks, Ana. Will you send it to everyone by tomorrow noon?", "A2", { register: "informal" }),
      hear("So, wir sind zehn Minuten früher fertig. Danke euch allen!", "Right, we've finished ten minutes early. Thank you all!", "A2", { register: "informal" }),
    ],
  },
  {
    id: "review-talk",
    words: EMPLOYERS_SCENE_WORDS["review-talk"],
    reasons: ["work"],
    beats: [8],
    phrases: [
      hear("Setz dich. Wie geht es dir bei uns nach dem ersten Jahr?", "Have a seat. How are you finding it here after a year?", "B1", { register: "informal" }),
      say("Gut. Das Team ist nett, und ich habe viel gelernt.", "Good. The team is nice and I've learned a lot.", "A2"),
      hear("Das freut mich. Auch die Kunden loben dich.", "I'm glad. The customers speak well of you too.", "B1", { register: "informal" }),
      hear("Was fällt dir noch schwer?", "What do you still find hard?", "B1", { register: "informal" }),
      say("In den Sitzungen geht es manchmal zu schnell für mich.", "In the meetings it's sometimes too fast for me.", "B1"),
      hear("Dann frag bitte sofort nach. Das stört niemanden.", "Then please ask straight away. It doesn't bother anybody.", "B1", { register: "informal" }),
      say("Gut. Ich möchte auch einen Sprachkurs machen.", "All right. I'd also like to take a language course.", "A2"),
      hear("Such dir einen aus, dann reden wir über die Kosten.", "Choose one, then we'll talk about the cost.", "B1", { register: "informal" }),
      hear("Nächstes Jahr könntest du ein eigenes Projekt leiten.", "Next year you could lead a project of your own.", "B1", { register: "informal" }),
      say("Das interessiert mich sehr. Was muss ich dafür tun?", "That interests me a lot. What do I have to do?", "B1"),
      hear("Zuerst begleitest du Julien ein paar Wochen.", "First you go along with Julien for a few weeks.", "B1", { register: "informal" }),
      say("Und wie sieht es mit dem Lohn aus?", "And what about the pay?", "B1"),
      hear("Das entscheide nicht nur ich. Du hörst bis Ende Monat von mir.", "It isn't only me who decides that. You'll hear by the end of the month.", "B1", { register: "informal" }),
      say("Danke. Kann ich das alles auch schriftlich haben?", "Thanks. Can I have all that in writing too?", "B1"),
      hear("Ja, ich schicke es dir. Lies es in Ruhe, bevor du unterschreibst.", "Yes, I'll send it to you. Read it in peace before you sign.", "B1", { register: "informal" }),
      say("Gern. Danke für das Gespräch.", "I will. Thanks for the talk.", "A2"),
    ],
  },
];
