import type { DomainWords, SceneWords } from "../pack.ts";

/**
 * WHAT THE INTERFACE CALLS THE CARE-HOME SCENES in a course that is not a
 * dialect course.
 *
 * The scene ids are the Zurich course's, because they are the same moments of
 * the same shift, and an organisation in care finds its sector in every
 * course under one name (`orgStarts`, `bank.checks`). The shared dictionary's
 * sentences for them argue for dialect («nobody switching to Standard German
 * on your account»), which is false where the course IS the standard. These
 * describe only what the lines contain, so every such course reads the same
 * ones: a new course adds its lines, not its titles.
 */
export const CARE_DOMAIN_WORDS: Readonly<Record<string, DomainWords>> = {
  en: { title: "Care and nursing homes", lead: "The handover, the morning, pain, a daughter on the phone: what is said on a shift, and what you say back." },
  de: { title: "Alters- und Pflegeheime", lead: "Die Übergabe, der Morgen, Schmerzen, eine Tochter am Telefon: was in einer Schicht gesagt wird und was du antwortest." },
  gsw: { title: "Alters- und Pflegeheim", lead: "D Übergab, de Morge, Schmerze, e Tochter am Telefon: was i de Schicht gseit wird und was du antwortisch." },
  fr: { title: "Maisons de retraite et EMS", lead: "La transmission, le matin, la douleur, une fille au téléphone : ce qui se dit pendant un service, et ce que tu réponds." },
  it: { title: "Case per anziani e di cura", lead: "Il passaggio di consegne, il mattino, il dolore, una figlia al telefono: che cosa si dice in un turno e che cosa rispondi." },
  rm: { title: "Chasas d’attempads e da tgira", lead: "La surdada, la damaun, las dolurs, ina figlia al telefon: tge ch’ins di durant in turnus e tge che ti respundas." },
  ru: { title: "Дома престарелых и уход", lead: "Передача смены, утро, боль, дочь по телефону: что говорят на смене и что ты отвечаешь." },
};

export const CARE_SCENE_WORDS: Readonly<Record<string, Readonly<Record<string, SceneWords>>>> = {
  handover: {
    en: { title: "The handover", scene: "How the night was, who ate little, who has an appointment, and which room is yours." },
    de: { title: "Die Übergabe", scene: "Wie die Nacht war, wer wenig gegessen hat, wer einen Termin hat und welches Zimmer du übernimmst." },
    gsw: { title: "D Übergab", scene: "Wie d Nacht gsi isch, wer wenig gässe hät, wer en Termin hät und weles Zimmer du übernimmsch." },
    fr: { title: "La transmission", scene: "Comment s’est passée la nuit, qui a peu mangé, qui a un rendez-vous et quelle chambre tu prends." },
    it: { title: "Il passaggio di consegne", scene: "Com’è andata la notte, chi ha mangiato poco, chi ha un appuntamento e quale camera prendi." },
    rm: { title: "La surdada", scene: "Co che la notg è stada, tgi che ha mangià pauc, tgi che ha in termin e tge chombra che ti surpiglias." },
    ru: { title: "Передача смены", scene: "Как прошла ночь, кто мало ел, у кого приём у врача и какая комната твоя." },
  },
  "morning-care": {
    en: { title: "The morning", scene: "Waking somebody, helping them up, asking what they want to wear, and saying each step before you do it." },
    de: { title: "Am Morgen", scene: "Jemanden wecken, beim Aufstehen helfen, nach den Kleidern fragen und jeden Schritt ankündigen, bevor du ihn machst." },
    gsw: { title: "Am Morge", scene: "Öpper wecke, bim Ufstaa hälfe, nach de Chleider frööge und jede Schritt aasäge, bevor d en machsch." },
    fr: { title: "Le matin", scene: "Réveiller quelqu’un, l’aider à se lever, demander quels habits mettre et annoncer chaque geste avant de le faire." },
    it: { title: "Il mattino", scene: "Svegliare qualcuno, aiutarlo ad alzarsi, chiedere quali vestiti mettere e annunciare ogni gesto prima di farlo." },
    rm: { title: "La damaun", scene: "Dasdar insatgi, gidar a star si, dumandar tge vestgids e dir mintga pass avant che far el." },
    ru: { title: "Утро", scene: "Разбудить, помочь встать, спросить, что надеть, и говорить о каждом действии заранее." },
  },
  pain: {
    en: { title: "When something hurts", scene: "Where it hurts, since when, how bad it is, and what you do next." },
    de: { title: "Wenn etwas weh tut", scene: "Wo es weh tut, seit wann, wie stark, und was du als Nächstes machst." },
    gsw: { title: "Wänn öppis wehtuet", scene: "Wo s wehtuet, sit wänn, wie starch, und was du als Nächschts machsch." },
    fr: { title: "Quand ça fait mal", scene: "Où ça fait mal, depuis quand, à quel point, et ce que tu fais ensuite." },
    it: { title: "Quando qualcosa fa male", scene: "Dove fa male, da quando, quanto è forte, e che cosa fai dopo." },
    rm: { title: "Sche insatge fa mal", scene: "Nua ch’i fa mal, dapi cura, quant ferm, e tge che ti fas silsuenter." },
    ru: { title: "Когда что-то болит", scene: "Где болит, с каких пор, насколько сильно и что ты делаешь дальше." },
  },
  "relative-phone": {
    en: { title: "A relative on the phone", scene: "A daughter rings and asks how her mother is. You say what you know, and who can tell her more." },
    de: { title: "Angehörige am Telefon", scene: "Eine Tochter ruft an und fragt, wie es der Mutter geht. Du sagst, was du weisst, und wer mehr sagen kann." },
    gsw: { title: "Aaghörigi am Telefon", scene: "E Tochter lüütet aa und fröögt, wie s de Mueter gaat. Du seisch, was du weisch, und wer mee säge chan." },
    fr: { title: "Un proche au téléphone", scene: "Une fille appelle et demande comment va sa mère. Tu dis ce que tu sais, et qui peut en dire plus." },
    it: { title: "Un familiare al telefono", scene: "Una figlia chiama e chiede come sta la madre. Dici quello che sai e chi può dire di più." },
    rm: { title: "Confamigliars al telefon", scene: "Ina figlia telefonescha e dumonda co ch’i va cun la mamma. Ti dis quai che ti sas, e tgi che po dir dapli." },
    ru: { title: "Родственник по телефону", scene: "Дочь звонит и спрашивает, как мама. Ты говоришь, что знаешь, и кто может сказать больше." },
  },
};
