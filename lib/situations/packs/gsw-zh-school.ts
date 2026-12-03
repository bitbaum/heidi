import type { SituationPack } from "../pack.ts";

/**
 * Schools and kindergartens, in Zurich German: the module of the `schools`
 * sector, from the parents' side.
 *
 * WHY THESE FOUR. Kindergarten in the canton of Zurich is held in dialect,
 * and a parent meets the school at four doors: the pickup, the parents'
 * evening, the phone call at a quarter to eight, and the playground. The
 * everyday pack's «school-parents» is the fifth, and the page borrows it.
 *
 * HOW THEY WERE WRITTEN: as the care, hospital and work lines, from the
 * variety pack's own words and structures in the house spelling, every word
 * the course had not written before checked in the Idiotikon register
 * (volume and column on each scene), every line through the gate and the
 * purity check. Not yet read by a native speaker, which `provenance` says
 * and the pages print. (Added 2026-12-01.)
 */
export const SCHOOL: SituationPack = {
  id: "schools",
  variety: "gsw-u-sd-chzh",
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * Picking up from kindergarten: how the day was, the tears in the morning,
       * tomorrow's walk in the woods and what to pack. Said at the door in two
       * minutes, with the next parent waiting.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * maleⁿ 4,168; Wald 15,1467; Reg(eⁿ) 6,733; Chleid 3,623; Stifel 10,1445;
       * Gummi 3,290; Bild 4,1197; frō 1,1270; abzieheⁿ 17,946; Mamma 4,225
       * («Mami», its pet form). «vermisst» is not in the register: written as in
       * Swiss Standard German.
       */
      id: "kindergarten-pickup",
      reasons: ["family"],
      beats: [10],
      phrases: [
        { target: "Grüezi, Sie chömed d Lea go abhole?", bridge: "Guten Tag, Sie kommen Lea abholen?", direction: "hear", source: "idiotikon" },
        { target: "Ja, grüezi. Wie isch es hüt gsi?", bridge: "Ja, guten Tag. Wie war es heute?", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Guet, si hät vill gspilt.", bridge: "Gut, sie hat viel gespielt.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Am Morge hät si ächli gweint.", bridge: "Am Morgen hat sie ein bisschen geweint.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Wäge was dänn?", bridge: "Weshalb denn?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Si hät s Mami vermisst, das isch normal.", bridge: "Sie hat die Mama vermisst, das ist normal.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Nach em Znüni isch es besser gsi.", bridge: "Nach dem Znüni ist es besser gewesen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Merci, dänn bi ich froh.", bridge: "Danke, dann bin ich froh.", direction: "say", source: "idiotikon" },
        { target: "Morn gömmer in Wald.", bridge: "Morgen gehen wir in den Wald.", direction: "hear", source: "idiotikon" },
        { target: "Bitte gänd Sie ere Rägechleider mit.", bridge: "Bitte geben Sie ihr Regenkleider mit.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Mues si au Stifel ha?", bridge: "Muss sie auch Stiefel haben?", direction: "say", source: "idiotikon" },
        { target: "Ja, Gummistifel, wänn si hät.", bridge: "Ja, Gummistiefel, wenn sie hat.", direction: "hear", source: "idiotikon" },
        { target: "Und e Znünitäsche mit öppis z trinke.", bridge: "Und eine Znünitasche mit etwas zu trinken.", direction: "hear", source: "idiotikon" },
        { target: "Wänn chömed ihr zrugg?", bridge: "Wann kommt ihr zurück?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Am Mittag sind mir wider da.", bridge: "Am Mittag sind wir wieder da.", direction: "hear", source: "idiotikon" },
        { target: "D Lea hät Ihne es Bild gmalt.", bridge: "Lea hat Ihnen ein Bild gemalt.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Oh, wie schön! Merci, Lea.", bridge: "Oh, wie schön! Danke, Lea.", direction: "say", source: "idiotikon" },
        { target: "Si mues no d Finke abzieh.", bridge: "Sie muss noch die Hausschuhe ausziehen.", direction: "hear", source: "idiotikon" },
        { target: "Mir warted gärn.", bridge: "Wir warten gern.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Tschau Lea, bis morn!", bridge: "Tschüss Lea, bis morgen!", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * The parents' evening: the teacher, homework, the class camp and what it
       * costs, how to reach the school, a child who speaks no German at home.
       * Said to twenty parents at once, nobody slows down for one.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * willkomm(en) 3,284; Lērer 3,1369; Klass 3,687; Bābi 4,915 («Papi»);
       * Ūfgāb 2,53 («Ufzgi»); Vierteil 12,1483; Lager 3,1169; grōss 2,803;
       * Teil 12,1441; chrank 3,833; Tutsch 13,2174; Sprāch 10,717; Wī(n) 16,139.
       * «Elteren» and «App» are not in the register: modern words.
       */
      id: "parents-evening",
      reasons: ["family"],
      beats: [10],
      phrases: [
        { target: "Herzlich willkomme zum Elterenaabig.", bridge: "Herzlich willkommen zum Elternabend.", direction: "hear", source: "idiotikon" },
        { target: "Ich bi d Frau Meier, d Klasselehrerin.", bridge: "Ich bin Frau Meier, die Klassenlehrerin.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Grüezi, ich bi de Papi vom Luca.", bridge: "Guten Tag, ich bin der Vater von Luca.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Mir händ das Jahr zwänzg Chind.", bridge: "Wir haben dieses Jahr zwanzig Kinder.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "D Ufzgi git s am Mäntig und am Mittwuch.", bridge: "Hausaufgaben gibt es am Montag und am Mittwoch.", direction: "hear", source: "idiotikon" },
        { target: "Wie lang bruuched d Chind für d Ufzgi?", bridge: "Wie lange brauchen die Kinder für die Hausaufgaben?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Öppe e Viertelstund.", bridge: "Etwa eine Viertelstunde.", direction: "hear", source: "idiotikon" },
        { target: "Im Juni gömmer is Klasselager.", bridge: "Im Juni gehen wir ins Klassenlager.", direction: "hear", source: "idiotikon" },
        { target: "Was choschtet das?", bridge: "Was kostet das?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "D Gmeind zalt de gröscht Teil.", bridge: "Die Gemeinde zahlt den grössten Teil.", direction: "hear", source: "idiotikon" },
        { target: "Händ Sie no Frage?", bridge: "Haben Sie noch Fragen?", direction: "hear", source: "idiotikon" },
        { target: "Wie chan ich Sie am beschte erreiche?", bridge: "Wie kann ich Sie am besten erreichen?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Per Mail oder über d App vo de Schuel.", bridge: "Per Mail oder über die App der Schule.", direction: "hear", source: "idiotikon" },
        { target: "Wänn es Chind chrank isch, bitte bis am achti aalüte.", bridge: "Wenn ein Kind krank ist, bitte bis acht Uhr anrufen.", direction: "hear", source: "idiotikon" },
        { target: "Mis Chind redt deheim kei Dütsch.", bridge: "Mein Kind spricht zu Hause kein Deutsch.", direction: "say", source: "idiotikon" },
        { target: "Das isch kei Problem, es lernt s da schnäll.", bridge: "Das ist kein Problem, es lernt es hier schnell.", direction: "hear", source: "idiotikon" },
        { target: "Es git au Dütsch als Zweitsprach.", bridge: "Es gibt auch Deutsch als Zweitsprache.", direction: "hear", source: "idiotikon" },
        { target: "Das isch guet z wüsse.", bridge: "Das ist gut zu wissen.", direction: "say", source: "idiotikon" },
        { target: "Nachher git s no es Glas Wii.", bridge: "Nachher gibt es noch ein Glas Wein.", direction: "hear", source: "idiotikon" },
        { target: "Merci für de Aabig.", bridge: "Danke für den Abend.", direction: "say", source: "idiotikon" },
      ],
    },
    {
      /**
       * Calling the school to say a child is ill: how long, the homework, a test
       * on Friday, the school trip, when a doctor's note is needed. A call made
       * at a quarter to eight with a sick child in the next room.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * Mueder 4,90; Prüeffiⁿg 5,509; Reis 6,1288; hoffe(nt)lich 2,1042;
       * g(e)sund 7,1130; Gruess 2,812. «übrigens» and «nachehole» are not in the
       * register: written as Zurich says them.
       */
      id: "sick-call",
      reasons: ["family"],
      beats: [10],
      phrases: [
        { target: "Grüezi, da isch d Mueter vo de Mia.", bridge: "Guten Tag, hier ist die Mutter von Mia.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Grüezi, was chan ich für Sie tue?", bridge: "Guten Tag, was kann ich für Sie tun?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "D Mia isch hüt chrank, si hät Fieber.", bridge: "Mia ist heute krank, sie hat Fieber.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Oh, gueti Besserig!", bridge: "Oh, gute Besserung!", direction: "hear", source: "idiotikon" },
        { target: "Wie lang blibt si deheim?", bridge: "Wie lange bleibt sie zu Hause?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich weiss es no nöd.", bridge: "Ich weiss es noch nicht.", direction: "say", source: "idiotikon" },
        { target: "Mälded Sie sich morn wider.", bridge: "Melden Sie sich morgen wieder.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Söll ich Ihne d Ufzgi schicke?", bridge: "Soll ich Ihnen die Hausaufgaben schicken?", direction: "hear", source: "idiotikon" },
        { target: "Ja gärn, per Mail.", bridge: "Ja gern, per Mail.", direction: "say", source: "idiotikon" },
        { target: "Am Friitig händ mir übrigens e Prüefig.", bridge: "Am Freitag haben wir übrigens eine Prüfung.", direction: "hear", source: "idiotikon" },
        { target: "Chan si die spööter nachehole?", bridge: "Kann sie die später nachholen?", direction: "say", source: "idiotikon" },
        { target: "Ja, das isch kei Problem.", bridge: "Ja, das ist kein Problem.", direction: "hear", source: "idiotikon" },
        { target: "Und am Mittwuch isch Schuelreis.", bridge: "Und am Mittwoch ist Schulreise.", direction: "hear", source: "idiotikon" },
        { target: "Hoffentlich isch si bis dänn gsund.", bridge: "Hoffentlich ist sie bis dann gesund.", direction: "say", source: "idiotikon" },
        { target: "Mir hoffed s au.", bridge: "Wir hoffen es auch.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ab drüü Täg bruuched mir es Zügnis vom Dokter.", bridge: "Ab drei Tagen brauchen wir ein Zeugnis vom Arzt.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Guet, ich tänk dra.", bridge: "Gut, ich denke daran.", direction: "say", source: "idiotikon" },
        { target: "Säged Sie de Mia en Gruess.", bridge: "Sagen Sie Mia einen Gruss.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Mach ich, merci.", bridge: "Mache ich, danke.", direction: "say", source: "idiotikon" },
        { target: "Ade, Frau Rossi.", bridge: "Auf Wiedersehen, Frau Rossi.", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * Other parents at the playground: whose child is whose, how long you have
       * lived here, an invitation for Wednesday afternoon, a forgotten jacket.
       * The talk through which a family stops being new.
       *
       * Words outside the pack checked in the Idiotikon register (2026-12-01):
       * Chappe(n) 3,384; Summer 7,975; schwirig 9,2142; glaubeⁿ 2,587;
       * sī(n) 7,1013; Jaggeⁿ 3,25; Lū(n) 3,1295 («Luune»). «Mundart» is the
       * word Zurich uses for its own speech; the register has no entry under it.
       */
      id: "playground",
      reasons: ["family"],
      beats: [10],
      phrases: [
        { target: "Isch das Ihre Bueb, de mit de rote Chappe?", bridge: "Ist das Ihr Junge, der mit der roten Mütze?", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Ja, das isch de Noah.", bridge: "Ja, das ist Noah.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Er spilt grad mit mim Sohn.", bridge: "Er spielt gerade mit meinem Sohn.", direction: "hear", source: "idiotikon" },
        { target: "Die zwei verstönd sich guet.", bridge: "Die beiden verstehen sich gut.", direction: "hear", source: "idiotikon" },
        { target: "Ja, er redt vill vo ihm.", bridge: "Ja, er redet viel von ihm.", direction: "say", source: "idiotikon" },
        { target: "Sind Sie nöi i de Gmeind?", bridge: "Sind Sie neu in der Gemeinde?", direction: "hear", source: "idiotikon" },
        { target: "Ja, mir wohned sit em Summer da.", bridge: "Ja, wir wohnen seit dem Sommer hier.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Und, gfallt s Ihne?", bridge: "Und, gefällt es Ihnen?", direction: "hear", source: "idiotikon" },
        { target: "Sehr, aber d Sprach isch schwirig.", bridge: "Sehr, aber die Sprache ist schwierig.", direction: "say", source: "idiotikon" },
        { target: "Das glaub ich, Mundart isch nöd eifach.", bridge: "Das glaube ich, Dialekt ist nicht einfach.", direction: "hear", source: "idiotikon" },
        { target: "Wänd Sie emal mit de Chind zu eus cho?", bridge: "Möchten Sie einmal mit den Kindern zu uns kommen?", direction: "hear", source: "idiotikon" },
        { target: "Gärn, das wär schön.", bridge: "Gern, das wäre schön.", direction: "say", grammar: "subjunctive", source: "idiotikon" },
        { target: "Am Mittwuch am Namittag isch kei Kindsgi.", bridge: "Am Mittwochnachmittag ist kein Kindergarten.", direction: "hear", source: "idiotikon" },
        { target: "Chömed Sie doch dänn verbi.", bridge: "Kommen Sie doch dann vorbei.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Was dörf ich mitbringe?", bridge: "Was darf ich mitbringen?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Nüt, nur gueti Luune.", bridge: "Nichts, nur gute Laune.", direction: "hear", source: "idiotikon" },
        { target: "Ich schick Ihne mini Adrässe.", bridge: "Ich schicke Ihnen meine Adresse.", direction: "hear", source: "idiotikon" },
        { target: "Super, merci vilmal.", bridge: "Super, vielen Dank.", direction: "say", source: "idiotikon" },
        { target: "De Noah hät sini Jagge vergässe!", bridge: "Noah hat seine Jacke vergessen!", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Oh, merci, das passiert ihm immer.", bridge: "Oh, danke, das passiert ihm immer.", direction: "say", source: "idiotikon" },
      ],
    },
  ],
};
