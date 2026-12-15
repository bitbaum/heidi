import type { SituationPack } from "../pack.ts";

/**
 * Moving here, in Zurich German: the module of the `relocation` sector.
 *
 * WHY THESE FOUR. A relocation firm's clients meet the municipality, the bank
 * and the neighbours in the everyday pack, which the page borrows. What they
 * meet on top, in their first weeks, is the apartment viewing, the handover
 * of the apartment, the health insurer's call centre, and the search for a
 * family doctor who still takes new patients.
 *
 * HOW THEY WERE WRITTEN: as the other modules, from the variety pack's own
 * words and structures in the house spelling, every word the course had not
 * written before checked in the Idiotikon register (volume and column on each
 * scene), every line through the gate and the purity check. Not yet read by a
 * native speaker, which `provenance` says and the pages print. (Added
 * 2026-12-01.)
 */
export const MOVING: SituationPack = {
  id: "relocation",
  variety: "gsw-u-sd-chzh",
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * The apartment viewing: the kitchen, the size, the laundry room, the rent
       * and the extra costs, when it is free, the form and the debt-collection
       * extract. Twenty people in the stairwell, and ten minutes each.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * a(n)lāⁿ 3,1403; Chuchi 3,129; grōss 2,803; Chëller 3,203; Betrībiⁿg 14,151;
       * Ūszug 17,534; Kopī 3,405; Ambet 1,242; Besichtigung 7,270. «Balkon»,
       * «Nebechöschte» and «Formular» are written as Zurich says them; the register
       * has no entry under them.
       */
      id: "apartment-viewing",
      reasons: ["moving"],
      beats: [10],
      phrases: [
        { target: "Grüezi, Sie chömed sicher wäge de Wohnig.", bridge: "Guten Tag, Sie kommen sicher wegen der Wohnung.", direction: "hear", source: "idiotikon" },
        { target: "Ja, grüezi. Ich ha mich per Mail gmäldet.", bridge: "Ja, guten Tag. Ich habe mich per Mail gemeldet.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "D Schue chönd Sie aalah.", bridge: "Die Schuhe können Sie anlassen.", direction: "hear", source: "idiotikon" },
        { target: "Das isch d Chuchi, alles nöi.", bridge: "Das ist die Küche, alles neu.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Wie gross isch d Wohnig?", bridge: "Wie gross ist die Wohnung?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Drüüehalb Zimmer und en Balkon.", bridge: "Dreieinhalb Zimmer und ein Balkon.", direction: "hear", source: "idiotikon" },
        { target: "D Waschchuchi isch im Chäller.", bridge: "Die Waschküche ist im Keller.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Was choschtet d Wohnig im Monet?", bridge: "Was kostet die Wohnung im Monat?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Zwölfhundert, plus d Nebechöschte.", bridge: "Zwölfhundert, plus die Nebenkosten.", direction: "hear", source: "idiotikon" },
        { target: "Es händ sich scho vill Lüüt gmäldet.", bridge: "Es haben sich schon viele Leute gemeldet.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ab wänn isch si frei?", bridge: "Ab wann ist sie frei?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Ab em erschte Februar.", bridge: "Ab dem ersten Februar.", direction: "hear", source: "idiotikon" },
        { target: "Sie müend s Formular usfülle.", bridge: "Sie müssen das Formular ausfüllen.", direction: "hear", source: "idiotikon" },
        { target: "Was bruuched Sie no vo mir?", bridge: "Was brauchen Sie noch von mir?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "En Betriibigsuuszug und e Kopie vom Uuswiis.", bridge: "Einen Betreibungsauszug und eine Kopie vom Ausweis.", direction: "hear", source: "idiotikon" },
        { target: "Wo überchum ich de Betriibigsuuszug?", bridge: "Wo bekomme ich den Betreibungsauszug?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Bim Betriibigsamt vo Ihrere Gmeind.", bridge: "Beim Betreibungsamt Ihrer Gemeinde.", direction: "hear", source: "idiotikon" },
        { target: "Guet, ich schick Ihne alles bis morn.", bridge: "Gut, ich schicke Ihnen alles bis morgen.", direction: "say", source: "idiotikon" },
        { target: "Mir mälded eus nöchscht Wuche.", bridge: "Wir melden uns nächste Woche.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Merci für d Bsichtigig.", bridge: "Danke für die Besichtigung.", direction: "say", source: "idiotikon" },
      ],
    },
    {
      /**
       * The handover of the apartment on moving in: room by room, a crack in the
       * bathroom, the keys, the signature, where to register. What is not in the
       * report is yours when you move out.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * Riss 6,1376; chlei(n) 3,650; Schrībeⁿ 9,1492; Schlüssel 9,748;
       * Briefchasteⁿ 3,539; underschrībeⁿ 9,1506; inner(t) 1,295; vierzëheⁿ 17,811;
       * Freud 1,1274. «Heizig» and «Kreisbüro» are not in the register: modern
       * words.
       */
      id: "apartment-handover",
      reasons: ["moving"],
      beats: [10],
      phrases: [
        { target: "Grüezi, mir mached hüt d Übergab vo de Wohnig.", bridge: "Guten Tag, wir machen heute die Übergabe der Wohnung.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Grüezi. Wie lang gaht das öppe?", bridge: "Guten Tag. Wie lange dauert das ungefähr?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Öppe e halbi Stund.", bridge: "Etwa eine halbe Stunde.", direction: "hear", source: "idiotikon" },
        { target: "Mir lueged jedes Zimmer zäme aa.", bridge: "Wir schauen jedes Zimmer zusammen an.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Da im Bad isch e chliine Riss.", bridge: "Hier im Bad ist ein kleiner Riss.", direction: "hear", source: "idiotikon" },
        { target: "Chönd Sie das bitte ufschriibe?", bridge: "Können Sie das bitte aufschreiben?", direction: "say", source: "idiotikon", skill: "clarify" },
        { target: "Ja, das chunt is Protokoll.", bridge: "Ja, das kommt ins Protokoll.", direction: "hear", source: "idiotikon" },
        { target: "Susch isch alles in Ornig.", bridge: "Sonst ist alles in Ordnung.", direction: "hear", source: "idiotikon" },
        { target: "Und d Heizig, wie gaht die?", bridge: "Und die Heizung, wie funktioniert die?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Die gaht vo sälber, Sie müend nüt mache.", bridge: "Die geht von selbst, Sie müssen nichts machen.", direction: "hear", source: "idiotikon" },
        { target: "Da sind drüü Wohnigsschlüssel.", bridge: "Hier sind drei Wohnungsschlüssel.", direction: "hear", source: "idiotikon" },
        { target: "Und eine für de Briefchaschte.", bridge: "Und einer für den Briefkasten.", direction: "hear", source: "idiotikon" },
        { target: "Und de Chäller?", bridge: "Und der Keller?", direction: "say", source: "idiotikon" },
        { target: "Für de Chäller nämed Sie de gliich.", bridge: "Für den Keller nehmen Sie denselben.", direction: "hear", source: "idiotikon" },
        { target: "Bitte underschriibed Sie da.", bridge: "Bitte unterschreiben Sie hier.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Wo mues ich mich aamälde?", bridge: "Wo muss ich mich anmelden?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Bim Kreisbüro, innert vierzäh Täg.", bridge: "Beim Kreisbüro, innert vierzehn Tagen.", direction: "hear", source: "idiotikon" },
        { target: "Guet, das mach ich morn.", bridge: "Gut, das mache ich morgen.", direction: "say", source: "idiotikon" },
        { target: "Vill Freud a de Wohnig!", bridge: "Viel Freude an der Wohnung!", direction: "hear", source: "idiotikon" },
        { target: "Merci vilmal, uf Widerluege.", bridge: "Vielen Dank, auf Wiedersehen.", direction: "say", source: "idiotikon" },
      ],
    },
    {
      /**
       * Calling the health insurer, new in the country: three months to choose,
       * the deductible, the premium, the dentist, an offer by mail. Said fast,
       * in a call centre, with words nobody explained.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * Chund 3,351; verbindeⁿ 4,1352; Underscheid 8,204; Prǟmium 5,606; hōch 2,972;
       * wēni(g) 16,121; sëlteⁿ 7,871; lōneⁿ 3,1293; Zuesatz 7,1565; Arzet 1,496;
       * Përfëkt 4,1547. «Krankekasse», «Franchise», «Offerte» and «gebore» are
       * written as Zurich says them; the register has no entry under them.
       */
      id: "health-insurance",
      reasons: ["moving"],
      beats: [10],
      phrases: [
        { target: "Grüezi, Sie sind mit de Kundeberatig verbunde.", bridge: "Guten Tag, Sie sind mit der Kundenberatung verbunden.", direction: "hear", source: "idiotikon" },
        { target: "Grüezi, ich bi nöi da und bruuch e Krankekasse.", bridge: "Guten Tag, ich bin neu hier und brauche eine Krankenkasse.", direction: "say", source: "idiotikon" },
        { target: "Gärn. Sit wänn wohned Sie da?", bridge: "Gern. Seit wann wohnen Sie hier?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Sit em erschte Novämber.", bridge: "Seit dem ersten November.", direction: "say", source: "idiotikon" },
        { target: "Dänn händ Sie drüü Monet Ziit.", bridge: "Dann haben Sie drei Monate Zeit.", direction: "hear", source: "idiotikon" },
        { target: "Wele Franchise wänd Sie?", bridge: "Welche Franchise möchten Sie?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Was isch de Underschied?", bridge: "Was ist der Unterschied?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Mit ere höche Franchise zaled Sie weniger Prämie.", bridge: "Mit einer hohen Franchise zahlen Sie weniger Prämie.", direction: "hear", source: "idiotikon" },
        { target: "Aber wänn Sie chrank sind, zaled Sie meh sälber.", bridge: "Aber wenn Sie krank sind, zahlen Sie mehr selbst.", direction: "hear", source: "idiotikon" },
        { target: "Ich bi sälte chrank.", bridge: "Ich bin selten krank.", direction: "say", source: "idiotikon" },
        { target: "Dänn lohnt sich di höchscht Franchise.", bridge: "Dann lohnt sich die höchste Franchise.", direction: "hear", source: "idiotikon" },
        { target: "Und de Zahnarzt, isch dä debii?", bridge: "Und der Zahnarzt, ist der dabei?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Nei, für dä bruuched Sie e Zuesatzversicherig.", bridge: "Nein, für den brauchen Sie eine Zusatzversicherung.", direction: "hear", source: "idiotikon" },
        { target: "Chönd Sie mir e Offerte schicke?", bridge: "Können Sie mir eine Offerte schicken?", direction: "say", source: "idiotikon" },
        { target: "Sicher. Wie isch Ihri Adrässe?", bridge: "Sicher. Wie ist Ihre Adresse?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich schick si Ihne per Mail.", bridge: "Ich schicke sie Ihnen per Mail.", direction: "say", source: "idiotikon" },
        { target: "Und wänn sind Sie gebore?", bridge: "Und wann sind Sie geboren?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Das schriib ich Ihne au is Mail.", bridge: "Das schreibe ich Ihnen auch ins Mail.", direction: "say", source: "idiotikon" },
        { target: "Perfekt, Sie überchömed d Offerte morn.", bridge: "Perfekt, Sie bekommen die Offerte morgen.", direction: "hear", source: "idiotikon" },
        { target: "Händ Sie susch no Frage?", bridge: "Haben Sie sonst noch Fragen?", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * Finding a family doctor: a practice that is full, the waiting list,
       * another practice, the first appointment and the form. Two calls, and the
       * second one is the one that works.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * voll 1,779; sätzeⁿ 7,1601; ander 1,302; Gruppeⁿ 2,791; chenneⁿ 3,312 (the
       * older form; the line writes «kenne», heard in Zurich today). «Praxis»,
       * «Patiänt», «Permanence», «Warteliste» and «Tipp» are modern words.
       */
      id: "new-doctor",
      reasons: ["moving"],
      beats: [10],
      phrases: [
        { target: "Grüezi, nämed Sie no nöi Patiänte?", bridge: "Guten Tag, nehmen Sie noch neue Patienten?", direction: "say", source: "idiotikon" },
        { target: "Leider sind mir im Momänt voll.", bridge: "Leider sind wir im Moment voll.", direction: "hear", source: "idiotikon" },
        { target: "Sie chönd sich uf d Warteliste setze.", bridge: "Sie können sich auf die Warteliste setzen.", direction: "hear", source: "idiotikon" },
        { target: "Wie lang mues ich öppe warte?", bridge: "Wie lange muss ich ungefähr warten?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Das chan es paar Monet gah.", bridge: "Das kann ein paar Monate dauern.", direction: "hear", source: "idiotikon" },
        { target: "Das isch mir z lang. Kenned Sie e anderi Praxis?", bridge: "Das ist mir zu lang. Kennen Sie eine andere Praxis?", direction: "say", source: "idiotikon" },
        { target: "D Gruppepraxis am Bahnhof nimmt no Lüüt.", bridge: "Die Gruppenpraxis am Bahnhof nimmt noch Leute.", direction: "hear", source: "idiotikon" },
        { target: "Oder Sie gönd i d Permanence.", bridge: "Oder Sie gehen in die Permanence.", direction: "hear", source: "idiotikon" },
        { target: "Merci für de Tipp.", bridge: "Danke für den Tipp.", direction: "say", source: "idiotikon" },
        { target: "Gärn gscheh. Uf Widerhöre.", bridge: "Gern geschehen. Auf Wiederhören.", direction: "hear", source: "idiotikon" },
        { target: "Gruppepraxis Bahnhof, guete Tag.", bridge: "Gruppenpraxis Bahnhof, guten Tag.", direction: "hear", source: "idiotikon" },
        { target: "Grüezi, ich hett gärn en Termin für e Kontrolle.", bridge: "Guten Tag, ich hätte gern einen Termin für eine Kontrolle.", direction: "say", grammar: "subjunctive", source: "idiotikon" },
        { target: "Sind Sie scho bi eus gsi?", bridge: "Sind Sie schon bei uns gewesen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Nei, ich bi nöi da.", bridge: "Nein, ich bin neu hier.", direction: "say", source: "idiotikon" },
        { target: "Dänn bringed Sie bitte d Versicherigscharte mit.", bridge: "Dann bringen Sie bitte die Versicherungskarte mit.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Am Zischtig am nüüni hetted mir öppis frei.", bridge: "Am Dienstag um neun hätten wir etwas frei.", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Das passt mir guet.", bridge: "Das passt mir gut.", direction: "say", source: "idiotikon" },
        { target: "Chömed Sie bitte zäh Minute früener.", bridge: "Kommen Sie bitte zehn Minuten früher.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Sie müend no es Formular usfülle.", bridge: "Sie müssen noch ein Formular ausfüllen.", direction: "hear", source: "idiotikon" },
        { target: "Mach ich, bis am Zischtig.", bridge: "Mache ich, bis Dienstag.", direction: "say", source: "idiotikon" },
      ],
    },
  ],
};
