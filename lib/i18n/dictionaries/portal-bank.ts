import { pick, type PerLocale } from "./portal.ts";

/** The bank statement page (`/manage/money/bank`): read a camt.053 file, take its closing balance as cash. */
export type BankWords = {
  link: string;
  linkBody: string;
  title: string;
  lead: string;
  file: string;
  fileHint: string;
  read: string;
  choose: string;
  noFile: string;
  account: string;
  closing: string;
  opening: string;
  entries: string;
  credits: string;
  debits: string;
  ties: string;
  tiesNot: string;
  tiesUnknown: string;
  use: string;
  useHint: string;
  overdrawn: string;
  otherCurrency: string;
  saved: string;
  latest: string;
  error: string;
  tooBig: string;
  stored: string;
  date: string;
  who: string;
  text: string;
  amount: string;
  more: string;
  paymentsTitle: string;
  paymentsLead: string;
  category: string;
  pick: string;
  known: string;
  addOnce: string;
  addMonthly: string;
  added: string;
};

const en: BankWords = {
  link: "Bank statement",
  linkBody: "Read the statement file from your bank and take cash from it, instead of typing it.",
  title: "Cash from the bank statement",
  lead: "Download the end-of-day statement from your e-banking as a camt.053 file (XML) and choose it here. The page reads it and shows what it found. Nothing is kept until you take the balance as cash.",
  file: "Statement file (camt.053, XML)",
  fileHint: "In most e-banking: account statements, then download, format camt.053 or ISO 20022.",
  read: "Read the file",
  choose: "Choose the file",
  noFile: "No file chosen yet",
  account: "Account",
  closing: "Closing balance",
  opening: "Opening balance",
  entries: "Bookings",
  credits: "In",
  debits: "Out",
  ties: "Opening balance plus the bookings gives the closing balance, to the cent.",
  tiesNot: "Opening balance plus the bookings does not give the closing balance. The file may be incomplete: ask the bank before using it.",
  tiesUnknown: "The file has no opening balance, so the bookings cannot be checked against it.",
  use: "Take this balance as cash",
  useHint: "Runway, covenants and the packs use the latest cash. It is saved like a balance typed on the costs page.",
  overdrawn: "The account is overdrawn. Cash below zero cannot be saved yet: enter the loan or the overdraft on the costs page.",
  otherCurrency: "This account is in {currency}, the books are in CHF. Only CHF balances are taken as cash.",
  saved: "Saved. Cash now comes from the statement.",
  latest: "Cash in the books: {amount} on {day}.",
  error: "That did not work. Nothing was saved.",
  tooBig: "The file is larger than 1 MB. Download a single day or a single month.",
  stored: "Only what you take or add is saved. The other bookings are shown here and not kept.",
  date: "Booked",
  who: "From or to",
  text: "Text",
  amount: "Amount",
  more: "and {n} more bookings",
  paymentsTitle: "Payments out: which are costs?",
  paymentsLead: "Add the ones that are costs, in one tap each. VAT, loan repayments and transfers to your own accounts are not costs: leave them out. A category is preselected when the payee is known.",
  category: "Category",
  pick: "Choose a category",
  known: "Probably already in your costs: «{note}»",
  addOnce: "+ Once",
  addMonthly: "+ Monthly",
  added: "Added to costs",
};

const de: BankWords = {
  link: "Kontoauszug",
  linkBody: "Die Auszugsdatei der Bank einlesen und die Liquidität daraus übernehmen, statt sie abzutippen.",
  title: "Liquidität aus dem Kontoauszug",
  lead: "Lade im E-Banking den Tagesauszug als camt.053-Datei (XML) herunter und wähle sie hier. Die Seite liest sie und zeigt, was sie gefunden hat. Gespeichert wird erst, wenn du den Saldo als Liquidität übernimmst.",
  file: "Auszugsdatei (camt.053, XML)",
  fileHint: "In den meisten E-Bankings: Kontoauszüge, dann Download, Format camt.053 oder ISO 20022.",
  read: "Datei lesen",
  choose: "Datei wählen",
  noFile: "Noch keine Datei gewählt",
  account: "Konto",
  closing: "Schlusssaldo",
  opening: "Anfangssaldo",
  entries: "Buchungen",
  credits: "Ein",
  debits: "Aus",
  ties: "Anfangssaldo plus Buchungen ergibt den Schlusssaldo, auf den Rappen.",
  tiesNot: "Anfangssaldo plus Buchungen ergibt nicht den Schlusssaldo. Die Datei ist vielleicht unvollständig: frag die Bank, bevor du sie verwendest.",
  tiesUnknown: "Die Datei hat keinen Anfangssaldo, darum lassen sich die Buchungen nicht prüfen.",
  use: "Saldo als Liquidität übernehmen",
  useHint: "Runway, Covenants und die Berichte nehmen die neuste Liquidität. Sie wird gespeichert wie ein Saldo, der auf der Kostenseite eingetippt wurde.",
  overdrawn: "Das Konto ist überzogen. Liquidität unter null lässt sich noch nicht speichern: trag den Kredit oder die Überziehung auf der Kostenseite ein.",
  otherCurrency: "Dieses Konto ist in {currency}, die Buchhaltung in CHF. Übernommen werden nur CHF-Salden.",
  saved: "Gespeichert. Die Liquidität kommt jetzt aus dem Auszug.",
  latest: "Liquidität in den Büchern: {amount} am {day}.",
  error: "Das hat nicht geklappt. Nichts wurde gespeichert.",
  tooBig: "Die Datei ist grösser als 1 MB. Lade einen einzelnen Tag oder Monat herunter.",
  stored: "Gespeichert wird nur, was du übernimmst oder hinzufügst. Die übrigen Buchungen werden hier gezeigt und nicht behalten.",
  date: "Gebucht",
  who: "Von oder an",
  text: "Text",
  amount: "Betrag",
  more: "und {n} weitere Buchungen",
  paymentsTitle: "Zahlungen: welche sind Kosten?",
  paymentsLead: "Füge die Kosten mit je einem Tipp hinzu. MWST, Kreditrückzahlungen und Überträge auf eigene Konten sind keine Kosten: lass sie weg. Ist der Empfänger bekannt, ist eine Kategorie vorgewählt.",
  category: "Kategorie",
  pick: "Kategorie wählen",
  known: "Wohl schon in den Kosten: «{note}»",
  addOnce: "+ Einmalig",
  addMonthly: "+ Monatlich",
  added: "Zu den Kosten hinzugefügt",
};

const gsw: BankWords = {
  ...de,
  lead: "Lad im E-Banking de Tagesuszug als camt.053-Datei (XML) abe und wähl en da. D Siite liest en und zeigt, was si gfunde hät. Gspeicheret wird ersch, wenn du de Saldo als Liquidität übernimmsch.",
  tiesNot: "Afangssaldo plus Buechige git nöd de Schlusssaldo. D Datei isch vilicht nöd vollständig: frög d Bank, bevor du si bruuchsch.",
  tiesUnknown: "D Datei hät kän Afangssaldo, drum chönd d Buechige nöd prüeft werde.",
  error: "Das hät nöd klappet. Nüt isch gspeicheret worde.",
  tooBig: "D Datei isch grösser als 1 MB. Lad en einzelne Tag oder Monet abe.",
  stored: "Gspeicheret wird nur, was du übernimmsch oder dezuetuesch. Di andere Buechige werded da zeigt und nöd bhalte.",
};

const fr: BankWords = {
  link: "Relevé bancaire",
  linkBody: "Lire le fichier de relevé de la banque et en reprendre les liquidités, au lieu de les saisir.",
  title: "Liquidités depuis le relevé bancaire",
  lead: "Téléchargez dans l’e-banking le relevé de fin de journée au format camt.053 (XML) et choisissez-le ici. La page le lit et montre ce qu’elle a trouvé. Rien n’est enregistré avant que vous repreniez le solde comme liquidités.",
  file: "Fichier de relevé (camt.053, XML)",
  fileHint: "Dans la plupart des e-bankings : relevés de compte, puis télécharger, format camt.053 ou ISO 20022.",
  read: "Lire le fichier",
  choose: "Choisir le fichier",
  noFile: "Aucun fichier choisi",
  account: "Compte",
  closing: "Solde de clôture",
  opening: "Solde d’ouverture",
  entries: "Écritures",
  credits: "Entrées",
  debits: "Sorties",
  ties: "Le solde d’ouverture plus les écritures donne le solde de clôture, au centime près.",
  tiesNot: "Le solde d’ouverture plus les écritures ne donne pas le solde de clôture. Le fichier est peut-être incomplet : demandez à la banque avant de l’utiliser.",
  tiesUnknown: "Le fichier n’a pas de solde d’ouverture : les écritures ne peuvent pas être vérifiées.",
  use: "Reprendre ce solde comme liquidités",
  useHint: "La piste de trésorerie, les covenants et les rapports utilisent les liquidités les plus récentes. Elles sont enregistrées comme un solde saisi sur la page des coûts.",
  overdrawn: "Le compte est à découvert. Des liquidités négatives ne peuvent pas encore être enregistrées : saisissez le crédit ou le découvert sur la page des coûts.",
  otherCurrency: "Ce compte est en {currency}, la comptabilité en CHF. Seuls les soldes en CHF sont repris.",
  saved: "Enregistré. Les liquidités viennent maintenant du relevé.",
  latest: "Liquidités dans les livres : {amount} au {day}.",
  error: "Cela n’a pas fonctionné. Rien n’a été enregistré.",
  tooBig: "Le fichier dépasse 1 Mo. Téléchargez un seul jour ou un seul mois.",
  stored: "Seul ce que vous reprenez ou ajoutez est enregistré. Les autres écritures sont affichées ici et ne sont pas conservées.",
  date: "Comptabilisé",
  who: "De ou à",
  text: "Texte",
  amount: "Montant",
  more: "et {n} autres écritures",
  paymentsTitle: "Paiements sortants : lesquels sont des coûts ?",
  paymentsLead: "Ajoutez ceux qui sont des coûts, d’un geste chacun. La TVA, les remboursements de crédit et les virements vers vos propres comptes ne sont pas des coûts : laissez-les. Une catégorie est présélectionnée quand le bénéficiaire est connu.",
  category: "Catégorie",
  pick: "Choisir une catégorie",
  known: "Sans doute déjà dans vos coûts : «{note}»",
  addOnce: "+ Une fois",
  addMonthly: "+ Chaque mois",
  added: "Ajouté aux coûts",
};

const it: BankWords = {
  link: "Estratto conto",
  linkBody: "Leggere il file dell’estratto della banca e riprenderne la liquidità, invece di digitarla.",
  title: "Liquidità dall’estratto conto",
  lead: "Scarica dall’e-banking l’estratto di fine giornata come file camt.053 (XML) e sceglilo qui. La pagina lo legge e mostra cosa ha trovato. Nulla viene salvato finché non riprendi il saldo come liquidità.",
  file: "File dell’estratto (camt.053, XML)",
  fileHint: "Nella maggior parte degli e-banking: estratti conto, poi scarica, formato camt.053 o ISO 20022.",
  read: "Leggi il file",
  choose: "Scegli il file",
  noFile: "Nessun file scelto",
  account: "Conto",
  closing: "Saldo finale",
  opening: "Saldo iniziale",
  entries: "Registrazioni",
  credits: "Entrate",
  debits: "Uscite",
  ties: "Il saldo iniziale più le registrazioni dà il saldo finale, al centesimo.",
  tiesNot: "Il saldo iniziale più le registrazioni non dà il saldo finale. Il file forse è incompleto: chiedi alla banca prima di usarlo.",
  tiesUnknown: "Il file non ha un saldo iniziale, quindi le registrazioni non si possono verificare.",
  use: "Riprendi il saldo come liquidità",
  useHint: "La runway, i covenant e i rapporti usano la liquidità più recente. Viene salvata come un saldo digitato nella pagina dei costi.",
  overdrawn: "Il conto è scoperto. Una liquidità sotto zero non si può ancora salvare: inserisci il credito o lo scoperto nella pagina dei costi.",
  otherCurrency: "Questo conto è in {currency}, la contabilità in CHF. Si riprendono solo saldi in CHF.",
  saved: "Salvato. La liquidità ora viene dall’estratto.",
  latest: "Liquidità nei libri: {amount} al {day}.",
  error: "Non ha funzionato. Nulla è stato salvato.",
  tooBig: "Il file supera 1 MB. Scarica un solo giorno o un solo mese.",
  stored: "Si salva solo ciò che riprendi o aggiungi. Le altre registrazioni sono mostrate qui e non conservate.",
  date: "Registrato",
  who: "Da o a",
  text: "Testo",
  amount: "Importo",
  more: "e altre {n} registrazioni",
  paymentsTitle: "Pagamenti in uscita: quali sono costi?",
  paymentsLead: "Aggiungi quelli che sono costi, con un tocco ciascuno. IVA, rimborsi di crediti e trasferimenti sui tuoi conti non sono costi: lasciali fuori. Se il beneficiario è noto, una categoria è preselezionata.",
  category: "Categoria",
  pick: "Scegli una categoria",
  known: "Probabilmente già nei costi: «{note}»",
  addOnce: "+ Una volta",
  addMonthly: "+ Ogni mese",
  added: "Aggiunto ai costi",
};

const rm: BankWords = {
  link: "Extract dal conto",
  linkBody: "Leger la datoteca da l’extract da la banca e surpigliar la liquiditad, empè da la tippar.",
  title: "Liquiditad da l’extract dal conto",
  lead: "Chargia giu en l’e-banking l’extract da la fin dal di sco datoteca camt.053 (XML) e tscherna ella qua. La pagina la legia e mussa tge ch’ella ha chattà. Nagut na vegn memorisà avant che ti surpigliias il saldo sco liquiditad.",
  file: "Datoteca da l’extract (camt.053, XML)",
  fileHint: "En la gronda part dals e-bankings: extracts dal conto, lura chargiar giu, format camt.053 u ISO 20022.",
  read: "Leger la datoteca",
  choose: "Tscherner la datoteca",
  noFile: "Anc nagina datoteca tschernida",
  account: "Conto",
  closing: "Saldo final",
  opening: "Saldo inizial",
  entries: "Registraziuns",
  credits: "Entradas",
  debits: "Sortidas",
  ties: "Il saldo inizial plus las registraziuns dat il saldo final, sin il rap.",
  tiesNot: "Il saldo inizial plus las registraziuns na dat betg il saldo final. La datoteca è forsa incumpletta: dumonda la banca avant che l’utilisar.",
  tiesUnknown: "La datoteca n’ha nagin saldo inizial, perquai na pon las registraziuns betg vegnir controlladas.",
  use: "Surpigliar il saldo sco liquiditad",
  useHint: "La runway, ils covenants ed ils rapports utiliseschan la liquiditad la pli nova. Ella vegn memorisada sco in saldo tippà sin la pagina dals custs.",
  overdrawn: "Il conto è surtratg. Liquiditad sut nulla na po anc betg vegnir memorisada: endatescha il credit u la surtratga sin la pagina dals custs.",
  otherCurrency: "Quest conto è en {currency}, la contabilitad en CHF. Mo saldos en CHF vegnan surpigliads.",
  saved: "Memorisà. La liquiditad vegn ussa da l’extract.",
  latest: "Liquiditad en ils cudeschs: {amount} ils {day}.",
  error: "Quai n’ha betg funcziunà. Nagut n’è vegnì memorisà.",
  tooBig: "La datoteca è pli gronda che 1 MB. Chargia giu in sulet di u in sulet mais.",
  stored: "Mo quai che ti surpiglias u agiunschas vegn memorisà. Las autras registraziuns vegnan mussadas qua e betg tegnidas.",
  date: "Registrà",
  who: "Da u a",
  text: "Text",
  amount: "Import",
  more: "ed anc {n} registraziuns",
  paymentsTitle: "Pajaments: tge èn custs?",
  paymentsLead: "Agiunscha quels che èn custs, cun in tip mintgamai. TPV, restituziuns da credits e transferiments sin agens contos n’èn betg custs: als laschar davent. Sch’il retschavider è enconuschent, è ina categoria preselecziunada.",
  category: "Categoria",
  pick: "Tscherner ina categoria",
  known: "Probablamain gia en ils custs: «{note}»",
  addOnce: "+ Ina giada",
  addMonthly: "+ Mintga mais",
  added: "Agiuntà als custs",
};

const ru: BankWords = {
  link: "Банковская выписка",
  linkBody: "Прочитать файл выписки банка и взять из него остаток денег, а не вводить вручную.",
  title: "Деньги из банковской выписки",
  lead: "Скачайте в интернет-банке выписку на конец дня в формате camt.053 (XML) и выберите её здесь. Страница прочитает её и покажет, что нашла. Ничего не сохраняется, пока вы не возьмёте остаток как деньги на счёте.",
  file: "Файл выписки (camt.053, XML)",
  fileHint: "В большинстве интернет-банков: выписки по счёту, затем скачать, формат camt.053 или ISO 20022.",
  read: "Прочитать файл",
  choose: "Выбрать файл",
  noFile: "Файл ещё не выбран",
  account: "Счёт",
  closing: "Остаток на конец",
  opening: "Остаток на начало",
  entries: "Проводки",
  credits: "Приход",
  debits: "Расход",
  ties: "Остаток на начало плюс проводки даёт остаток на конец, до сантима.",
  tiesNot: "Остаток на начало плюс проводки не даёт остаток на конец. Файл, возможно, неполный: спросите банк, прежде чем использовать его.",
  tiesUnknown: "В файле нет остатка на начало, поэтому проводки нельзя сверить.",
  use: "Взять этот остаток как деньги",
  useHint: "Запас хода, ковенанты и отчёты используют самый свежий остаток. Он сохраняется так же, как остаток, введённый на странице расходов.",
  overdrawn: "Счёт в минусе. Отрицательный остаток пока нельзя сохранить: внесите кредит или овердрафт на странице расходов.",
  otherCurrency: "Этот счёт в {currency}, учёт ведётся в CHF. Берутся только остатки в CHF.",
  saved: "Сохранено. Остаток теперь берётся из выписки.",
  latest: "Деньги в учёте: {amount} на {day}.",
  error: "Не получилось. Ничего не сохранено.",
  tooBig: "Файл больше 1 МБ. Скачайте выписку за один день или один месяц.",
  stored: "Сохраняется только то, что вы берёте или добавляете. Остальные проводки показаны здесь и не хранятся.",
  date: "Проведено",
  who: "От кого или кому",
  text: "Текст",
  amount: "Сумма",
  more: "и ещё {n} проводок",
  paymentsTitle: "Исходящие платежи: что из этого расходы?",
  paymentsLead: "Добавьте расходы, по одному нажатию на каждый. НДС, погашение кредита и переводы на свои счета — не расходы: пропустите их. Если получатель известен, категория выбрана заранее.",
  category: "Категория",
  pick: "Выберите категорию",
  known: "Вероятно, уже есть в расходах: «{note}»",
  addOnce: "+ Разово",
  addMonthly: "+ Ежемесячно",
  added: "Добавлено в расходы",
};

export const BANK_WORDS: PerLocale<BankWords> = { de, gsw, fr, it, rm, en, ru };
export const bankWords = (locale: string) => pick(BANK_WORDS, locale);
