import type { DomainWords, SceneWords } from "../pack.ts";

/**
 * What the interface calls the hospital scenes in a course that is not a
 * dialect course: the same four moments under the Zurich course's ids, as in
 * care (`care-titles.ts` says why). The words say only what the lines hold.
 */
export const HOSPITAL_DOMAIN_WORDS: Readonly<Record<string, DomainWords>> = {
  en: { title: "Hospital", lead: "Arriving, the ward, going home and the team: what patients and colleagues say, and what you say back." },
  de: { title: "Spital", lead: "Die Aufnahme, die Station, der Austritt und das Team: was Kranke und Kollegen sagen und was du antwortest." },
  gsw: { title: "Spital", lead: "D Ufnahm, d Station, de Ustritt und s Team: was Chranki und Kollege säged und was du antwortisch." },
  fr: { title: "Hôpital", lead: "L’arrivée, le service, la sortie et l’équipe : ce que disent les malades et les collègues, et ce que tu réponds." },
  it: { title: "Ospedale", lead: "L’arrivo, il reparto, la dimissione e la squadra: che cosa dicono i malati e i colleghi, e che cosa rispondi." },
  rm: { title: "Ospital", lead: "L’arrivada, la partiziun, la sortida ed il team: tge ch’ils malsauns e las collegas din e tge che ti respundas." },
  ru: { title: "Больница", lead: "Приём, отделение, выписка и команда: что говорят больные и коллеги и что ты отвечаешь." },
};

export const HOSPITAL_SCENE_WORDS: Readonly<Record<string, Readonly<Record<string, SceneWords>>>> = {
  emergency: {
    en: { title: "In the emergency department", scene: "What happened, where it hurts, since when, the insurance card, and the wait." },
    de: { title: "In der Notaufnahme", scene: "Was passiert ist, wo es weh tut, seit wann, die Versicherungskarte und das Warten." },
    gsw: { title: "Uf em Notfall", scene: "Was passiert isch, wo s wehtuet, sit wänn, d Versicherigscharte und s Warte." },
    fr: { title: "Aux urgences", scene: "Ce qui s’est passé, où ça fait mal, depuis quand, la carte d’assurance et l’attente." },
    it: { title: "Al pronto soccorso", scene: "Che cosa è successo, dove fa male, da quando, la tessera dell’assicurazione e l’attesa." },
    rm: { title: "Al servetsch d’urgenza", scene: "Tge ch’è capità, nua ch’i fa mal, dapi cura, la carta d’assicuranza e l’aspectar." },
    ru: { title: "В приёмном покое", scene: "Что произошло, где болит, с каких пор, страховая карта и ожидание." },
  },
  admission: {
    en: { title: "Arriving on the ward", scene: "The room, the cupboard, the bell, blood pressure, and when the doctor comes." },
    de: { title: "Ankommen auf der Station", scene: "Das Zimmer, der Schrank, die Glocke, der Blutdruck und wann die Ärztin kommt." },
    gsw: { title: "Aacho uf de Station", scene: "S Zimmer, de Schrank, d Glogge, de Bluetdruck und wänn d Ärztin chunt." },
    fr: { title: "L’arrivée dans le service", scene: "La chambre, l’armoire, la sonnette, la tension et l’heure où passe la médecin." },
    it: { title: "L’arrivo in reparto", scene: "La camera, l’armadio, il campanello, la pressione e quando passa la dottoressa." },
    rm: { title: "L’arrivada en la partiziun", scene: "La chombra, la stgaffa, il zain, la pressiun dal sang e cura che la media vegn." },
    ru: { title: "Приём в отделение", scene: "Палата, шкаф, звонок, давление и когда придёт врач." },
  },
  discharge: {
    en: { title: "Going home", scene: "Who comes to fetch somebody, the sheet with the tablets, the check-up and the medical certificate." },
    de: { title: "Nach Hause", scene: "Wer jemanden abholt, das Blatt mit den Tabletten, die Kontrolle und das Arztzeugnis." },
    gsw: { title: "Hei gaa", scene: "Wer öpper abholt, s Blatt mit de Tablette, d Kontrolle und s Arztzügnis." },
    fr: { title: "Le retour à la maison", scene: "Qui vient chercher quelqu’un, la feuille avec les médicaments, le contrôle et le certificat médical." },
    it: { title: "Il ritorno a casa", scene: "Chi viene a prendere qualcuno, il foglio con le medicine, il controllo e il certificato medico." },
    rm: { title: "Ir a chasa", scene: "Tgi che vegn per insatgi, il fegl cun las tablettas, la controlla ed il certificat medical." },
    ru: { title: "Домой", scene: "Кто заберёт, листок с таблетками, контрольный приём и больничный." },
  },
  "shift-colleagues": {
    en: { title: "Between colleagues", scene: "Swapping a Saturday, the rota, a quick coffee, and a bell that rings again." },
    de: { title: "Im Team", scene: "Einen Samstag tauschen, der Dienstplan, ein schneller Kaffee und eine Glocke, die wieder läutet." },
    gsw: { title: "Im Team", scene: "En Samschtig tuusche, de Dienschtplan, en schnälle Kafi und e Glogge, wo wider lüütet." },
    fr: { title: "Entre collègues", scene: "Échanger un samedi, le planning, un café rapide et une sonnette qui sonne encore." },
    it: { title: "Tra colleghi", scene: "Scambiare un sabato, il piano dei turni, un caffè veloce e un campanello che suona di nuovo." },
    rm: { title: "En il team", scene: "Barattar ina sonda, il plan da servetsch, in café svelt ed in zain che tutga puspè." },
    ru: { title: "В команде", scene: "Поменяться субботой, график, быстрый кофе и звонок, который звенит снова." },
  },
};
