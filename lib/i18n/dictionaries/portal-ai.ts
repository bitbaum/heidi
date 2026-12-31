import type { AiFeature, Audience } from "../../config/ai-allowances.ts";
import { pick, type PerLocale } from "./portal.ts";

/** AI costs (`/manage/money/ai`): teaser spending, the AI side of acquisition cost, use per feature, allowances. */
export type AiCostWords = {
  link: string;
  linkBody: string;
  title: string;
  lead: string;
  unreadable: string;
  today: string;
  todayLead: string;
  billed: string;
  list: string;
  ofCeiling: (spent: string, ceiling: string) => string;
  noCeiling: string;
  basisIs: Record<"billed" | "list", string>;
  paused: string;
  running: string;
  month: string;
  prev: string;
  next: string;
  perSignup: string;
  perNewPayer: string;
  servedPerPayer: string;
  signups: (n: number) => string;
  newPayers: (n: number) => string;
  payers: (n: number) => string;
  nobody: string;
  atList: (amount: string) => string;
  byFeature: string;
  byFeatureLead: string;
  noUse: string;
  cols: Record<"feature" | "tier" | "people" | "uses" | "calls" | "units" | "billed" | "list", string>;
  features: Record<AiFeature, string>;
  tiers: Record<"guest" | "free" | "plus" | "max" | "own-key" | "system", string>;
  allowances: string;
  allowancesLead: string;
  audiences: Record<Audience, string>;
  per: Record<"ever" | "day" | "block", string>;
  seconds: string;
  off: string;
  notCounted: string;
  where: string;
  francCap: (tier: string, amount: string) => string;
  /** A visitor's one role play (`chat/guest.ts`), beside the two answers of the table. */
  guestScene: (answers: number) => string;
  ceilingSetting: string;
};

const en: AiCostWords = {
  link: "AI costs",
  linkBody: "What the free teasers cost today against the daily ceiling, what a sign-up and a paying person cost in AI, and which feature spends.",
  title: "AI costs",
  lead: "Only AI that Heidi pays for or could pay for: chat, checks, written texts, dictation, voice. Practice, lessons and games cost nothing and are not here. Billed: what Heidi is really charged. At list price: what the same use would cost if the free tiers charged.",
  unreadable: "The AI usage could not be read. If this deployment has not run migration 0078 yet, it will appear once it has.",
  today: "Today (UTC)",
  todayLead: "Guests and free accounts together. Once the ceiling is reached, their AI features rest until midnight UTC; paying people are never paused.",
  billed: "Billed",
  list: "At list price",
  ofCeiling: (spent, ceiling) => `${spent} of ${ceiling}`,
  noCeiling: "No daily ceiling is set.",
  basisIs: { billed: "The ceiling counts what is billed.", list: "The ceiling counts list prices." },
  paused: "Teasers are paused now",
  running: "Teasers are running",
  month: "Month",
  prev: "Previous month",
  next: "Next month",
  perSignup: "Teaser cost per sign-up",
  perNewPayer: "Teaser cost per new paying person",
  servedPerPayer: "AI cost per paying person",
  signups: (n) => (n === 1 ? "1 sign-up" : `${n} sign-ups`),
  newPayers: (n) => (n === 1 ? "1 first payment" : `${n} first payments`),
  payers: (n) => (n === 1 ? "1 person paid" : `${n} people paid`),
  nobody: "nobody yet",
  atList: (amount) => `${amount} at list price`,
  byFeature: "By feature",
  byFeatureLead: "The month's use, dearest at list price first. Clips are dictation; seconds are server voice.",
  noUse: "No AI use recorded this month.",
  cols: { feature: "Feature", tier: "Who", people: "People", uses: "Uses", calls: "Calls", units: "Clips / s", billed: "Billed", list: "List" },
  features: { chat: "Chat", speaking: "Speaking check", reading: "Written for you", dictation: "Dictation", coach: "Review", voice: "Server voice", writing: "Writing help", tone: "Tone check", table: "Stammtisch", video: "Video questions", retell: "Retelling", path: "Learning path", scene: "Conversation written for you" },
  tiers: { guest: "Guest", free: "Free", plus: "Plus", max: "Max", "own-key": "Own key", system: "Heidi itself" },
  allowances: "Allowances",
  allowancesLead: "Read live from the server's settings: change the setting named under a number and restart, no code change. A plan's number never falls below the one beneath it.",
  audiences: { guest: "Guest (ever)", free: "Free", plus: "Plus", max: "Max" },
  per: { ever: "ever", day: "a day", block: "per 30 days" },
  seconds: "s",
  off: "off",
  notCounted: "not counted",
  where: "Where each number is set",
  francCap: (tier, amount) => `${tier}: at most ${amount} of AI per 30 days (or a share of what they paid, if less)`,
  guestScene: (n) => `Visitors also play one role play to its end: at most ${n} answers, once`,
  ceilingSetting: "Ceiling",
};

const de: AiCostWords = {
  link: "KI-Kosten",
  linkBody: "Was die Gratis-Kostproben heute kosten, gemessen an der Tagesgrenze, was eine Anmeldung und eine zahlende Person an KI kosten, und welche Funktion ausgibt.",
  title: "KI-Kosten",
  lead: "Nur KI, die Heidi bezahlt oder bezahlen könnte: Chat, Prüfungen, geschriebene Texte, Diktat, Stimme. Üben, Lektionen und Spiele kosten nichts und stehen nicht hier. Verrechnet: was Heidi wirklich bezahlt. Zum Listenpreis: was dieselbe Nutzung kostete, wenn die Gratis-Kontingente etwas kosteten.",
  unreadable: "Die KI-Nutzung liess sich nicht lesen. Ist Migration 0078 hier noch nicht gelaufen, erscheint sie danach.",
  today: "Heute (UTC)",
  todayLead: "Gäste und Gratis-Konten zusammen. Ist die Grenze erreicht, ruhen ihre KI-Funktionen bis Mitternacht UTC; Zahlende werden nie angehalten.",
  billed: "Verrechnet",
  list: "Zum Listenpreis",
  ofCeiling: (spent, ceiling) => `${spent} von ${ceiling}`,
  noCeiling: "Keine Tagesgrenze gesetzt.",
  basisIs: { billed: "Die Grenze zählt, was verrechnet wird.", list: "Die Grenze zählt Listenpreise." },
  paused: "Kostproben sind jetzt angehalten",
  running: "Kostproben laufen",
  month: "Monat",
  prev: "Vormonat",
  next: "Nächster Monat",
  perSignup: "Kostproben-Kosten pro Anmeldung",
  perNewPayer: "Kostproben-Kosten pro neue zahlende Person",
  servedPerPayer: "KI-Kosten pro zahlende Person",
  signups: (n) => (n === 1 ? "1 Anmeldung" : `${n} Anmeldungen`),
  newPayers: (n) => (n === 1 ? "1 erste Zahlung" : `${n} erste Zahlungen`),
  payers: (n) => (n === 1 ? "1 Person hat bezahlt" : `${n} Personen haben bezahlt`),
  nobody: "noch niemand",
  atList: (amount) => `${amount} zum Listenpreis`,
  byFeature: "Nach Funktion",
  byFeatureLead: "Die Nutzung im Monat, die teuerste zum Listenpreis zuerst. Clips sind Diktat, Sekunden Server-Stimme.",
  noUse: "In diesem Monat keine KI-Nutzung erfasst.",
  cols: { feature: "Funktion", tier: "Wer", people: "Personen", uses: "Nutzungen", calls: "Aufrufe", units: "Clips / s", billed: "Verrechnet", list: "Liste" },
  features: { chat: "Chat", speaking: "Sprechprüfung", reading: "Für dich geschrieben", dictation: "Diktat", coach: "Rückblick", voice: "Server-Stimme", writing: "Schreibhilfe", tone: "Tonprüfung", table: "Stammtisch", video: "Videofragen", retell: "Nacherzählen", path: "Lernweg", scene: "Gespräch für dich geschrieben" },
  tiers: { guest: "Gast", free: "Gratis", plus: "Plus", max: "Max", "own-key": "Eigener Schlüssel", system: "Heidi selbst" },
  allowances: "Kontingente",
  allowancesLead: "Live aus den Server-Einstellungen gelesen: die Einstellung unter einer Zahl ändern und neu starten, ohne Code-Änderung. Die Zahl eines Abos fällt nie unter die der Stufe darunter.",
  audiences: { guest: "Gast (insgesamt)", free: "Gratis", plus: "Plus", max: "Max" },
  per: { ever: "insgesamt", day: "pro Tag", block: "pro 30 Tage" },
  seconds: "s",
  off: "aus",
  notCounted: "nicht gezählt",
  where: "Wo jede Zahl eingestellt wird",
  francCap: (tier, amount) => `${tier}: höchstens ${amount} KI pro 30 Tage (oder ein Anteil dessen, was bezahlt wurde, wenn weniger)`,
  guestScene: (n) => `Besuchende spielen dazu ein Rollenspiel bis zum Schluss: höchstens ${n} Antworten, einmal`,
  ceilingSetting: "Grenze",
};

const gsw: AiCostWords = {
  ...de,
  where: "Wo jedi Zahl iigstellt wird",
  lead: "Nur KI, wo d Heidi zahlt oder chönnt zahle: Chat, Prüefige, gschribni Text, Diktat, Stimm. Üebe, Lektione und Spiil chöschted nüüt und stönd nöd do. Verrächnet: was d Heidi würkli zahlt. Zum Listepriis: was die gliich Nutzig chöscht, wänn d Gratis-Kontingent öppis chöschtid.",
  todayLead: "Gäscht und Gratis-Konte zäme. Isch d Gränze erreicht, rüebed iri KI-Funktione bis Mitternacht UTC; wer zahlt, wird nie aaghalte.",
  noUse: "I däm Monet kei KI-Nutzig erfasst.",
  nobody: "no niemer",
};

const fr: AiCostWords = {
  link: "Coûts de l’IA",
  linkBody: "Ce que coûtent aujourd’hui les essais gratuits face au plafond quotidien, ce qu’une inscription et une personne payante coûtent en IA, et quelle fonction dépense.",
  title: "Coûts de l’IA",
  lead: "Seulement l’IA que Heidi paie ou pourrait payer : chat, vérifications, textes écrits, dictée, voix. Exercices, leçons et jeux ne coûtent rien et n’apparaissent pas ici. Facturé : ce que Heidi paie vraiment. Au prix catalogue : ce que coûterait le même usage si les offres gratuites étaient facturées.",
  unreadable: "L’usage de l’IA n’a pas pu être lu. Si la migration 0078 n’a pas encore tourné ici, il apparaîtra ensuite.",
  today: "Aujourd’hui (UTC)",
  todayLead: "Invités et comptes gratuits ensemble. Une fois le plafond atteint, leurs fonctions d’IA se reposent jusqu’à minuit UTC ; les personnes payantes ne sont jamais arrêtées.",
  billed: "Facturé",
  list: "Prix catalogue",
  ofCeiling: (spent, ceiling) => `${spent} sur ${ceiling}`,
  noCeiling: "Aucun plafond quotidien n’est fixé.",
  basisIs: { billed: "Le plafond compte ce qui est facturé.", list: "Le plafond compte les prix catalogue." },
  paused: "Les essais sont en pause",
  running: "Les essais tournent",
  month: "Mois",
  prev: "Mois précédent",
  next: "Mois suivant",
  perSignup: "Coût des essais par inscription",
  perNewPayer: "Coût des essais par nouvelle personne payante",
  servedPerPayer: "Coût de l’IA par personne payante",
  signups: (n) => (n === 1 ? "1 inscription" : `${n} inscriptions`),
  newPayers: (n) => (n === 1 ? "1 premier paiement" : `${n} premiers paiements`),
  payers: (n) => (n === 1 ? "1 personne a payé" : `${n} personnes ont payé`),
  nobody: "personne encore",
  atList: (amount) => `${amount} au prix catalogue`,
  byFeature: "Par fonction",
  byFeatureLead: "L’usage du mois, la plus chère au prix catalogue d’abord. Les clips sont la dictée ; les secondes, la voix du serveur.",
  noUse: "Aucun usage de l’IA enregistré ce mois-ci.",
  cols: { feature: "Fonction", tier: "Qui", people: "Personnes", uses: "Usages", calls: "Appels", units: "Clips / s", billed: "Facturé", list: "Catalogue" },
  features: { chat: "Chat", speaking: "Vérification orale", reading: "Écrit pour toi", dictation: "Dictée", coach: "Bilan", voice: "Voix du serveur", writing: "Aide à l’écriture", tone: "Vérification du ton", table: "Stammtisch", video: "Questions vidéo", retell: "Raconter", path: "Parcours", scene: "Conversation écrite pour toi" },
  tiers: { guest: "Invité", free: "Gratuit", plus: "Plus", max: "Max", "own-key": "Clé propre", system: "Heidi elle-même" },
  allowances: "Quotas",
  allowancesLead: "Lus en direct dans les réglages du serveur : change le réglage nommé sous un nombre et redémarre, sans toucher au code. Le nombre d’une offre ne descend jamais sous celui du niveau inférieur.",
  audiences: { guest: "Invité (en tout)", free: "Gratuit", plus: "Plus", max: "Max" },
  per: { ever: "en tout", day: "par jour", block: "par 30 jours" },
  seconds: "s",
  off: "désactivé",
  notCounted: "non compté",
  where: "Où chaque nombre se règle",
  francCap: (tier, amount) => `${tier} : au plus ${amount} d’IA par 30 jours (ou une part de ce qui a été payé, si c’est moins)`,
  guestScene: (n) => `Sans compte, on joue aussi un jeu de rôle jusqu’au bout : au plus ${n} réponses, une seule fois`,
  ceilingSetting: "Plafond",
};

const it: AiCostWords = {
  link: "Costi dell’IA",
  linkBody: "Quanto costano oggi le prove gratuite rispetto al tetto giornaliero, quanto costano in IA un’iscrizione e una persona pagante, e quale funzione spende.",
  title: "Costi dell’IA",
  lead: "Solo l’IA che Heidi paga o potrebbe pagare: chat, verifiche, testi scritti, dettatura, voce. Esercizi, lezioni e giochi non costano nulla e non sono qui. Fatturato: ciò che Heidi paga davvero. A prezzo di listino: quanto costerebbe lo stesso uso se le offerte gratuite fossero a pagamento.",
  unreadable: "Non è stato possibile leggere l’uso dell’IA. Se qui la migrazione 0078 non è ancora stata eseguita, apparirà dopo.",
  today: "Oggi (UTC)",
  todayLead: "Ospiti e account gratuiti insieme. Raggiunto il tetto, le loro funzioni di IA riposano fino a mezzanotte UTC; chi paga non viene mai fermato.",
  billed: "Fatturato",
  list: "A listino",
  ofCeiling: (spent, ceiling) => `${spent} di ${ceiling}`,
  noCeiling: "Nessun tetto giornaliero impostato.",
  basisIs: { billed: "Il tetto conta ciò che è fatturato.", list: "Il tetto conta i prezzi di listino." },
  paused: "Le prove sono in pausa",
  running: "Le prove sono attive",
  month: "Mese",
  prev: "Mese precedente",
  next: "Mese successivo",
  perSignup: "Costo delle prove per iscrizione",
  perNewPayer: "Costo delle prove per nuova persona pagante",
  servedPerPayer: "Costo dell’IA per persona pagante",
  signups: (n) => (n === 1 ? "1 iscrizione" : `${n} iscrizioni`),
  newPayers: (n) => (n === 1 ? "1 primo pagamento" : `${n} primi pagamenti`),
  payers: (n) => (n === 1 ? "1 persona ha pagato" : `${n} persone hanno pagato`),
  nobody: "ancora nessuno",
  atList: (amount) => `${amount} a listino`,
  byFeature: "Per funzione",
  byFeatureLead: "L’uso del mese, la più cara a listino per prima. Le clip sono dettatura; i secondi, voce del server.",
  noUse: "Nessun uso dell’IA registrato questo mese.",
  cols: { feature: "Funzione", tier: "Chi", people: "Persone", uses: "Usi", calls: "Chiamate", units: "Clip / s", billed: "Fatturato", list: "Listino" },
  features: { chat: "Chat", speaking: "Verifica orale", reading: "Scritto per te", dictation: "Dettatura", coach: "Bilancio", voice: "Voce del server", writing: "Aiuto alla scrittura", tone: "Verifica del tono", table: "Stammtisch", video: "Domande sui video", retell: "Raccontare", path: "Percorso", scene: "Conversazione scritta per te" },
  tiers: { guest: "Ospite", free: "Gratuito", plus: "Plus", max: "Max", "own-key": "Chiave propria", system: "Heidi stessa" },
  allowances: "Contingenti",
  allowancesLead: "Letti dal vivo dalle impostazioni del server: cambia l’impostazione indicata sotto un numero e riavvia, senza modificare il codice. Il numero di un piano non scende mai sotto quello del livello inferiore.",
  audiences: { guest: "Ospite (in tutto)", free: "Gratuito", plus: "Plus", max: "Max" },
  per: { ever: "in tutto", day: "al giorno", block: "ogni 30 giorni" },
  seconds: "s",
  off: "spento",
  notCounted: "non contato",
  where: "Dove si imposta ogni numero",
  francCap: (tier, amount) => `${tier}: al massimo ${amount} di IA ogni 30 giorni (o una parte di ciò che è stato pagato, se inferiore)`,
  guestScene: (n) => `Chi non ha un conto fa anche un gioco di ruolo fino alla fine: al massimo ${n} risposte, una volta`,
  ceilingSetting: "Tetto",
};

const rm: AiCostWords = {
  link: "Custs da la IA",
  linkBody: "Quai che las emprovas gratuitas custan oz, cumparà cun il limit dal di, quai ch’ina annunzia ed ina persuna che paja custan en IA, e tge funcziun spenda.",
  title: "Custs da la IA",
  lead: "Mo IA che Heidi paja u pudess pajar: chat, controllas, texts scrits, dictat, vusch. Exercizis, lecziuns e gieus na custan nagut e n’èn betg qua. Quintà: quai che Heidi paja propi. Tenor pretsch da glista: quai che la medema utilisaziun custass, sche las purschidas gratuitas custassan.",
  unreadable: "L’utilisaziun da la IA n’ha betg pudì vegnir legida. Sche la migraziun 0078 n’è anc betg passada qua, cumpara ella suenter.",
  today: "Oz (UTC)",
  todayLead: "Giasts e contos gratuits ensemen. Cur ch’il limit è cuntanschì, ruassan lur funcziuns da IA fin mesanotg UTC; tgi che paja na vegn mai fermà.",
  billed: "Quintà",
  list: "Pretsch da glista",
  ofCeiling: (spent, ceiling) => `${spent} da ${ceiling}`,
  noCeiling: "Nagin limit dal di fixà.",
  basisIs: { billed: "Il limit quinta quai ch’è quintà.", list: "Il limit quinta pretschs da glista." },
  paused: "Las emprovas ruassan ussa",
  running: "Las emprovas curran",
  month: "Mais",
  prev: "Mais precedent",
  next: "Proxim mais",
  perSignup: "Custs da las emprovas per annunzia",
  perNewPayer: "Custs da las emprovas per nova persuna che paja",
  servedPerPayer: "Custs da la IA per persuna che paja",
  signups: (n) => (n === 1 ? "1 annunzia" : `${n} annunzias`),
  newPayers: (n) => (n === 1 ? "1 emprim pajament" : `${n} emprims pajaments`),
  payers: (n) => (n === 1 ? "1 persuna ha pajà" : `${n} persunas han pajà`),
  nobody: "anc nagin",
  atList: (amount) => `${amount} tenor pretsch da glista`,
  byFeature: "Tenor funcziun",
  byFeatureLead: "L’utilisaziun dal mais, la pli chara tenor pretsch da glista l’emprima. Clips èn dictat; secundas èn vusch dal server.",
  noUse: "Nagina utilisaziun da IA registrada quest mais.",
  cols: { feature: "Funcziun", tier: "Tgi", people: "Persunas", uses: "Utilisaziuns", calls: "Clamadas", units: "Clips / s", billed: "Quintà", list: "Glista" },
  features: { chat: "Chat", speaking: "Controlla dal discurrer", reading: "Scrit per tai", dictation: "Dictat", coach: "Retrospectiva", voice: "Vusch dal server", writing: "Agid per scriver", tone: "Controlla dal tun", table: "Stammtisch", video: "Dumondas davart videos", retell: "Raquintar", path: "Via d’emprender", scene: "Discurs scrit per tai" },
  tiers: { guest: "Giast", free: "Gratuit", plus: "Plus", max: "Max", "own-key": "Clav atgna", system: "Heidi sezza" },
  allowances: "Contingents",
  allowancesLead: "Legids directamain dals parameters dal server: mida il parameter numnà sut in dumber e reaviva, senza midar il code. Il dumber d’in abunament na croda mai sut quel dal stgalim sut el.",
  audiences: { guest: "Giast (en tut)", free: "Gratuit", plus: "Plus", max: "Max" },
  per: { ever: "en tut", day: "per di", block: "per 30 dis" },
  seconds: "s",
  off: "deactivà",
  notCounted: "betg quintà",
  where: "Nua che mintga dumber vegn fixà",
  francCap: (tier, amount) => `${tier}: maximalmain ${amount} IA per 30 dis (u ina part da quai ch’è vegnì pajà, sche quai è main)`,
  guestScene: (n) => `Visitaders fan era in gieu da rolla fin a la fin: maximalmain ${n} respostas, ina giada`,
  ceilingSetting: "Limit",
};

const ru: AiCostWords = {
  link: "Расходы на ИИ",
  linkBody: "Сколько сегодня стоят бесплатные пробы относительно дневного потолка, сколько ИИ стоит одна регистрация и один платящий человек и какая функция тратит.",
  title: "Расходы на ИИ",
  lead: "Только ИИ, за который Heidi платит или мог бы платить: чат, проверки, написанные тексты, диктовка, голос. Упражнения, уроки и игры ничего не стоят и здесь не показаны. Выставлено: сколько Heidi платит на самом деле. По прейскуранту: сколько стоило бы то же использование, если бы бесплатные лимиты были платными.",
  unreadable: "Не удалось прочитать использование ИИ. Если миграция 0078 здесь ещё не выполнена, данные появятся после неё.",
  today: "Сегодня (UTC)",
  todayLead: "Гости и бесплатные аккаунты вместе. Когда потолок достигнут, их функции ИИ отдыхают до полуночи UTC; платящих никогда не останавливают.",
  billed: "Выставлено",
  list: "По прейскуранту",
  ofCeiling: (spent, ceiling) => `${spent} из ${ceiling}`,
  noCeiling: "Дневной потолок не задан.",
  basisIs: { billed: "Потолок считает выставленные суммы.", list: "Потолок считает цены по прейскуранту." },
  paused: "Пробы сейчас приостановлены",
  running: "Пробы работают",
  month: "Месяц",
  prev: "Предыдущий месяц",
  next: "Следующий месяц",
  perSignup: "Стоимость проб на регистрацию",
  perNewPayer: "Стоимость проб на нового платящего",
  servedPerPayer: "Расходы на ИИ на платящего",
  signups: (n) => `регистраций: ${n}`,
  newPayers: (n) => `первых оплат: ${n}`,
  payers: (n) => `заплатили: ${n}`,
  nobody: "пока никого",
  atList: (amount) => `${amount} по прейскуранту`,
  byFeature: "По функциям",
  byFeatureLead: "Использование за месяц, самое дорогое по прейскуранту сначала. Клипы — диктовка, секунды — голос сервера.",
  noUse: "В этом месяце использование ИИ не записано.",
  cols: { feature: "Функция", tier: "Кто", people: "Люди", uses: "Использования", calls: "Вызовы", units: "Клипы / с", billed: "Выставлено", list: "Прейскурант" },
  features: { chat: "Чат", speaking: "Проверка речи", reading: "Написано для тебя", dictation: "Диктовка", coach: "Обзор", voice: "Голос сервера", writing: "Помощь с письмом", tone: "Проверка тона", table: "Stammtisch", video: "Вопросы к видео", retell: "Пересказ", path: "Учебный путь", scene: "Разговор, написанный для тебя" },
  tiers: { guest: "Гость", free: "Бесплатно", plus: "Plus", max: "Max", "own-key": "Свой ключ", system: "Сам Heidi" },
  allowances: "Лимиты",
  allowancesLead: "Читаются напрямую из настроек сервера: измени настройку, указанную под числом, и перезапусти, без изменения кода. Число тарифа никогда не бывает ниже, чем у уровня под ним.",
  audiences: { guest: "Гость (всего)", free: "Бесплатно", plus: "Plus", max: "Max" },
  per: { ever: "всего", day: "в день", block: "за 30 дней" },
  seconds: "с",
  off: "выкл.",
  notCounted: "не считается",
  where: "Где задаётся каждое число",
  francCap: (tier, amount) => `${tier}: не больше ${amount} на ИИ за 30 дней (или доля оплаченного, если она меньше)`,
  guestScene: (n) => `Без аккаунта можно пройти ещё одну ролевую игру до конца: не больше ${n} ответов, один раз`,
  ceilingSetting: "Потолок",
};

export const AI_COST_WORDS: PerLocale<AiCostWords> = { de, gsw, fr, it, rm, en, ru };
export const aiCostWords = (locale: string) => pick(AI_COST_WORDS, locale);
