import type { SituationPack } from "../pack.ts";

/**
 * Everyday life in Ticino, in Swiss Italian (`it-CH`): the `everyday` domain
 * of the Swiss Italian course.
 *
 * THE SCENES ARE THE BLUEPRINTS. Each scene id is one the Zurich course
 * already has (`bakery`, `shopping`, `tram` …): an id names a moment, not a
 * language, so the page, its title and the practice around it are shared
 * (`lib/course/readiness.ts`). The lines are written new, for Ticino.
 *
 * HOW THEY WERE WRITTEN. As natural spoken Standard Italian, the way it is
 * said across a counter in Lugano or Bellinzona: «Lei» to a stranger, an
 * official or a shop assistant, «tu» only where the people in the scene would
 * use it. The Swiss words are the course's sourced elvetismi («azione»,
 * «cassa malati», «controllo abitanti», «cancelleria comunale»), each line
 * that uses one citing that source; an ordinary Italian line cites the
 * standard dictionary. No dialect, and no institutional fact beyond what
 * a source says: a clerk asks what clerks everywhere ask, and the scene never
 * states a fee, a deadline or a timetable.
 *
 * Not yet read by a speaker from Ticino, which `provenance` says and the
 * pages print. (Written 2026-12-16.)
 */
const STD = "treccani-vocabolario";

export const IT_CH_EVERYDAY: SituationPack = {
  id: "everyday",
  variety: "it-CH",
  provenance: { nativeReviewed: false },

  situations: [
    {
      // The bakery: what you would like, whole or sliced, anything else, how to pay.
      id: "bakery",
      reasons: ["everyday", "moving"],
      phrases: [
        { target: "Buongiorno, mi dica.", bridge: "Hello, what can I get you?", direction: "hear", source: STD },
        { target: "Buongiorno. Vorrei un pane integrale, per favore.", bridge: "Hello. I'd like a wholemeal loaf, please.", direction: "say", source: STD },
        { target: "Grande o piccolo?", bridge: "Large or small?", direction: "hear", source: STD },
        { target: "Piccolo, grazie.", bridge: "Small, thanks.", direction: "say", source: STD },
        { target: "Glielo taglio?", bridge: "Shall I slice it for you?", direction: "hear", source: STD },
        { target: "Sì, volentieri.", bridge: "Yes, please.", direction: "say", source: STD },
        { target: "Desidera altro?", bridge: "Anything else?", direction: "hear", source: STD },
        { target: "Sì, due cornetti e un panino al prosciutto.", bridge: "Yes, two croissants and a ham roll.", direction: "say", source: STD },
        { target: "I cornetti vuoti o con la crema?", bridge: "The croissants plain or with custard?", direction: "hear", source: STD },
        { target: "Vuoti, per favore.", bridge: "Plain, please.", direction: "say", source: STD },
        { target: "Da portare via?", bridge: "To take away?", direction: "hear", source: STD },
        { target: "Sì, da portare via.", bridge: "Yes, to take away.", direction: "say", source: STD },
        { target: "Allora, sono sette franchi e venti.", bridge: "So that's seven francs twenty.", direction: "hear", source: STD },
        { target: "Posso pagare con la carta?", bridge: "Can I pay by card?", direction: "say", source: STD },
        { target: "Certo, appoggi pure la carta qui.", bridge: "Of course, just hold your card here.", direction: "hear", source: STD },
        { target: "Grazie, buona giornata!", bridge: "Thank you, have a good day!", direction: "hear", source: STD },
      ],
    },
    {
      // The supermarket: the special offer («azione»), the loyalty card, a bag, the receipt.
      id: "shopping",
      reasons: ["everyday", "moving"],
      phrases: [
        { target: "Scusi, dove trovo il latte?", bridge: "Excuse me, where can I find the milk?", direction: "say", source: STD },
        { target: "In fondo a destra, accanto ai formaggi.", bridge: "At the back on the right, next to the cheese.", direction: "hear", source: STD },
        { target: "Il caffè è in azione questa settimana.", bridge: "Coffee is on special offer this week.", direction: "hear", source: "pandolfi-casoni-2009" },
        { target: "L'azione vale anche per questo?", bridge: "Does the special offer apply to this one too?", direction: "say", source: "pandolfi-casoni-2009" },
        { target: "No, solo per le confezioni con il cartellino giallo.", bridge: "No, only for the packs with the yellow label.", direction: "hear", source: STD },
        { target: "Buongiorno. Ha la tessera cliente?", bridge: "Hello. Do you have a customer card?", direction: "hear", source: STD },
        { target: "No, non ce l'ho.", bridge: "No, I don't have one.", direction: "say", source: STD },
        { target: "Le serve un sacchetto?", bridge: "Do you need a bag?", direction: "hear", source: STD },
        { target: "No grazie, ho la mia borsa.", bridge: "No thanks, I've got my own bag.", direction: "say", source: STD },
        { target: "Questo non passa, un momento che chiamo una collega.", bridge: "This one won't scan, just a moment while I call a colleague.", direction: "hear", source: STD },
        { target: "Sono ventitré franchi e quaranta.", bridge: "That's twenty-three francs forty.", direction: "hear", source: STD },
        { target: "Scusi, quanto ha detto?", bridge: "Sorry, how much did you say?", direction: "say", source: STD, skill: "clarify" },
        { target: "Ventitré e quaranta.", bridge: "Twenty-three forty.", direction: "hear", source: STD },
        { target: "Pago in contanti.", bridge: "I'll pay cash.", direction: "say", source: STD },
        { target: "Ecco il resto e lo scontrino.", bridge: "Here's your change and the receipt.", direction: "hear", source: STD },
        { target: "Grazie, arrivederci.", bridge: "Thank you, goodbye.", direction: "say", source: STD },
      ],
    },
    {
      // On the bus and at the station: a ticket, which stop, the inspector.
      id: "tram",
      reasons: ["everyday", "moving", "work"],
      phrases: [
        { target: "Buongiorno, un biglietto per Locarno, per favore.", bridge: "Hello, a ticket to Locarno, please.", direction: "say", source: STD },
        { target: "Solo andata o andata e ritorno?", bridge: "One way or return?", direction: "hear", source: STD },
        { target: "Andata e ritorno, seconda classe.", bridge: "Return, second class.", direction: "say", source: STD },
        { target: "Ha un abbonamento metà-prezzo?", bridge: "Do you have a half-fare card?", direction: "hear", source: STD },
        { target: "No, non ancora.", bridge: "No, not yet.", direction: "say", source: STD },
        { target: "Il treno parte dal binario due.", bridge: "The train leaves from platform two.", direction: "hear", source: STD },
        { target: "Devo cambiare?", bridge: "Do I have to change?", direction: "say", source: STD },
        { target: "Sì, a Bellinzona. La coincidenza è sullo stesso binario.", bridge: "Yes, in Bellinzona. The connection is on the same platform.", direction: "hear", source: STD },
        { target: "Scusi, questo bus va alla stazione?", bridge: "Excuse me, does this bus go to the station?", direction: "say", source: STD },
        { target: "Sì, sono quattro fermate.", bridge: "Yes, it's four stops.", direction: "hear", source: STD },
        { target: "Mi può dire quando devo scendere?", bridge: "Could you tell me when I need to get off?", direction: "say", source: STD },
        { target: "Prossima fermata: Ospedale.", bridge: "Next stop: Hospital.", direction: "hear", source: STD },
        { target: "Biglietti, prego.", bridge: "Tickets, please.", direction: "hear", source: STD },
        { target: "Questo biglietto non vale per questa zona.", bridge: "This ticket isn't valid for this zone.", direction: "hear", source: STD },
        { target: "Mi scusi, non lo sapevo. Cosa devo fare?", bridge: "I'm sorry, I didn't know. What do I need to do?", direction: "say", source: STD },
        { target: "Il treno per Chiasso ha dieci minuti di ritardo.", bridge: "The train to Chiasso is ten minutes late.", direction: "hear", source: STD },
      ],
    },
    {
      // The pharmacy: what you need, for whom, the prescription, how to take it.
      id: "pharmacy",
      reasons: ["everyday", "family", "moving"],
      phrases: [
        { target: "Buongiorno, come posso aiutarla?", bridge: "Hello, how can I help you?", direction: "hear", source: STD },
        { target: "Buongiorno. Ho mal di gola da tre giorni.", bridge: "Hello. I've had a sore throat for three days.", direction: "say", source: STD },
        { target: "Ha anche la febbre?", bridge: "Do you have a temperature too?", direction: "hear", source: STD },
        { target: "No, la febbre no, ma tossisco molto.", bridge: "No, no temperature, but I'm coughing a lot.", direction: "say", source: STD },
        { target: "È per Lei o per un bambino?", bridge: "Is it for you or for a child?", direction: "hear", source: STD },
        { target: "È per me.", bridge: "It's for me.", direction: "say", source: STD },
        { target: "Prende già altri medicamenti?", bridge: "Are you already taking any other medicines?", direction: "hear", source: STD },
        { target: "No, niente.", bridge: "No, nothing.", direction: "say", source: STD },
        { target: "Allora Le do queste pastiglie da sciogliere in bocca.", bridge: "Then I'll give you these lozenges to dissolve in your mouth.", direction: "hear", source: STD },
        { target: "Ne prenda una ogni tre o quattro ore, al massimo sei al giorno.", bridge: "Take one every three or four hours, six a day at most.", direction: "hear", source: STD },
        { target: "Scusi, può ripetere più piano?", bridge: "Sorry, could you say that again more slowly?", direction: "say", source: STD, skill: "clarify" },
        { target: "Se fra tre giorni non va meglio, vada dal medico.", bridge: "If it isn't better in three days, go to the doctor.", direction: "hear", source: STD },
        { target: "Ho anche questa ricetta del medico.", bridge: "I also have this prescription from the doctor.", direction: "say", source: STD },
        { target: "Questo medicamento non l'abbiamo in negozio. Lo ordiniamo per domani.", bridge: "We don't have this medicine in stock. We'll order it for tomorrow.", direction: "hear", source: STD },
        { target: "Va bene, passo domani pomeriggio.", bridge: "All right, I'll come by tomorrow afternoon.", direction: "say", source: STD },
        { target: "Ha con sé la tessera della cassa malati?", bridge: "Do you have your health insurance card with you?", direction: "hear", source: "moretti-2011" },
      ],
    },
    {
      // On the phone to a practice: asking for an appointment, what it is about, a day, spelling a name.
      id: "appointment",
      reasons: ["everyday", "moving", "family"],
      phrases: [
        { target: "Studio medico Bernasconi, buongiorno.", bridge: "Dr Bernasconi's practice, good morning.", direction: "hear", source: STD },
        { target: "Buongiorno, vorrei fissare un appuntamento.", bridge: "Good morning, I'd like to make an appointment.", direction: "say", source: STD },
        { target: "È già paziente da noi?", bridge: "Are you already a patient here?", direction: "hear", source: STD },
        { target: "No, mi sono appena trasferito in Ticino.", bridge: "No, I've just moved to Ticino.", direction: "say", source: STD },
        { target: "Di che cosa si tratta?", bridge: "What is it about?", direction: "hear", source: STD },
        { target: "Ho mal di schiena da due settimane.", bridge: "I've had back pain for two weeks.", direction: "say", source: STD },
        { target: "È urgente o può aspettare qualche giorno?", bridge: "Is it urgent, or can it wait a few days?", direction: "hear", source: STD },
        { target: "Può aspettare qualche giorno.", bridge: "It can wait a few days.", direction: "say", source: STD },
        { target: "Le andrebbe bene giovedì alle dieci e mezza?", bridge: "Would Thursday at half past ten suit you?", direction: "hear", source: STD },
        { target: "Giovedì mattina non posso. Avrebbe qualcosa nel pomeriggio?", bridge: "I can't on Thursday morning. Would you have anything in the afternoon?", direction: "say", source: STD },
        { target: "Allora venerdì alle quattro e un quarto.", bridge: "Then Friday at a quarter past four.", direction: "hear", source: STD },
        { target: "Venerdì alle quattro e un quarto, perfetto.", bridge: "Friday at a quarter past four, perfect.", direction: "say", source: STD },
        { target: "Mi può dare il Suo cognome?", bridge: "Could you give me your surname?", direction: "hear", source: STD },
        { target: "Lo scrivo lettera per lettera: K come Kursaal, O come Otranto…", bridge: "I'll spell it letter by letter: K as in Kursaal, O as in Otranto…", direction: "say", source: STD },
        { target: "E un numero di telefono, magari il Natel?", bridge: "And a phone number, maybe your mobile?", direction: "hear", source: "pandolfi-casoni-2009" },
        { target: "Porti la tessera della cassa malati, per favore.", bridge: "Please bring your health insurance card.", direction: "hear", source: "moretti-2011" },
      ],
    },
    {
      // At the doctor's: the front desk, then the consultation.
      id: "doctor",
      reasons: ["everyday", "moving", "family"],
      phrases: [
        { target: "Buongiorno, ho un appuntamento alle quattro e un quarto.", bridge: "Hello, I have an appointment at a quarter past four.", direction: "say", source: STD },
        { target: "Il Suo nome, per favore?", bridge: "Your name, please?", direction: "hear", source: STD },
        { target: "È la prima volta da noi? Compili questo modulo, per favore.", bridge: "Is this your first time here? Please fill in this form.", direction: "hear", source: STD },
        { target: "Si accomodi pure in sala d'attesa.", bridge: "Please take a seat in the waiting room.", direction: "hear", source: STD },
        { target: "Allora, che cosa La porta qui?", bridge: "So, what brings you here?", direction: "hear", source: STD },
        { target: "Ho mal di schiena, soprattutto la mattina.", bridge: "My back hurts, especially in the morning.", direction: "say", source: STD },
        { target: "Da quanto tempo?", bridge: "For how long?", direction: "hear", source: STD },
        { target: "Da circa due settimane.", bridge: "For about two weeks.", direction: "say", source: STD },
        { target: "Mi faccia vedere dove Le fa male.", bridge: "Show me where it hurts.", direction: "hear", source: STD },
        { target: "Qui, in basso, e a volte anche nella gamba.", bridge: "Here, low down, and sometimes in my leg too.", direction: "say", source: STD },
        { target: "Ha allergie a qualche medicamento?", bridge: "Are you allergic to any medicine?", direction: "hear", source: STD },
        { target: "Sì, alla penicillina.", bridge: "Yes, to penicillin.", direction: "say", source: STD },
        { target: "Si stenda qui sul lettino, per favore.", bridge: "Please lie down here on the couch.", direction: "hear", source: STD },
        { target: "Non sembra niente di grave. Le prescrivo un antinfiammatorio.", bridge: "It doesn't look serious. I'll prescribe you an anti-inflammatory.", direction: "hear", source: STD },
        { target: "Quante volte al giorno lo devo prendere?", bridge: "How many times a day should I take it?", direction: "say", source: STD },
        { target: "Due volte al giorno, dopo i pasti. Se tra dieci giorni non va meglio, ritorni.", bridge: "Twice a day, after meals. If it isn't better in ten days, come back.", direction: "hear", source: STD },
      ],
    },
    {
      // The neighbours: introducing yourself, the laundry room, the rubbish, a parcel.
      id: "neighbours",
      reasons: ["everyday", "moving", "family"],
      phrases: [
        { target: "Buonasera, sono il nuovo inquilino del terzo piano.", bridge: "Good evening, I'm the new tenant on the third floor.", direction: "say", source: STD },
        { target: "Ah, benvenuto! Io sono la signora Pedrazzini, abito qui di fronte.", bridge: "Oh, welcome! I'm Mrs Pedrazzini, I live just opposite.", direction: "hear", source: STD },
        { target: "Piacere. Abitiamo qui da una settimana.", bridge: "Nice to meet you. We've lived here for a week.", direction: "say", source: STD },
        { target: "Se ha bisogno di qualcosa, suoni pure.", bridge: "If you need anything, just ring the bell.", direction: "hear", source: STD },
        { target: "Grazie, è molto gentile.", bridge: "Thank you, that's very kind.", direction: "say", source: STD },
        { target: "Scusi, come funziona con la lavanderia?", bridge: "Excuse me, how does the laundry room work?", direction: "say", source: STD },
        { target: "C'è un calendario sulla porta: ognuno ha il suo giorno.", bridge: "There's a calendar on the door: everyone has their own day.", direction: "hear", source: STD },
        { target: "Il Suo giorno dovrebbe essere il mercoledì.", bridge: "Your day should be Wednesday.", direction: "hear", source: STD },
        { target: "E la spazzatura dove la porto?", bridge: "And where do I take the rubbish?", direction: "say", source: STD },
        { target: "Nel contenitore in fondo al cortile.", bridge: "To the container at the back of the courtyard.", direction: "hear", source: STD },
        { target: "La carta e il vetro invece si portano al punto di raccolta.", bridge: "Paper and glass, on the other hand, go to the collection point.", direction: "hear", source: STD },
        { target: "Ieri è arrivato un pacco per Lei, l'ho preso io.", bridge: "A parcel came for you yesterday, I took it in.", direction: "hear", source: STD },
        { target: "Che gentile, grazie mille!", bridge: "How kind, thank you so much!", direction: "say", source: STD },
        { target: "Sabato facciamo una piccola festa, scusate già da ora per il rumore.", bridge: "We're having a small party on Saturday, sorry in advance for the noise.", direction: "say", source: STD },
        { target: "Non si preoccupi, dopo le dieci però un po' di silenzio.", bridge: "Don't worry, but a bit of quiet after ten.", direction: "hear", source: STD },
      ],
    },
    {
      // Registering at the Comune: the residents' office, documents, address, family, insurance.
      id: "municipality",
      words: {
        en: { title: "At the Comune", scene: "Everybody who moves to Ticino registers at the Comune in the first weeks: passport, lease, address, a form and a signature, asked at the speed of the hundredth time that day." },
        de: { title: "Beim Comune", scene: "Wer ins Tessin zieht, meldet sich in den ersten Wochen beim Comune an: Pass, Mietvertrag, Adresse, ein Formular und eine Unterschrift, gefragt im Tempo des hundertsten Mals an diesem Tag." },
        gsw: { title: "Bim Comune", scene: "Wer is Tessin zieht, meldet sich i de erschte Wuche bim Comune aa: Pass, Mietvertrag, Adrässe, es Formular und e Unterschrift, gfragt im Tempo vom hundertschte Mal a dem Tag." },
        fr: { title: "Au Comune", scene: "Quand tu t’installes au Tessin, tu t’annonces au Comune dans les premières semaines : passeport, bail, adresse, un formulaire et une signature, demandés au rythme de la centième fois de la journée." },
        it: { title: "Al Comune", scene: "Chi si trasferisce in Ticino si annuncia al Comune nelle prime settimane: passaporto, contratto d’affitto, indirizzo, un modulo e una firma, chiesti al ritmo della centesima volta della giornata." },
        rm: { title: "Tar il Comune", scene: "Tgi che sa transferescha en il Tessin s’annunzia en las emprimas emnas tar il Comune: pass, contract da locaziun, adressa, in formular ed ina suttascripziun." },
        ru: { title: "В коммуне (Comune)", scene: "Кто переезжает в Тичино, в первые недели регистрируется в коммуне: паспорт, договор аренды, адрес, анкета и подпись — в темпе сотого раза за день." },
      },
      reasons: ["moving", "everyday", "family"],
      phrases: [
        { target: "Buongiorno, vorrei annunciare il mio arrivo nel Comune.", bridge: "Good morning, I'd like to register my arrival in the municipality.", direction: "say", source: "lugano-controllo-abitanti" },
        { target: "Deve andare al controllo abitanti, secondo piano.", bridge: "You need to go to the residents' office, second floor.", direction: "hear", source: "lugano-controllo-abitanti" },
        { target: "Buongiorno. Ha con sé il passaporto?", bridge: "Hello. Do you have your passport with you?", direction: "hear", source: STD },
        { target: "Sì, eccolo. Ho anche il contratto d'affitto.", bridge: "Yes, here it is. I also have the rental contract.", direction: "say", source: STD },
        { target: "Da quando abita a questo indirizzo?", bridge: "Since when have you lived at this address?", direction: "hear", source: STD },
        { target: "Dal primo del mese.", bridge: "Since the first of the month.", direction: "say", source: STD },
        { target: "È sposato? Ha figli?", bridge: "Are you married? Do you have children?", direction: "hear", source: STD },
        { target: "Sì, mia moglie arriva il mese prossimo con nostra figlia.", bridge: "Yes, my wife is coming next month with our daughter.", direction: "say", source: STD },
        { target: "Viene in Svizzera per lavoro?", bridge: "Are you coming to Switzerland for work?", direction: "hear", source: STD },
        { target: "Sì, ecco il contratto di lavoro.", bridge: "Yes, here is my employment contract.", direction: "say", source: STD },
        { target: "Le serve anche un'assicurazione: ha già scelto una cassa malati?", bridge: "You also need insurance: have you already chosen a health insurer?", direction: "hear", source: "moretti-2011" },
        { target: "Non ancora, ci sto guardando.", bridge: "Not yet, I'm looking into it.", direction: "say", source: STD },
        { target: "Compili questo modulo e firmi qui in basso.", bridge: "Fill in this form and sign here at the bottom.", direction: "hear", source: STD },
        { target: "Scusi, questa parola non la capisco. Che cosa vuol dire?", bridge: "Sorry, I don't understand this word. What does it mean?", direction: "say", source: STD, skill: "clarify" },
        { target: "Faccio una copia del passaporto e glielo restituisco subito.", bridge: "I'll make a copy of your passport and give it straight back.", direction: "hear", source: STD },
        { target: "Per altre domande c'è anche la cancelleria comunale, al pianterreno.", bridge: "For other questions there's also the municipal office, on the ground floor.", direction: "hear", source: "pandolfi-casoni-2009" },
      ],
    },
    {
      // The first day at work: being welcomed, shown round, the badge, the canteen, «tu».
      id: "at-work",
      reasons: ["work"],
      phrases: [
        { target: "Benvenuto! Lei dev'essere il nuovo collega.", bridge: "Welcome! You must be the new colleague.", direction: "hear", source: STD },
        { target: "Sì, buongiorno, oggi è il mio primo giorno.", bridge: "Yes, good morning, today's my first day.", direction: "say", source: STD },
        { target: "Io sono Chiara, lavoro nell'ufficio accanto. Diamoci del tu, qui facciamo tutti così.", bridge: "I'm Chiara, I work in the office next door. Let's use «tu», everybody does here.", direction: "hear", source: STD, register: "informal" },
        { target: "Volentieri, io sono Marco.", bridge: "Gladly, I'm Marco.", direction: "say", source: STD },
        { target: "Ti faccio vedere la tua scrivania.", bridge: "I'll show you your desk.", direction: "hear", source: STD },
        { target: "Questo è il tuo badge, serve anche per la stampante.", bridge: "This is your badge, it's for the printer too.", direction: "hear", source: STD },
        { target: "La password te la manda l'informatica per email.", bridge: "IT will email you the password.", direction: "hear", source: STD },
        { target: "A che ora si comincia di solito?", bridge: "What time do people usually start?", direction: "say", source: STD },
        { target: "Gli orari sono flessibili, basta esserci tra le nove e le quattro.", bridge: "Hours are flexible, you just need to be here between nine and four.", direction: "hear", source: STD },
        { target: "La mensa è al piano terra, a mezzogiorno andiamo insieme.", bridge: "The canteen is on the ground floor, we'll go together at noon.", direction: "hear", source: STD },
        { target: "Scusa, non ho capito bene: dove devo andare per il badge?", bridge: "Sorry, I didn't quite get that: where do I go for the badge?", direction: "say", source: STD, skill: "clarify" },
        { target: "Alla reception, chiedi di Paola.", bridge: "To reception, ask for Paola.", direction: "hear", source: STD },
        { target: "Se hai domande, chiedi pure, non farti problemi.", bridge: "If you have questions, just ask, don't worry about it.", direction: "hear", source: STD },
        { target: "Grazie, sei molto gentile.", bridge: "Thanks, that's very kind of you.", direction: "say", source: STD },
        { target: "Alle tre abbiamo una breve riunione di squadra.", bridge: "At three we have a short team meeting.", direction: "hear", source: STD },
      ],
    },
    {
      // School: meeting the teacher, how the child is getting on, marks, the folder, a trip.
      id: "school-parents",
      reasons: ["family"],
      phrases: [
        { target: "Buongiorno, sono la mamma di Lina, di prima elementare.", bridge: "Hello, I'm Lina's mother, in first year.", direction: "say", source: STD },
        { target: "Ah, buongiorno, si accomodi. Sono la maestra di Lina.", bridge: "Oh, hello, have a seat. I'm Lina's teacher.", direction: "hear", source: STD },
        { target: "Come si trova Lina in classe?", bridge: "How is Lina getting on in class?", direction: "say", source: STD },
        { target: "Molto bene, si è già fatta delle amiche.", bridge: "Very well, she's already made some friends.", direction: "hear", source: STD },
        { target: "Con l'italiano fa progressi ogni settimana.", bridge: "She's making progress with Italian every week.", direction: "hear", source: STD },
        { target: "A casa parliamo un'altra lingua. È un problema?", bridge: "We speak another language at home. Is that a problem?", direction: "say", source: STD },
        { target: "No, anzi. Le conviene continuare a parlare la vostra lingua a casa.", bridge: "No, quite the opposite. It's good for you to keep speaking your language at home.", direction: "hear", source: STD },
        { target: "Nell'ultima verifica ha preso una bella nota.", bridge: "She got a good mark in the last test.", direction: "hear", source: "moretti-2011" },
        { target: "I compiti sono sempre nella mappetta rossa.", bridge: "The homework is always in the red folder.", direction: "hear", source: "moretti-2011" },
        { target: "Per favore, controlli la mappetta ogni sera.", bridge: "Please check the folder every evening.", direction: "hear", source: "moretti-2011" },
        { target: "Le comunicazioni per i genitori arrivano per email.", bridge: "Messages for parents come by email.", direction: "hear", source: STD },
        { target: "Giovedì andiamo in gita: ci vogliono scarpe comode e il pranzo al sacco.", bridge: "On Thursday we're going on an outing: she'll need comfortable shoes and a packed lunch.", direction: "hear", source: STD },
        { target: "A che ora tornate?", bridge: "What time will you be back?", direction: "say", source: STD },
        { target: "Verso le quattro, davanti alla scuola.", bridge: "Around four, in front of the school.", direction: "hear", source: STD },
        { target: "Se c'è qualcosa, mi può sempre scrivere.", bridge: "If anything comes up, you can always write to me.", direction: "hear", source: STD },
        { target: "Grazie mille, arrivederci.", acceptedAnswers: ["Grazie tante, arrivederci."], bridge: "Thank you very much, goodbye.", direction: "say", source: STD },
      ],
    },
    {
      // The post office: sending a parcel abroad, a registered letter, collecting a parcel.
      id: "post-office",
      reasons: ["everyday", "moving"],
      phrases: [
        { target: "Buongiorno, vorrei spedire questo pacco in Portogallo.", bridge: "Hello, I'd like to send this parcel to Portugal.", direction: "say", source: STD },
        { target: "Che cosa contiene?", bridge: "What's in it?", direction: "hear", source: STD },
        { target: "Vestiti e qualche libro.", bridge: "Clothes and a few books.", direction: "say", source: STD },
        { target: "Per l'estero deve compilare anche questa dichiarazione doganale.", bridge: "For abroad you also need to fill in this customs declaration.", direction: "hear", source: STD },
        { target: "Lo vuole economico o prioritario?", bridge: "Do you want it economy or priority?", direction: "hear", source: STD },
        { target: "Economico va bene. Quanto ci mette?", bridge: "Economy is fine. How long does it take?", direction: "say", source: STD },
        { target: "Di solito una settimana, più o meno.", bridge: "Usually about a week.", direction: "hear", source: STD },
        { target: "Vorrei anche mandare questa lettera raccomandata.", bridge: "I'd also like to send this letter by registered post.", direction: "say", source: STD },
        { target: "Manca il numero postale di avviamento: me lo può scrivere qui?", bridge: "The postcode is missing: could you write it here for me?", direction: "hear", source: "wikipedia-italiano-svizzera" },
        { target: "Scusi, intende il NPA?", bridge: "Sorry, do you mean the postcode?", direction: "say", source: "wikipedia-italiano-svizzera", skill: "clarify" },
        { target: "Sì, le quattro cifre prima del paese.", bridge: "Yes, the four digits before the town.", direction: "hear", source: STD },
        { target: "Ho ricevuto questo avviso: c'è un pacco per me.", bridge: "I got this notice: there's a parcel for me.", direction: "say", source: STD },
        { target: "Ha un documento d'identità?", bridge: "Do you have an ID?", direction: "hear", source: STD },
        { target: "Sì, ecco il passaporto.", bridge: "Yes, here's my passport.", direction: "say", source: STD },
        { target: "Firmi qui, per favore. Ecco il Suo pacco.", bridge: "Sign here, please. Here's your parcel.", direction: "hear", source: STD },
      ],
    },
  ],
};
