import { pick, type PerLocale } from "./portal.ts";

/** Customers counted once across payment methods (`/manage/money/customers`). */
export type IdentityWords = {
  link: string;
  linkBody: string;
  title: string;
  lead: string;
  customers: (months: number) => string;
  payers: string;
  multi: string;
  byMethod: string;
  method: string;
  effectTitle: string;
  effectLead: string;
  perPayer: string;
  once: string;
  churned: string;
  gained: string;
  fake: (amount: string) => string;
  noFake: string;
  none: string;
};

const en: IdentityWords = {
  link: "Customers, counted once",
  linkBody: "One customer however they pay, so changing card or provider is not churn.",
  title: "Customers, counted once",
  lead: "A customer is the account, whatever it paid with. Somebody who moves from card to bitcoin stays one customer: churn and growth are not inflated.",
  customers: (months) => `Paying customers, last ${months} complete months`,
  payers: "Payers, if counted per payment method",
  multi: "Paid by more than one method",
  byMethod: "Customers by payment method",
  method: "Method",
  effectTitle: "What a count per payment method would show",
  effectLead: "The same payments, once counted per payer and method, once per customer. MRR, complete months only.",
  perPayer: "Per payment method",
  once: "Counted once",
  churned: "MRR lost to churn",
  gained: "MRR from new and returning customers",
  fake: (amount) => `${amount} would have read as churn although the customers stayed.`,
  noFake: "No difference: nobody changed how they pay in these months.",
  none: "No payments in these months.",
};

const de: IdentityWords = {
  link: "Kunden, einmal gezählt",
  linkBody: "Ein Kunde, wie auch immer er zahlt: Wer Karte oder Anbieter wechselt, ist keine Kündigung.",
  title: "Kunden, einmal gezählt",
  lead: "Ein Kunde ist das Konto, womit es auch bezahlt hat. Wer von Karte zu Bitcoin wechselt, bleibt ein Kunde: Abgänge und Wachstum werden nicht aufgebläht.",
  customers: (months) => `Zahlende Kunden, letzte ${months} abgeschlossene Monate`,
  payers: "Zahler, wenn pro Zahlungsart gezählt",
  multi: "Mit mehr als einer Zahlungsart bezahlt",
  byMethod: "Kunden nach Zahlungsart",
  method: "Zahlungsart",
  effectTitle: "Was eine Zählung pro Zahlungsart zeigen würde",
  effectLead: "Dieselben Zahlungen, einmal pro Zahler und Zahlungsart gezählt, einmal pro Kunde. MRR, nur abgeschlossene Monate.",
  perPayer: "Pro Zahlungsart",
  once: "Einmal gezählt",
  churned: "MRR durch Abgänge verloren",
  gained: "MRR von neuen und zurückgekehrten Kunden",
  fake: (amount) => `${amount} hätten als Abgang gegolten, obwohl die Kunden geblieben sind.`,
  noFake: "Kein Unterschied: In diesen Monaten hat niemand die Zahlungsart gewechselt.",
  none: "Keine Zahlungen in diesen Monaten.",
};

const gsw: IdentityWords = {
  ...de,
  linkBody: "Ein Chund, egal wie er zahlt: Wer Charte oder Aabieter wächslet, hät nöd kündet.",
  lead: "En Chund isch s Konto, egal womit s zahlt hät. Wer vo de Charte zu Bitcoin wächslet, bliibt ein Chund: Abgäng und Wachstum wärded nöd ufbblase.",
  noFake: "Kein Unterschiid: I dene Mönet hät niemer d Zahligsart gwächslet.",
  none: "Kei Zahlige i dene Mönet.",
};

const fr: IdentityWords = {
  link: "Clients, comptés une fois",
  linkBody: "Un client, quel que soit son moyen de paiement : changer de carte ou de prestataire n’est pas une résiliation.",
  title: "Clients, comptés une fois",
  lead: "Un client, c’est le compte, quel que soit le moyen de paiement. Qui passe de la carte au bitcoin reste un seul client : l’attrition et la croissance ne sont pas gonflées.",
  customers: (months) => `Clients payants, ${months} derniers mois complets`,
  payers: "Payeurs, comptés par moyen de paiement",
  multi: "Ont payé par plus d’un moyen",
  byMethod: "Clients par moyen de paiement",
  method: "Moyen",
  effectTitle: "Ce que montrerait un comptage par moyen de paiement",
  effectLead: "Les mêmes paiements, comptés une fois par payeur et moyen, une fois par client. MRR, mois complets seulement.",
  perPayer: "Par moyen de paiement",
  once: "Comptés une fois",
  churned: "MRR perdu par attrition",
  gained: "MRR des clients nouveaux et revenus",
  fake: (amount) => `${amount} auraient compté comme attrition alors que les clients sont restés.`,
  noFake: "Aucune différence : personne n’a changé de moyen de paiement ces mois-ci.",
  none: "Aucun paiement ces mois-ci.",
};

const it: IdentityWords = {
  link: "Clienti, contati una volta",
  linkBody: "Un cliente, comunque paghi: cambiare carta o fornitore non è una disdetta.",
  title: "Clienti, contati una volta",
  lead: "Un cliente è l’account, con qualunque mezzo abbia pagato. Chi passa dalla carta ai bitcoin resta un cliente: abbandoni e crescita non sono gonfiati.",
  customers: (months) => `Clienti paganti, ultimi ${months} mesi completi`,
  payers: "Paganti, se contati per mezzo di pagamento",
  multi: "Hanno pagato con più di un mezzo",
  byMethod: "Clienti per mezzo di pagamento",
  method: "Mezzo",
  effectTitle: "Cosa mostrerebbe un conteggio per mezzo di pagamento",
  effectLead: "Gli stessi pagamenti, contati una volta per pagante e mezzo, una volta per cliente. MRR, solo mesi completi.",
  perPayer: "Per mezzo di pagamento",
  once: "Contati una volta",
  churned: "MRR perso per abbandoni",
  gained: "MRR da clienti nuovi e tornati",
  fake: (amount) => `${amount} sarebbero risultati abbandoni, anche se i clienti sono rimasti.`,
  noFake: "Nessuna differenza: in questi mesi nessuno ha cambiato mezzo di pagamento.",
  none: "Nessun pagamento in questi mesi.",
};

const rm: IdentityWords = {
  link: "Clients, dumbrads ina giada",
  linkBody: "In client, tuttina co ch’el paja: midar la carta u il purschider n’è nagina disditga.",
  title: "Clients, dumbrads ina giada",
  lead: "In client è il conto, tuttina cun tge ch’el ha pajà. Tgi che mida da la carta als bitcoins resta in client: las sortidas ed il creschament na vegnan betg exagerads.",
  customers: (months) => `Clients che pajan, ils ultims ${months} mais terminads`,
  payers: "Pajaders, sch’ins dumbra tenor moda da pajament",
  multi: "Han pajà cun pli ch’ina moda",
  byMethod: "Clients tenor moda da pajament",
  method: "Moda",
  effectTitle: "Tge ch’in dumbrar tenor moda da pajament mussass",
  effectLead: "Ils medems pajaments, ina giada dumbrads per pajader e moda, ina giada per client. MRR, mo mais terminads.",
  perPayer: "Tenor moda da pajament",
  once: "Dumbrads ina giada",
  churned: "MRR pers tras sortidas",
  gained: "MRR da clients novs e returnads",
  fake: (amount) => `${amount} fissan vegnids quintads sco sortidas, schebain ils clients èn restads.`,
  noFake: "Nagina differenza: en quests mais n’ha nagin midà la moda da pajament.",
  none: "Nagins pajaments en quests mais.",
};

const ru: IdentityWords = {
  link: "Клиенты, посчитанные один раз",
  linkBody: "Один клиент, как бы он ни платил: смена карты или провайдера — не отток.",
  title: "Клиенты, посчитанные один раз",
  lead: "Клиент — это аккаунт, чем бы он ни платил. Кто перешёл с карты на биткоин, остаётся одним клиентом: отток и рост не завышаются.",
  customers: (months) => `Платящие клиенты, последние завершённые месяцы: ${months}`,
  payers: "Плательщики при подсчёте по способу оплаты",
  multi: "Платили больше чем одним способом",
  byMethod: "Клиенты по способу оплаты",
  method: "Способ",
  effectTitle: "Что показал бы подсчёт по способу оплаты",
  effectLead: "Те же платежи: один раз по плательщику и способу, один раз по клиенту. MRR, только завершённые месяцы.",
  perPayer: "По способу оплаты",
  once: "Один раз",
  churned: "MRR, потерянный из-за оттока",
  gained: "MRR от новых и вернувшихся клиентов",
  fake: (amount) => `${amount} выглядели бы как отток, хотя клиенты остались.`,
  noFake: "Разницы нет: в эти месяцы никто не менял способ оплаты.",
  none: "В эти месяцы платежей не было.",
};

export const IDENTITY_WORDS: PerLocale<IdentityWords> = { de, gsw, fr, it, rm, en, ru };
export const identityWords = (locale: string) => pick(IDENTITY_WORDS, locale);
