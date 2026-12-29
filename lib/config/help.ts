import type { SectorLocale } from "./sectors.ts";

/**
 * What people ask before they write to us, answered.
 *
 * GERMAN AND ENGLISH, like the sector pages and the roles: writing about the
 * product rather than interface copy (`sectorLocale` in `sectors.ts`).
 *
 * EVERY ANSWER IS TRUE OF THE PRODUCT TODAY and says nothing a setting can
 * turn false: the two counts are filled from the caps (`{guest}`, `{daily}`), the
 * name from the brand (`{brand}`),
 * and what is on sale is left to /plans. No reply time is promised, because
 * nobody has agreed to keep one.
 */
export type HelpEntry = {
  id: string;
  q: Record<SectorLocale, string>;
  a: Record<SectorLocale, string>;
  /** Where to go next: a route segment, and the words for the link. */
  link?: { segment: string; words: Record<SectorLocale, string> };
};

export const HELP_LEAD: Record<SectorLocale, string> = {
  de: "Kurze Antworten auf das, was am häufigsten unklar ist. Fehlt deine Frage, schreib uns.",
  en: "Short answers to what is most often unclear. If your question is missing, write to us.",
};

export const HELP_CONTACT: Record<SectorLocale, { title: string; body: string }> = {
  de: { title: "Deine Frage ist nicht dabei?", body: "Schreib uns. Sag, auf welcher Seite du warst und was passiert ist. Passwörter brauchen wir nie." },
  en: { title: "Your question is not here?", body: "Write to us. Say which page you were on and what happened. We never need your password." },
};

export const HELP: readonly HelpEntry[] = [
  {
    id: "who",
    q: { de: "Für wen ist {brand}?", en: "Who is {brand} for?" },
    a: {
      de: "Für Erwachsene, die Deutsch können und das Zürichdeutsch um sie herum verstehen wollen: Nachrichten, Gespräche, die Arbeit. Wer noch kein Deutsch kann, fängt besser mit einem Deutschkurs an.",
      en: "Adults who know German and want to understand the Zurich German around them: messages, conversations, work. If you do not know any German yet, a German course is the better start.",
    },
  },
  {
    id: "start",
    q: { de: "Wo fange ich an?", en: "Where do I start?" },
    a: {
      de: "Füg eine echte Nachricht in den Chat ein, die du nicht verstehst. Oder mach das Aufwärmen: zwei Minuten, ohne Konto.",
      en: "Paste a real message you do not understand into the chat. Or do the warm-up: two minutes, no account.",
    },
    link: { segment: "warmup", words: { de: "Zum Aufwärmen", en: "To the warm-up" } },
  },
  {
    id: "account",
    q: { de: "Brauche ich ein Konto?", en: "Do I need an account?" },
    a: {
      de: "Zum Üben nicht. Antworten von {brand} im Chat gibt es ohne Konto {guest}, dazu ein ganzes Rollenspiel; mit einem Gratis-Konto bis zu {daily} am Tag. Mit Konto bleibt dein Fortschritt auf allen Geräten.",
      en: "Not for practising. Without an account the chat gives {guest} of {brand}’s answers and one whole role play; with a free account, up to {daily} a day. An account also keeps your progress on every device.",
    },
  },
  {
    id: "cost",
    q: { de: "Was kostet {brand}?", en: "What does {brand} cost?" },
    a: {
      de: "Der ganze Kurs ist gratis. Was die bezahlten Pläne zusätzlich geben und ob sie schon zu kaufen sind, steht bei den Plänen.",
      en: "The whole course is free. What the paid plans add, and whether they are on sale yet, is on the plans page.",
    },
    link: { segment: "plans", words: { de: "Zu den Plänen", en: "To the plans" } },
  },
  {
    id: "right",
    q: { de: "Stimmt immer, was {brand} antwortet?", en: "Is {brand} always right?" },
    a: {
      de: "Nein. Die Antworten im Chat schreibt eine KI, und sie kann sich irren. Ein Programm prüft sie auf Formen aus anderen Dialekten, nicht auf den Sinn. Frag bei Medizin, Verträgen und Behörden immer einen Menschen.",
      en: "No. An AI writes the answers in the chat, and it can be wrong. A program checks them for forms from other dialects, not for their meaning. For medicine, contracts and official matters, always ask a person.",
    },
  },
  {
    id: "voice",
    q: { de: "Liest {brand} Zürichdeutsch vor?", en: "Does {brand} read Zurich German aloud?" },
    a: {
      de: "Nein. Die Computerstimme spricht Hochdeutsch und hilft dir nur, die Wörter im Satz zu finden. Wie es wirklich klingt, hörst du von Menschen: auf der Seite Hören findest du Sendungen.",
      en: "No. The computer voice speaks Standard German and only helps you find the words in the sentence. For the real sound you need people: the listening page has programmes.",
    },
    link: { segment: "listen", words: { de: "Zum Hören", en: "To listening" } },
  },
  {
    id: "busy",
    q: { de: "Der Chat sagt, die kostenlosen Antworten seien vergeben. Was nun?", en: "The chat says the free answers are taken. What now?" },
    a: {
      de: "Alle teilen sich dieselben kostenlosen Modelle, und bei viel Andrang sind sie besetzt. Versuch es später wieder. Übungen, Lektionen und Spiele laufen weiter.",
      en: "Everybody shares the same free models, and when many people come at once they are taken. Try again later. Practice, lessons and games keep working.",
    },
    link: { segment: "practice", words: { de: "Zu den Übungen", en: "To practice" } },
  },
  {
    id: "messages",
    q: { de: "Was passiert mit den Nachrichten, die ich einfüge?", en: "What happens to the messages I paste?" },
    a: {
      de: "Sie gehen an einen KI-Anbieter, der die Antwort schreibt. Nimm vorher Namen und Adressen heraus. Angaben über Patientinnen, Patienten oder andere, die du vertraulich behandeln musst, gehören nicht hinein.",
      en: "They go to an AI provider, which writes the answer. Take out names and addresses first. Do not paste anything about patients or other people that you have to keep confidential.",
    },
    link: { segment: "privacy", words: { de: "Zum Datenschutz", en: "To privacy" } },
  },
  {
    id: "delete",
    q: { de: "Wie lösche ich mein Konto?", en: "How do I delete my account?" },
    a: {
      de: "In den Einstellungen, unter deinem Konto. Deine gespeicherten Gespräche und dein Fortschritt auf unserem Server werden mitgelöscht.",
      en: "In the settings, under your account. Your saved conversations and your progress on our server are deleted with it.",
    },
    link: { segment: "settings", words: { de: "Zu den Einstellungen", en: "To the settings" } },
  },
  {
    id: "mistake",
    q: { de: "Ein Satz ist falsch. Wo melde ich das?", en: "A sentence is wrong. Where do I say so?" },
    a: {
      de: "Über «Rückmeldung geben»: auf dem Handy unter «Ich», am Computer unten auf der Seite. Bist du mit Zürichdeutsch aufgewachsen? Dann prüf unsere Sätze direkt, ohne Konto, ein Tipp pro Satz.",
      en: "Through «Give feedback»: on a phone under «Me», on a computer at the bottom of the page. Did you grow up with Zurich German? Then check our sentences directly: no account, one tap per sentence.",
    },
    link: { segment: "situations/review", words: { de: "Sätze prüfen", en: "Check sentences" } },
  },
];
