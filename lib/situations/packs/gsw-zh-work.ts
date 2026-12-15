import type { SituationPack } from "../pack.ts";

/**
 * International teams at work, in Zurich German: the module of the
 * `employers` sector.
 *
 * WHY THESE FOUR. The everyday pack already has the office, small talk,
 * the apéro and the indirect no (`sectors.ts` borrows them). What an
 * employer's people meet on top is the meeting that slides into dialect, the
 * coffee break where a newcomer is let in or not, the phone that cannot see
 * you are new, and the yearly review.
 *
 * HOW THEY WERE WRITTEN: as the care and hospital lines, from the variety
 * pack's own words and structures in the house spelling, every word the
 * course had not written before checked in the Idiotikon register (volume and
 * column on each scene), every line through the gate and the purity check.
 * Not yet read by a native speaker, which `provenance` says and the pages
 * print. (Added 2026-12-01.)
 */
export const WORK: SituationPack = {
  id: "employers",
  variety: "gsw-u-sd-chzh",
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * A team meeting: the agenda, who takes what, by when, a disagreement said
       * politely, and the minutes. Meetings start in Standard German or English
       * and slide into dialect as soon as it matters.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * Punkt 4,1391; Schluss 9,741; ī(n)verstandeⁿ 11,678; erchlären 3,685;
       * Chund 3,351; Tërmīn 13,1608; Passeⁿ 4,1659; Protokoll 5,994.
       * «Projekt» is not in the register: a modern word, written as in Swiss
       * Standard German.
       */
      id: "team-meeting",
      reasons: ["work"],
      beats: [10],
      phrases: [
        { target: "Guete Morge zäme, fanged mir aa?", bridge: "Guten Morgen zusammen, fangen wir an?", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Hüt händ mir drüü Pünkt.", bridge: "Heute haben wir drei Punkte.", direction: "hear", source: "idiotikon" },
        { target: "Guete Morge. Ich ha no e Frag zum Projekt.", bridge: "Guten Morgen. Ich habe noch eine Frage zum Projekt.", direction: "say", source: "idiotikon" },
        { target: "Gärn, am Schluss händ mir Ziit.", bridge: "Gern, am Schluss haben wir Zeit.", direction: "hear", source: "idiotikon" },
        { target: "Wer chönnt das überneh?", bridge: "Wer könnte das übernehmen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Das chan ich mache.", bridge: "Das kann ich machen.", direction: "say", source: "idiotikon" },
        { target: "Bis wänn wär das fertig?", bridge: "Bis wann wäre das fertig?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Bis am Friitig, wänn alles guet gaht.", bridge: "Bis Freitag, wenn alles gut geht.", direction: "say", source: "idiotikon" },
        { target: "Das passt. Isch das für alli i Ornig?", bridge: "Das passt. Ist das für alle in Ordnung?", direction: "hear", source: "idiotikon" },
        { target: "Ich bi nöd ganz iiverstande.", bridge: "Ich bin nicht ganz einverstanden.", direction: "hear", source: "idiotikon" },
        { target: "Chönd Sie das no emal erchläre?", bridge: "Können Sie das noch einmal erklären?", direction: "say", source: "idiotikon", skill: "clarify" },
        { target: "Klar. Mir müend de Termin verschiebe.", bridge: "Klar. Wir müssen den Termin verschieben.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "De Chund wott s früener ha.", bridge: "Der Kunde will es früher haben.", direction: "hear", source: "idiotikon" },
        { target: "Dänn bruuched mir meh Lüüt.", bridge: "Dann brauchen wir mehr Leute.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Das lueged mir nachher aa.", bridge: "Das schauen wir nachher an.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich schicke s Protokoll am Namittag.", bridge: "Ich schicke das Protokoll am Nachmittag.", direction: "say", source: "idiotikon" },
        { target: "Merci, das wär super.", bridge: "Danke, das wäre super.", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Git s susch no öppis?", bridge: "Gibt es sonst noch etwas?", direction: "hear", source: "idiotikon" },
        { target: "Nei, vo mir us nöd.", bridge: "Nein, von mir aus nicht.", direction: "say", source: "idiotikon" },
        { target: "Guet, dänn höred mir uf.", bridge: "Gut, dann hören wir auf.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
      ],
    },
    {
      /**
       * The coffee break: the weekend, a colleague who is leaving, the bad
       * coffee, lunch together. Nothing in it is work, and it is where a new
       * colleague is let in or not.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * Bërg 4,1550; schiffeⁿ 8,373; würkli(ch) 16,1487; wuhiⁿ 2,1325;
       * Abscheid 8,196; grūsig 2,808; Maschine(n) 4,502; Butzeⁿ 4,2003;
       * vorhër 2,1562; Sitzi(n)g 7,1785. «Konkurränz» and «Apero» are not in
       * the register: modern words, written as Zurich says them.
       */
      id: "coffee-break",
      reasons: ["work"],
      beats: [10],
      phrases: [
        { target: "Chunnsch au en Kafi go neh?", bridge: "Kommst du auch einen Kaffee trinken?", direction: "hear", source: "idiotikon" },
        { target: "Gärn, ich bruuch eine.", bridge: "Gern, ich brauche einen.", direction: "say", source: "idiotikon" },
        { target: "Wie isch dis Wuchenend gsi?", bridge: "Wie war dein Wochenende?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Schön, mir sind i de Bärge gsi.", bridge: "Schön, wir waren in den Bergen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ah, wo dänn?", bridge: "Ah, wo denn?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Gar nöd wiit, im Glarnerland.", bridge: "Gar nicht weit, im Glarnerland.", direction: "say", source: "idiotikon" },
        { target: "Ich bi nur deheim gsi, es hät gschiffet.", bridge: "Ich war nur zu Hause, es hat geregnet.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Häsch ghört? De Marco gaht.", bridge: "Hast du gehört? Marco geht.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Würkli? Wohi dänn?", bridge: "Wirklich? Wohin denn?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Zu de Konkurränz, dänk.", bridge: "Zur Konkurrenz, nehme ich an.", direction: "hear", source: "idiotikon" },
        { target: "Mir mached am Friitig en Abschiedsapero.", bridge: "Wir machen am Freitag einen Abschiedsapéro.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Da bi ich debii.", bridge: "Da bin ich dabei.", direction: "say", source: "idiotikon" },
        { target: "Lueg, es hät no Gipfeli.", bridge: "Schau, es hat noch Gipfeli.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Merci, die nimm ich gärn.", bridge: "Danke, die nehme ich gern.", direction: "say", source: "idiotikon" },
        { target: "De Kafi isch hüt wider grusig.", bridge: "Der Kaffee ist heute wieder grässlich.", direction: "hear", source: "idiotikon" },
        { target: "D Maschine sött mer emal putze.", bridge: "Die Maschine sollte man einmal putzen.", direction: "say", grammar: "subjunctive", source: "idiotikon" },
        { target: "Gömmer zäme go Zmittag ässe?", bridge: "Gehen wir zusammen zu Mittag essen?", direction: "hear", source: "idiotikon" },
        { target: "Ja gärn, am zwölfi?", bridge: "Ja gern, um zwölf?", direction: "say", source: "idiotikon" },
        { target: "Lieber am halbi eis, vorher han ich e Sitzig.", bridge: "Lieber um halb eins, vorher habe ich eine Sitzung.", direction: "hear", source: "idiotikon" },
        { target: "Guet, dänn bis spööter.", bridge: "Gut, dann bis später.", direction: "say", source: "idiotikon" },
      ],
    },
    {
      /**
       * The phone at the office: putting a call through, someone in a meeting, a
       * message to pass on, a name spelled. On the phone nobody can see you are
       * new, and nobody slows down.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * firmeⁿ 1,1015; verbindeⁿ 4,1352; erreicheⁿ 6,1140; ūsrichteⁿ 6,416;
       * Rëchniⁿg 6,128; überchoⁿ 3,271; Nummereⁿ 3,1266. «sobald» and the
       * month's name are written as in Swiss Standard German.
       */
      id: "office-phone",
      reasons: ["work"],
      beats: [10],
      phrases: [
        { target: "Grüezi, Firma Keller, was chan ich für Sie tue?", bridge: "Guten Tag, Firma Keller, was kann ich für Sie tun?", direction: "say", source: "idiotikon" },
        { target: "Grüezi, ich hett gärn de Herr Huber.", bridge: "Guten Tag, ich hätte gern Herrn Huber.", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Momänt, ich verbinde Sie.", bridge: "Einen Moment, ich verbinde Sie.", direction: "say", source: "idiotikon" },
        { target: "Merci vilmal.", bridge: "Vielen Dank.", direction: "hear", source: "idiotikon" },
        { target: "De Herr Huber isch leider grad i de Sitzig.", bridge: "Herr Huber ist leider gerade in der Sitzung.", direction: "say", source: "idiotikon" },
        { target: "Wänn isch er wider erriichbar?", bridge: "Wann ist er wieder erreichbar?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Am Namittag, so ab zwei.", bridge: "Am Nachmittag, so ab zwei Uhr.", direction: "say", source: "idiotikon" },
        { target: "Chönd Sie em öppis uusrichte?", bridge: "Können Sie ihm etwas ausrichten?", direction: "hear", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Sicher, um was gaht s?", bridge: "Sicher, worum geht es?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Es gaht um d Rächnig vom Novämber.", bridge: "Es geht um die Rechnung vom November.", direction: "hear", source: "idiotikon" },
        { target: "Mir händ si zweimal übercho.", bridge: "Wir haben sie zweimal bekommen.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich schriib mer das uf.", bridge: "Ich schreibe mir das auf.", direction: "say", source: "idiotikon" },
        { target: "Min Name isch Brunner, mit zwei n.", bridge: "Mein Name ist Brunner, mit zwei n.", direction: "hear", source: "idiotikon" },
        { target: "Und Ihri Nummere?", bridge: "Und Ihre Nummer?", direction: "say", source: "idiotikon" },
        { target: "Er hät mini Nummere scho.", bridge: "Er hat meine Nummer schon.", direction: "hear", source: "idiotikon" },
        { target: "Guet, er lütet Ihne zrugg.", bridge: "Gut, er ruft Sie zurück.", direction: "say", source: "idiotikon" },
        { target: "Hüt no, wänn s gaht.", bridge: "Heute noch, wenn es geht.", direction: "hear", source: "idiotikon" },
        { target: "Ich säg s em, sobald er da isch.", bridge: "Ich sage es ihm, sobald er da ist.", direction: "say", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Merci, uf Widerhöre.", bridge: "Danke, auf Wiederhören.", direction: "hear", source: "idiotikon" },
        { target: "Uf Widerhöre.", bridge: "Auf Wiederhören.", direction: "say", source: "idiotikon" },
      ],
    },
    {
      /**
       * The yearly review with the boss: how it is going, where it is hard,
       * goals, a course, holidays. Said kindly, and decisive for the year.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * Platz 5,253; freueⁿ 1,1254; ī(n)schaffeⁿ 8,334; Dialëkt 12,33;
       * Verantwortiⁿg 16,1700; toll 12,1656; Feri 1,917; Plāneⁿ 5,106;
       * Juli 3,40; Halb 2,1161; erreicheⁿ 6,1140. «Team» and «Kurs» are written as
       * Zurich says them; the register's entries for them are other words.
       */
      id: "review-talk",
      reasons: ["work"],
      beats: [10],
      phrases: [
        { target: "Nämed Sie Platz.", bridge: "Nehmen Sie Platz.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Wie gfallt s Ihne bi eus?", bridge: "Wie gefällt es Ihnen bei uns?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Sehr guet, s Team isch super.", bridge: "Sehr gut, das Team ist super.", direction: "say", source: "idiotikon" },
        { target: "Das freut mich z ghöre.", bridge: "Das freut mich zu hören.", direction: "hear", source: "idiotikon" },
        { target: "Sie händ sich schnäll iigschaffet.", bridge: "Sie haben sich schnell eingearbeitet.", direction: "hear", source: "idiotikon" },
        { target: "Merci, d Kollege händ mer vill ghulfe.", bridge: "Danke, die Kollegen haben mir viel geholfen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Wo gsehnd Sie no Problem?", bridge: "Wo sehen Sie noch Probleme?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Mängisch verstah ich d Sitzige nöd.", bridge: "Manchmal verstehe ich die Sitzungen nicht.", direction: "say", source: "idiotikon" },
        { target: "Wil mir Dialäkt reded, gäll?", bridge: "Weil wir Dialekt reden, nicht wahr?", direction: "hear", source: "idiotikon" },
        { target: "Ja, wänn s schnäll gaht.", bridge: "Ja, wenn es schnell geht.", direction: "say", source: "idiotikon" },
        { target: "Säged Sie s eifach, mir chönd au langsamer rede.", bridge: "Sagen Sie es einfach, wir können auch langsamer reden.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Was wänd Sie im nöchschte Jahr erreiche?", bridge: "Was möchten Sie im nächsten Jahr erreichen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich möcht meh Verantwortig überneh.", bridge: "Ich möchte mehr Verantwortung übernehmen.", direction: "say", source: "idiotikon" },
        { target: "Das ghör ich gärn.", bridge: "Das höre ich gern.", direction: "hear", source: "idiotikon" },
        { target: "Mir chönnted Ihne en Kurs zale.", bridge: "Wir könnten Ihnen einen Kurs bezahlen.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Das wär toll, merci.", bridge: "Das wäre toll, danke.", direction: "say", grammar: "subjunctive", source: "idiotikon" },
        { target: "Und d Ferie? Händ Sie scho plant?", bridge: "Und die Ferien? Haben Sie schon geplant?", direction: "hear", source: "idiotikon" },
        { target: "Ich möcht im Juli zwei Wuche gah.", bridge: "Ich möchte im Juli zwei Wochen gehen.", direction: "say", source: "idiotikon" },
        { target: "Schriibed Sie s bitte in Ferieplan.", bridge: "Schreiben Sie es bitte in den Ferienplan.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Guet, dänn gseh mer eus i eme halbe Jahr wider.", bridge: "Gut, dann sehen wir uns in einem halben Jahr wieder.", direction: "hear", source: "idiotikon" },
      ],
    },
  ],
};
