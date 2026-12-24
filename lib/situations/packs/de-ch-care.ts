import type { SituationPack } from "../pack.ts";
import { CARE_DOMAIN_WORDS, CARE_SCENE_WORDS } from "./care-titles.ts";
import { DE_CH_TAG, hear, say } from "./de-ch-lines.ts";

/**
 * Care homes, in Swiss Standard German: the first sector of the course.
 *
 * WHY. An organisation can hold several courses, and a care home that chose
 * High German for its staff found no scene of a shift in it (2026-12-24): all
 * fourteen were Zurich German. What a new carer from abroad needs first is
 * the standard: the handover is written in it, and so is every note.
 *
 * WHAT THE LINES DO NOT DO. They give no medical instruction. No dose, no
 * medicine by name, no advice what to do about a pain: the carer asks,
 * writes down and calls the nurse, which is true in every home. On the phone
 * nothing medical is told to a caller; the nurse rings back.
 */
export const DE_CH_CARE: SituationPack = {
  id: "care",
  words: CARE_DOMAIN_WORDS,
  variety: DE_CH_TAG,
  provenance: { nativeReviewed: false },

  situations: [
    {
      /** The start of the early shift: the night, who ate little, an appointment, which room. */
      id: "handover",
      words: CARE_SCENE_WORDS.handover,
      reasons: ["care", "work"],
      beats: [9],
      phrases: [
        hear("Guten Morgen zusammen. Die Nacht war ruhig.", "Good morning everyone. The night was quiet.", "A2"),
        hear("Frau Keller hat gut geschlafen.", "Mrs Keller slept well.", "A2"),
        hear("Herr Meier hat zweimal geläutet.", "Mr Meier rang twice.", "A2"),
        say("Was hat er gebraucht?", "What did he need?", "A2"),
        hear("Er musste auf die Toilette und war etwas unsicher auf den Beinen.", "He had to go to the toilet and was a bit unsteady on his feet.", "B1"),
        hear("Frau Brunner hat gestern Abend fast nichts gegessen.", "Mrs Brunner ate almost nothing yesterday evening.", "A2"),
        say("Hat sie genug getrunken?", "Did she drink enough?", "A2"),
        hear("Nein, nur ein Glas Tee. Bitte achtet heute darauf.", "No, only one glass of tea. Please keep an eye on it today.", "B1"),
        hear("Ich habe alles in die Dokumentation geschrieben.", "I have written everything in the records.", "B1"),
        hear("Um 10 Uhr kommt die Ärztin zu Herrn Meier.", "At 10 o'clock the doctor is coming to see Mr Meier.", "A2"),
        say("Entschuldigung, zu wem kommt sie?", "Sorry, who is she coming to see?", "A2", { skill: "clarify" }),
        hear("Zu Herrn Meier, in Zimmer 12.", "To Mr Meier, in room 12.", "A1"),
        hear("Kannst du heute Zimmer 12 bis 15 übernehmen?", "Can you take rooms 12 to 15 today?", "A2", { register: "informal" }),
        say("Ja, das mache ich.", "Yes, I'll do that.", "A1"),
        say("Gibt es sonst noch etwas Wichtiges?", "Is there anything else important?", "A2"),
        hear("Die Tochter von Frau Keller kommt am Nachmittag vorbei.", "Mrs Keller's daughter is coming by in the afternoon.", "A2"),
        say("Gut, dann fange ich bei Herrn Meier an.", "Good, then I'll start with Mr Meier.", "A2"),
      ],
    },
    {
      /** Waking and getting up. Each step is said before it is done. */
      id: "morning-care",
      words: CARE_SCENE_WORDS["morning-care"],
      reasons: ["care", "work"],
      beats: [8],
      phrases: [
        say("Guten Morgen, Frau Keller. Haben Sie gut geschlafen?", "Good morning, Mrs Keller. Did you sleep well?", "A1"),
        hear("Nicht so gut. Ich bin noch müde.", "Not so well. I'm still tired.", "A1"),
        say("Darf ich die Vorhänge öffnen?", "May I open the curtains?", "A2"),
        hear("Ja, aber nur ein wenig. Es ist so hell.", "Yes, but only a little. It's so bright.", "A2"),
        say("Ich helfe Ihnen jetzt beim Aufstehen.", "I'm going to help you get up now.", "A2"),
        hear("Langsam, bitte. Mir ist ein bisschen schwindlig.", "Slowly, please. I feel a little dizzy.", "B1"),
        say("Bleiben Sie ruhig sitzen. Wir haben Zeit.", "Just stay sitting. We have time.", "A2"),
        hear("Jetzt geht es wieder.", "It's all right again now.", "A2"),
        say("Möchten Sie sich zuerst waschen oder zuerst frühstücken?", "Would you like to wash first or have breakfast first?", "A2"),
        hear("Zuerst waschen. Ist das Wasser warm?", "Wash first. Is the water warm?", "A2"),
        say("Ja, es ist schön warm. Ich wasche Ihnen jetzt den Rücken.", "Yes, it's nice and warm. I'm going to wash your back now.", "A2"),
        hear("Das tut gut.", "That feels good.", "A1"),
        say("Was möchten Sie heute anziehen?", "What would you like to wear today?", "A2"),
        hear("Die blaue Bluse. Heute kommt meine Tochter.", "The blue blouse. My daughter is coming today.", "A1"),
        hear("Wo ist meine Brille?", "Where are my glasses?", "A1"),
        say("Sie liegt hier auf dem Nachttisch.", "They're here on the bedside table.", "A2"),
        hear("Danke, Sie sind sehr lieb.", "Thank you, you are very kind.", "A1"),
      ],
    },
    {
      /** Where, since when, how bad — then the nurse is called and it is written down. */
      id: "pain",
      words: CARE_SCENE_WORDS.pain,
      reasons: ["care", "work"],
      beats: [10],
      phrases: [
        hear("Es tut so weh.", "It hurts so much.", "A1"),
        say("Wo tut es weh, Herr Meier?", "Where does it hurt, Mr Meier?", "A1"),
        hear("Hier, an der rechten Hüfte.", "Here, in my right hip.", "A2"),
        say("Seit wann haben Sie die Schmerzen?", "How long have you had the pain?", "A2"),
        hear("Seit heute Nacht. Ich konnte kaum schlafen.", "Since last night. I could hardly sleep.", "B1"),
        say("Sind Sie gestürzt?", "Did you fall?", "A2"),
        hear("Nein, ich bin nur schnell aufgestanden.", "No, I just got up quickly.", "A2"),
        say("Wie stark sind die Schmerzen, von null bis zehn?", "How bad is the pain, from zero to ten?", "A2"),
        hear("Etwa sieben. Im Liegen ist es besser.", "About seven. It's better when I'm lying down.", "B1"),
        hear("Es zieht bis ins Knie.", "It goes all the way down to my knee.", "B1"),
        say("Bleiben Sie bitte liegen. Ich hole die Pflegefachfrau.", "Please stay lying down. I'll get the nurse.", "A2"),
        hear("Lassen Sie mich nicht lange allein.", "Don't leave me alone for long.", "A2"),
        say("Ich bin in zwei Minuten wieder da. Hier ist die Glocke.", "I'll be back in two minutes. Here is the bell.", "A2"),
        hear("Was ist passiert?", "What happened?", "A1"),
        say("Herr Meier hat seit der Nacht starke Schmerzen in der Hüfte.", "Mr Meier has had severe pain in his hip since last night.", "B1"),
        hear("Gut, dass du es sagst. Ich komme gleich mit.", "Good that you're telling me. I'll come with you right away.", "B1", { register: "informal" }),
        say("Ich schreibe es auch in die Dokumentation.", "I'll write it in the records too.", "B1"),
      ],
    },
    {
      /** A daughter rings. What may be said, and who rings back with the rest. */
      id: "relative-phone",
      words: CARE_SCENE_WORDS["relative-phone"],
      reasons: ["care", "work"],
      beats: [9],
      phrases: [
        say("Pflegeheim Sonnenhof, Ana Silva am Apparat. Guten Tag.", "Sonnenhof nursing home, Ana Silva speaking. Hello.", "A2"),
        hear("Guten Tag, hier ist Keller. Ich rufe wegen meiner Mutter an.", "Hello, this is Keller. I'm calling about my mother.", "A2"),
        say("Sind Sie die Tochter von Frau Keller?", "Are you Mrs Keller's daughter?", "A1"),
        hear("Ja, genau. Wie geht es ihr heute?", "Yes, exactly. How is she today?", "A1"),
        say("Sie hat gut gefrühstückt und sitzt jetzt im Garten.", "She had a good breakfast and is sitting in the garden now.", "A2"),
        hear("Das freut mich. Letzte Woche war sie so müde.", "I'm glad. Last week she was so tired.", "A2"),
        hear("Was hat die Ärztin gestern gesagt?", "What did the doctor say yesterday?", "A2"),
        say("Das darf ich Ihnen am Telefon leider nicht sagen.", "I'm afraid I'm not allowed to tell you that on the phone.", "B1"),
        say("Die Stationsleiterin kann Sie heute zurückrufen.", "The ward manager can call you back today.", "B1"),
        hear("Ja, gern. Am besten nach 17 Uhr.", "Yes, please. Preferably after 5 p.m.", "A2"),
        say("Können Sie mir bitte Ihre Nummer geben?", "Could you give me your number, please?", "A2"),
        hear("Meine Nummer ist 079 555 01 23.", "My number is 079 555 01 23.", "A1"),
        say("Können Sie das bitte langsam wiederholen?", "Could you repeat that slowly, please?", "A2", { skill: "clarify" }),
        hear("Natürlich: 079, 555, 01, 23.", "Of course: 079, 555, 01, 23.", "A1"),
        hear("Kann ich meine Mutter am Sonntag besuchen?", "Can I visit my mother on Sunday?", "A2"),
        say("Ja, sehr gern. Das Mittagessen ist um 12 Uhr.", "Yes, of course. Lunch is at 12 o'clock.", "A2"),
        hear("Vielen Dank. Sagen Sie ihr einen lieben Gruss.", "Thank you very much. Give her my love.", "A2"),
        say("Das mache ich. Auf Wiederhören.", "I will. Goodbye.", "A1"),
      ],
    },
  ],
};
