import type { SituationPack } from "../pack.ts";

/**
 * Hospitals, in Zurich German: the module of the `hospitals` sector.
 *
 * WHY THESE FOUR. The care pack already has pain, the doctor's round, the
 * medication round and relatives on the phone, and the hospital module
 * borrows them (`sectors.ts`). What a hospital has that a care home does not
 * is the door people come in by and the door they leave by: the emergency
 * department, admission to a ward, discharge. And the talk between colleagues
 * that decides a shift: swapping a day, a coffee, who goes when a bell rings.
 *
 * HOW THEY WERE WRITTEN, the same way as the care lines: ordinary sentences
 * of the job, in the house spelling, from the variety pack's own vocabulary
 * and structures; every word the course had not written before checked in
 * the Idiotikon register, its volume and column noted on the scene; every
 * line through the gate and the purity check by the contract test. Not
 * transcribed from a ward, not a phrasebook, and not yet read by a native
 * speaker, which `provenance` says and the pages print.
 *
 * WHAT IS DELIBERATELY ABSENT, as in care: no diagnosis, no dosage, no
 * clinical instruction. Heidi teaches the language around the work; the
 * judgement belongs to the person doing it.
 *
 * (Added 2026-12-01, owner: "before we start recording those things, we need
 * to actually write them.")
 */
export const HOSPITAL: SituationPack = {
  id: "hospitals",
  variety: "gsw-u-sd-chzh",
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * The emergency department: what happened, where it hurts, since when,
       * the card, the wait. The patient is frightened and speaks the language
       * of home; the person at the desk has a minute.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * passiereⁿ 4,1659; rutscheⁿ 6,1856; g(e)schwelleⁿ 9,1821; bewegeⁿ 15,714;
       * schlëcht 9,46; Versicheriⁿg 7,183; Charteⁿ 3,488; Täscheⁿ 13,1858;
       * fast 1,1111; laufeⁿ 3,1120; tanggeⁿ 13,602; vorbī 4,907.
       * «allergisch» is not in the register: a modern word, written as in
       * Swiss Standard German.
       */
      id: "emergency",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Grüezi, was isch passiert?", bridge: "Guten Tag, was ist passiert?", direction: "say", source: "idiotikon" },
        { target: "Ich bi uf de Stäge usgrutscht.", bridge: "Ich bin auf der Treppe ausgerutscht.", direction: "hear", source: "idiotikon" },
        { target: "Jetzt chan ich fascht nüme lauffe.", bridge: "Jetzt kann ich fast nicht mehr gehen.", direction: "hear", source: "idiotikon" },
        { target: "Wo tuet s Ihne weh?", bridge: "Wo tut es Ihnen weh?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Da am Fuess. Er isch ganz gschwulle.", bridge: "Hier am Fuss. Er ist ganz geschwollen.", direction: "hear", source: "idiotikon" },
        { target: "Sit wänn händ Sie die Schmerze?", bridge: "Seit wann haben Sie diese Schmerzen?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Sit geschter am Aabig.", bridge: "Seit gestern Abend.", direction: "hear", source: "idiotikon" },
        { target: "Ich han tänkt, es gaht vo sälber verbi.", bridge: "Ich habe gedacht, es geht von selbst vorbei.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Chönd Sie de Fuess bewege?", bridge: "Können Sie den Fuss bewegen?", direction: "say", source: "idiotikon" },
        { target: "Nur ächli, susch tuet s z fescht weh.", bridge: "Nur ein bisschen, sonst tut es zu stark weh.", direction: "hear", source: "idiotikon" },
        { target: "Händ Sie Ihri Versicherigscharte debii?", bridge: "Haben Sie Ihre Versicherungskarte dabei?", direction: "say", source: "idiotikon" },
        { target: "Ja, si isch i de Täsche.", bridge: "Ja, sie ist in der Tasche.", direction: "hear", source: "idiotikon" },
        { target: "Sind Sie uf öppis allergisch?", bridge: "Sind Sie auf etwas allergisch?", direction: "say", source: "idiotikon" },
        { target: "Nöd dass ich wüsst.", bridge: "Nicht dass ich wüsste.", direction: "hear", source: "idiotikon" },
        { target: "Mues ich lang warte?", bridge: "Muss ich lange warten?", direction: "hear", source: "idiotikon" },
        { target: "Sie müend leider ächli warte.", bridge: "Sie müssen leider etwas warten.", direction: "say", source: "idiotikon" },
        { target: "Wie lang gaht s öppe?", bridge: "Wie lange dauert es ungefähr?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich chan s nöd gnau säge, villicht e Stund.", bridge: "Ich kann es nicht genau sagen, vielleicht eine Stunde.", direction: "say", source: "idiotikon" },
        { target: "Mini Frau chunt grad no.", bridge: "Meine Frau kommt gleich noch.", direction: "hear", source: "idiotikon" },
        { target: "Bitte mälded Sie sich, wänn s schlächter wird.", bridge: "Bitte melden Sie sich, wenn es schlimmer wird.", direction: "say", source: "idiotikon" },
      ],
    },
    {
      /**
       * Admission to a ward: the room, the cupboard, the bell, the first
       * measurement, and the question everybody asks before an operation,
       * whether they may still eat.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * zueständig 11,1034; Fënster 1,871; Schrank 9,1630; Sach 7,97; Werd 16,1299;
       * mësse(n) 4,450; Bluet 5,219; Druck 1,603; hōch 2,972; nüechter 4,664;
       * Glogg(eⁿ) 2,609; lūt 3,1505. «Handy» is not in the register: a modern word,
       * written as in Swiss Standard German.
       */
      id: "admission",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Grüezi, ich bi hüt für Sie zueständig.", bridge: "Guten Tag, ich bin heute für Sie zuständig.", direction: "say", source: "idiotikon" },
        { target: "Grüezi. Wo isch mis Zimmer?", bridge: "Guten Tag. Wo ist mein Zimmer?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Sie sind im Zimmer zwölf, am Fänschter.", bridge: "Sie sind im Zimmer zwölf, am Fenster.", direction: "say", source: "idiotikon" },
        { target: "Isch no öpper anders im Zimmer?", bridge: "Ist noch jemand anders im Zimmer?", direction: "hear", source: "idiotikon" },
        { target: "Ich schlafe nöd guet, wänn s lut isch.", bridge: "Ich schlafe nicht gut, wenn es laut ist.", direction: "hear", source: "idiotikon" },
        { target: "Dörf ich mini Sache i de Schrank tue?", bridge: "Darf ich meine Sachen in den Schrank tun?", direction: "hear", source: "idiotikon" },
        { target: "Ja, aber Wertsache bitte nöd im Zimmer lah.", bridge: "Ja, aber Wertsachen bitte nicht im Zimmer lassen.", direction: "say", source: "idiotikon" },
        { target: "Ich ha nur s Handy debii.", bridge: "Ich habe nur das Handy dabei.", direction: "hear", source: "idiotikon" },
        { target: "Mir mässed jetzt no de Bluetdruck.", bridge: "Wir messen jetzt noch den Blutdruck.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Isch er z höch?", bridge: "Ist er zu hoch?", direction: "hear", source: "idiotikon" },
        { target: "Nei, er isch guet.", bridge: "Nein, er ist gut.", direction: "say", source: "idiotikon" },
        { target: "Wänn chunt de Dokter?", bridge: "Wann kommt der Arzt?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Am Namittag, nach em Zmittag.", bridge: "Am Nachmittag, nach dem Mittagessen.", direction: "say", source: "idiotikon" },
        { target: "Dörf ich hüt no öppis ässe?", bridge: "Darf ich heute noch etwas essen?", direction: "hear", source: "idiotikon" },
        { target: "Ab zwölfi znacht müend Sie nüechter si.", bridge: "Ab Mitternacht müssen Sie nüchtern sein.", direction: "say", source: "idiotikon" },
        { target: "Und Wasser trinke?", bridge: "Und Wasser trinken?", direction: "hear", source: "idiotikon" },
        { target: "Wasser scho, bis am sächsi am Morge.", bridge: "Wasser schon, bis sechs Uhr am Morgen.", direction: "say", source: "idiotikon" },
        { target: "Mit dere Glogge chan ich lüte, gäll?", bridge: "Mit dieser Glocke kann ich läuten, nicht wahr?", direction: "hear", source: "idiotikon" },
        { target: "Ja, und dänn chunt öpper.", bridge: "Ja, und dann kommt jemand.", direction: "say", source: "idiotikon" },
        { target: "Merci, Sie sind sehr nett.", bridge: "Danke, Sie sind sehr nett.", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * Discharge: going home, the medicines, the check-up, the certificate
       * for work, and what to do if it gets worse. Said once, and the one
       * conversation the patient has to remember afterwards.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * So(n) 7,1086; Tërmīn 13,1608; Blatt 5,179; Hūs 2,1700; Arzet 1,496;
       * Zǖgnis 17,661; endli(ch) 1,317; warteⁿ 16,1590; fërdig 1,1019; hi(n) 2,1316.
       * «Kontrolle» is not in the register: a modern word,
       * written as in Swiss Standard German.
       */
      id: "discharge",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Hüt dörfed Sie hei.", bridge: "Heute dürfen Sie nach Hause.", direction: "say", source: "idiotikon" },
        { target: "Ändlich! Uf das han ich gwartet.", bridge: "Endlich! Darauf habe ich gewartet.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Wer chunt mich go abhole?", bridge: "Wer kommt mich abholen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ihre Sohn chunt am zwei.", bridge: "Ihr Sohn kommt um zwei.", direction: "say", source: "idiotikon" },
        { target: "Da sind Ihri Tablette für deheim.", bridge: "Hier sind Ihre Tabletten für zu Hause.", direction: "say", source: "idiotikon" },
        { target: "Wie mängisch mues ich die neh?", bridge: "Wie oft muss ich die nehmen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Am Morge und am Aabig eini.", bridge: "Am Morgen und am Abend eine.", direction: "say", source: "idiotikon" },
        { target: "Au am Wuchenend?", bridge: "Auch am Wochenende?", direction: "hear", source: "idiotikon" },
        { target: "Ja, jede Tag, bis si fertig sind.", bridge: "Ja, jeden Tag, bis sie aufgebraucht sind.", direction: "say", source: "idiotikon" },
        { target: "Mues ich no emal cho?", bridge: "Muss ich noch einmal kommen?", direction: "hear", source: "idiotikon" },
        { target: "Ja, in zwei Wuche zur Kontrolle.", bridge: "Ja, in zwei Wochen zur Kontrolle.", direction: "say", source: "idiotikon" },
        { target: "Wo mues ich dänn hi?", bridge: "Wohin muss ich dann?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "De Termin staht uf dem Blatt.", bridge: "Der Termin steht auf diesem Blatt.", direction: "say", source: "idiotikon" },
        { target: "Und wänn s wider schlächter wird?", bridge: "Und wenn es wieder schlimmer wird?", direction: "hear", source: "idiotikon" },
        { target: "Dänn lüted Sie em Huusarzt aa.", bridge: "Dann rufen Sie den Hausarzt an.", direction: "say", source: "idiotikon" },
        { target: "Dörf ich wider go schaffe?", bridge: "Darf ich wieder arbeiten gehen?", direction: "hear", source: "idiotikon" },
        { target: "Die erscht Wuche no nöd.", bridge: "Die erste Woche noch nicht.", direction: "say", source: "idiotikon" },
        { target: "Bruuch ich es Zügnis für de Chef?", bridge: "Brauche ich ein Zeugnis für den Chef?", direction: "hear", source: "idiotikon" },
        { target: "S Arztzügnis gib ich Ihne grad mit.", bridge: "Das Arztzeugnis gebe ich Ihnen gleich mit.", direction: "say", source: "idiotikon" },
        { target: "Merci vilmal für alles.", bridge: "Vielen Dank für alles.", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * Between colleagues: swapping a day, the rota, a quick coffee, a bell
       * that rings again, the handover. Nobody slows down for a new colleague
       * here, and this is the talk that decides whether one belongs.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * springeⁿ 10,885; schuldig 8,661; Dienst 13,740; Plan 5,105; hangeⁿ 2,1441;
       * sträng 11,2292; Übergāb 2,53; Ī(n)tritt 14,1519; letst 3,1467; vergësseⁿ 2,454;
       * Protokoll 5,994; Chind 3,336. «kenne»: the register has the older chenneⁿ
       * 3,312; the line writes the form heard in Zurich today. «Pause» as in Swiss
       * Standard German (the register's Bauseⁿ 4,1666 is another word).
       */
      id: "shift-colleagues",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Chasch du am Samschtig für mich iispringe?", bridge: "Kannst du am Samstag für mich einspringen?", direction: "hear", source: "idiotikon" },
        { target: "Ich mues mit em Chind zum Dokter.", bridge: "Ich muss mit dem Kind zum Arzt.", direction: "hear", source: "idiotikon" },
        { target: "Am Samschtig han ich frei, das gaht.", bridge: "Am Samstag habe ich frei, das geht.", direction: "say", source: "idiotikon" },
        { target: "Super, ich bi dir öppis schuldig.", bridge: "Super, ich bin dir etwas schuldig.", direction: "hear", source: "idiotikon" },
        { target: "De Dienstplan hangt im Büro.", bridge: "Der Dienstplan hängt im Büro.", direction: "hear", source: "idiotikon" },
        { target: "Wer hät hüt Nachtdienst?", bridge: "Wer hat heute Nachtdienst?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "D Sandra und ich.", bridge: "Sandra und ich.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Gömmer schnäll en Kafi neh?", bridge: "Gehen wir schnell einen Kaffee trinken?", direction: "hear", source: "idiotikon" },
        { target: "Gärn, aber nur füf Minute.", bridge: "Gern, aber nur fünf Minuten.", direction: "say", source: "idiotikon" },
        { target: "Wie isch es geschter gsi?", bridge: "Wie war es gestern?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Streng, mir sind z wenig Lüüt gsi.", bridge: "Streng, wir waren zu wenig Leute.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Das kenn ich, letscht Wuche au.", bridge: "Das kenne ich, letzte Woche auch.", direction: "hear", source: "idiotikon" },
        { target: "S Zimmer vier lütet scho wider.", bridge: "Zimmer vier läutet schon wieder.", direction: "hear", source: "idiotikon" },
        { target: "Ich gang grad.", bridge: "Ich gehe gleich.", direction: "say", source: "idiotikon" },
        { target: "Chasch du mir bi de Übergab hälfe?", bridge: "Kannst du mir bei der Übergabe helfen?", direction: "hear", source: "idiotikon" },
        { target: "Klar, ich chume nach de Pause.", bridge: "Klar, ich komme nach der Pause.", direction: "say", source: "idiotikon" },
        { target: "Mir händ hüt drüü Iitritt.", bridge: "Wir haben heute drei Eintritte.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Dänn fanged mir am beschte grad aa.", bridge: "Dann fangen wir am besten gleich an.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Und vergiss nöd, s Protokoll z schriibe.", bridge: "Und vergiss nicht, das Protokoll zu schreiben.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Ich tänk dra, merci.", bridge: "Ich denke daran, danke.", direction: "say", source: "idiotikon" },
      ],
    },
  ],
};
