import type { DomainWords, SceneWords } from "../pack.ts";

/**
 * What the interface calls the first weeks (flat, insurer, doctor) in a course
 * that is not a dialect course (`care-titles.ts` says why these are written
 * apart): the same moments under the Zurich course's ids. The words say only
 * what the lines hold.
 */
export const RELOCATION_DOMAIN_WORDS: Readonly<Record<string, DomainWords>> = {
  en: { title: "New here: flat, insurance, doctor", lead: "The viewing, the keys, something that breaks, the health insurer and a family doctor: what you hear in the first weeks, and what you say back." },
  de: { title: "Neu hier: Wohnung, Krankenkasse, Praxis", lead: "Die Besichtigung, die Schlüssel, etwas, das kaputtgeht, die Krankenkasse und die Hausarztpraxis: was du in den ersten Wochen hörst und was du antwortest." },
  gsw: { title: "Nöi da: Wonig, Chrankekasse, Praxis", lead: "D Wonig aaluege, d Schlüssel, öppis, wo kaputt gaat, d Chrankekasse und d Huusarztpraxis: was du i de erschte Wuche ghörsch und was du antwortisch." },
  fr: { title: "Tout nouveau ici : logement, assurance, médecin", lead: "La visite, les clés, quelque chose qui casse, la caisse maladie et le médecin de famille : ce que tu entends les premières semaines, et ce que tu réponds." },
  it: { title: "Nuovi qui: casa, cassa malati, medico", lead: "La visita, le chiavi, qualcosa che si rompe, la cassa malati e il medico di famiglia: che cosa senti nelle prime settimane, e che cosa rispondi." },
  rm: { title: "Nov qua: abitaziun, cassa da malsauns, medi", lead: "La visita, las clavs, insatge che va en paglia, la cassa da malsauns ed il medi da chasa: tge che ti audas en las emprimas emnas e tge che ti respundas." },
  ru: { title: "Первые недели: квартира, страховка, врач", lead: "Просмотр, ключи, поломка, медицинская касса и семейный врач: что ты слышишь в первые недели и что отвечаешь." },
};

export const RELOCATION_SCENE_WORDS: Readonly<Record<string, Readonly<Record<string, SceneWords>>>> = {
  "apartment-handover": {
    en: { title: "Getting the keys", scene: "Room by room with the person from the management: what is damaged, what goes into the report, and which key is for what." },
    de: { title: "Die Wohnungsübergabe", scene: "Zimmer um Zimmer mit der Verwaltung: was beschädigt ist, was ins Protokoll kommt und welcher Schlüssel wozu gehört." },
    gsw: { title: "D Wonigsübergab", scene: "Zimmer um Zimmer mit de Verwaltig: was kaputt isch, was is Protokoll chunnt und wele Schlüssel für was isch." },
    fr: { title: "L’état des lieux", scene: "Pièce par pièce avec la gérance : ce qui est abîmé, ce qu’on note dans le procès-verbal et quelle clé sert à quoi." },
    it: { title: "La consegna dell’appartamento", scene: "Stanza per stanza con l’amministrazione: che cosa è danneggiato, che cosa va nel verbale e a che cosa serve ogni chiave." },
    rm: { title: "La surdada da l’abitaziun", scene: "Stanza per stanza cun l’administraziun: tge ch’è donnegià, tge che vegn en il protocol e tge clav ch’è per tge." },
    ru: { title: "Приём квартиры", scene: "Комната за комнатой с управляющей компанией: что повреждено, что записать в протокол и какой ключ от чего." },
  },
  "health-insurance": {
    en: { title: "Calling a health insurer", scene: "The deductible, the premium, whether the dentist is included, and a quote by email." },
    de: { title: "Anruf bei der Krankenkasse", scene: "Die Franchise, die Prämie, ob der Zahnarzt dabei ist, und eine Offerte per E-Mail." },
    gsw: { title: "En Aruef bi de Chrankekasse", scene: "D Franchise, d Prämie, öb de Zahnarzt debii isch, und en Offerte per E-Mail." },
    fr: { title: "Appeler une caisse maladie", scene: "La franchise, la prime, si le dentiste est compris, et une offre par e-mail." },
    it: { title: "Chiamare una cassa malati", scene: "La franchigia, il premio, se il dentista è compreso, e un’offerta per e-mail." },
    rm: { title: "Telefonar a la cassa da malsauns", scene: "La franschisa, la premia, sch’il dentist è cumpiglià, ed in’offerta per e-mail." },
    ru: { title: "Звонок в медицинскую кассу", scene: "Франшиза, взнос, входит ли зубной врач и предложение по e-mail." },
  },
  repair: {
    en: { title: "Something is broken", scene: "A dripping tap and a cold radiator: you call the caretaker, and later hear what is mended and what takes longer." },
    de: { title: "Etwas ist kaputt", scene: "Ein tropfender Wasserhahn und eine kalte Heizung: Du rufst die Hauswartung an und hörst später, was geflickt ist und was noch dauert." },
    gsw: { title: "Öppis isch kaputt", scene: "En Wasserhahne, wo tropfet, und e chalti Heizig: Du lüütisch de Huuswartig aa und ghörsch spöter, was gflickt isch und was no gaat." },
    fr: { title: "Quelque chose est cassé", scene: "Un robinet qui goutte et un radiateur froid : tu appelles la conciergerie, puis tu apprends ce qui est réparé et ce qui prendra du temps." },
    it: { title: "Qualcosa è rotto", scene: "Un rubinetto che gocciola e un radiatore freddo: chiami la portineria e più tardi senti che cosa è riparato e che cosa richiede tempo." },
    rm: { title: "Insatge è rut", scene: "In spina che degutta ed in radiatur fraid: ti telefonas a la persuna ch’ha quità da la chasa ed audas pli tard tge ch’è reparà e tge che dovra temp." },
    ru: { title: "Что-то сломалось", scene: "Капает кран, и батарея холодная: ты звонишь коменданту дома, а потом узнаёшь, что починили и что займёт время." },
  },
  "new-doctor": {
    en: { title: "Finding a family doctor", scene: "The first practice takes nobody new, the second does: a form, a list of medicines and an appointment in three weeks." },
    de: { title: "Eine Hausarztpraxis finden", scene: "Die erste Praxis nimmt niemanden mehr auf, die zweite schon: ein Fragebogen, eine Medikamentenliste und ein Termin in drei Wochen." },
    gsw: { title: "E Huusarztpraxis finde", scene: "Di erscht Praxis nimmt niemer me uf, di zweit scho: en Fragebooge, e Medikamäntelischte und en Termin i drü Wuche." },
    fr: { title: "Trouver un médecin de famille", scene: "Le premier cabinet ne prend plus personne, le deuxième oui : un questionnaire, une liste de médicaments et un rendez-vous dans trois semaines." },
    it: { title: "Trovare un medico di famiglia", scene: "Il primo studio non prende più nessuno, il secondo sì: un questionario, una lista di medicamenti e un appuntamento fra tre settimane." },
    rm: { title: "Chattar in medi da chasa", scene: "L’emprima pratica na prenda pli nagin, la segunda bain: in questiunari, ina glista da medicaments ed in termin en trais emnas." },
    ru: { title: "Найти семейного врача", scene: "В первой практике новых не берут, во второй берут: анкета, список лекарств и приём через три недели." },
  },
};
