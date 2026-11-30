/**
 * Every sentence of the way in for the first admin: the page that offers the
 * link (`page.tsx`), the page the link opens (`link/page.tsx`) and the mail
 * between them.
 *
 * Here and not in the dictionaries because these three are read by one person
 * a handful of times, and that person must be able to follow them from a phone
 * without knowing how the product is run: plain words, the benefit first, the
 * mechanics second. Two sets; every other interface language reads the English
 * one, and the wrapper's `lang` says which it is.
 *
 * `{masked}`, `{email}` and `{label}` are filled by `fill`.
 */
import { mailLanguage } from "@/lib/auth/mail-copy";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";

type Words = {
  /** BCP 47 language of this set: the `lang` of the pages and of the mail. */
  lang: "de" | "en";
  title: string;
  lead: string;
  signedOut: { headline: string; body: string; button: string };
  noOwner: { headline: string; body: string };
  notYet: {
    headline: string;
    /** Why the account's own address does not count, when it signed in through OrangeCat. */
    viaOrangeCat: string;
    /** The same, when it signed in with an address that is not the admin's. */
    otherAddress: string;
    body: string;
    button: string;
    noMail: string;
  };
  linkSent: { headline: string; steps: string[]; after: string; button: string };
  unconfirmed: { headline: string; body: string; button: string; sentHeadline: string; sentBody: string; recheck: string };
  /** How the mail and the confirm page name an account that has no address to show. */
  account: { viaOrangeCat: string; namedViaOrangeCat: string; nameless: string };
  confirm: { title: string; lead: string; asked: string; unchanged: string; button: string };
  expired: { title: string; lead: string; button: string };
  mail: { subject: string; preheader: string; heading: string; lead: string; button: string; expires: string; ignore: string; reason: string };
};

const de: Words = {
  lang: "de",
  title: "Heidi verwalten",
  lead: "Zahlen, Anfragen und Einladungen an einem Ort. Einmal bestätigen, danach ist es ein Tipp im Kontomenü.",
  signedOut: {
    headline: "Melde dich zuerst an.",
    body: "Danach kannst du hier in zwei Schritten freischalten, dass dein Konto Heidi verwaltet.",
    button: "Anmelden",
  },
  noOwner: {
    headline: "Heidi hat noch keinen Admin.",
    body: "Von hier aus lässt sich das nicht ändern. Melde dich bei der Person, die Heidi eingerichtet hat: Sie hinterlegt die E-Mail-Adresse, an die der Bestätigungslink geht. Danach findest du auf dieser Seite den Knopf dafür.",
  },
  notYet: {
    headline: "Du verwaltest Heidi noch nicht.",
    viaOrangeCat: "Du hast dich mit OrangeCat angemeldet. Heidi sieht dabei deine E-Mail-Adresse nicht und fragt deshalb einmal per Mail nach.",
    otherAddress: "Du bist als {email} angemeldet. Das ist nicht die Admin-Adresse, deshalb fragt Heidi einmal per Mail nach.",
    body: "Wir schicken einen Bestätigungslink an {masked}. Öffne ihn, bestätige, und dieses Konto kann Heidi verwalten: Zahlen, Anfragen, Einladungen.",
    button: "Link an {masked} schicken",
    noMail: "Heidi kann im Moment keine Mails verschicken, der Link ist nicht unterwegs. Melde dich bei der Person, die Heidi eingerichtet hat.",
  },
  linkSent: {
    headline: "Der Link ist unterwegs an {masked}.",
    steps: [
      "Öffne die Mail von Heidi. Sie kommt meist in einer Minute; schau sonst im Spam-Ordner nach.",
      "Tippe in der Mail auf «Bestätigungsseite öffnen».",
      "Bestätige auf der Seite. Der Link gilt zwanzig Minuten, auf jedem Gerät.",
    ],
    after: "Danach findest du den Weg zurück jederzeit unter «Verwalten» im Kontomenü: der runde Knopf mit deinem Anfangsbuchstaben, oben rechts.",
    button: "Ich habe bestätigt",
  },
  unconfirmed: {
    headline: "Fast geschafft: Bestätige noch deine E-Mail-Adresse.",
    body: "{email} ist die Admin-Adresse, aber noch nicht bestätigt. Wir schicken dir eine Mail mit einem Link. Sobald du ihn geöffnet hast, kann dieses Konto Heidi verwalten.",
    button: "Bestätigungsmail schicken",
    sentHeadline: "Die Mail ist unterwegs an {email}.",
    sentBody: "Öffne den Link in der Mail. Er bringt dich direkt zu «Verwalten». Später findest du es im Kontomenü: der runde Knopf mit deinem Anfangsbuchstaben, oben rechts.",
    recheck: "Ich habe bestätigt",
  },
  account: {
    viaOrangeCat: "ein Konto mit OrangeCat-Anmeldung",
    namedViaOrangeCat: "{name} (mit OrangeCat angemeldet)",
    nameless: "ein Konto ohne Namen",
  },
  confirm: {
    title: "Soll dieses Konto Heidi verwalten?",
    lead: "Wer Heidi verwaltet, sieht Zahlen und Anfragen und entscheidet, wer sonst noch mitverwalten darf.",
    asked: "Angefragt hat:",
    unchanged: "Hast du das nicht selbst vor ein paar Minuten angefragt? Dann schliesse diese Seite. Es ändert sich nichts.",
    button: "Ja, dieses Konto soll Heidi verwalten",
  },
  expired: {
    title: "Dieser Link funktioniert nicht mehr.",
    lead: "Er ist älter als zwanzig Minuten oder wurde nicht vollständig kopiert. Ein neuer ist in einer Minute da.",
    button: "Neuen Link schicken",
  },
  mail: {
    subject: "Heidi verwalten: Bitte bestätigen",
    preheader: "Ein Tipp, und das Konto kann Heidi verwalten. Der Link gilt zwanzig Minuten.",
    heading: "Soll dieses Konto Heidi verwalten?",
    lead: "Jemand möchte Heidi verwalten (Zahlen, Anfragen, Einladungen) und hat diesen Link angefordert: **{label}**. Wenn du das warst, öffne die Seite und bestätige dort.",
    button: "Bestätigungsseite öffnen",
    expires: "Der Link funktioniert zwanzig Minuten, auf jedem Gerät.",
    ignore: "Wenn du das nicht warst, ignoriere diese Mail. Es ändert sich nichts.",
    reason: "Du bekommst diese Mail, weil diese Adresse als Admin-Adresse von Heidi hinterlegt ist und gerade jemand einen Bestätigungslink angefordert hat.",
  },
};

const en: Words = {
  lang: "en",
  title: "Manage Heidi",
  lead: "Numbers, requests and invitations in one place. Confirm once; after that it is one tap in your account menu.",
  signedOut: {
    headline: "Sign in first.",
    body: "Then two short steps here let your account manage Heidi.",
    button: "Sign in",
  },
  noOwner: {
    headline: "Heidi has no admin yet.",
    body: "That cannot be changed from here. Ask the person who set Heidi up: they add the email address the confirmation link goes to. After that, this page has the button for it.",
  },
  notYet: {
    headline: "You do not manage Heidi yet.",
    viaOrangeCat: "You signed in with OrangeCat. Heidi does not see your email address that way, so it asks once by email.",
    otherAddress: "You are signed in as {email}. That is not the admin address, so Heidi asks once by email.",
    body: "We send a confirmation link to {masked}. Open it, confirm, and this account can manage Heidi: numbers, requests, invitations.",
    button: "Send the link to {masked}",
    noMail: "Heidi cannot send email right now, so the link was not sent. Ask the person who set Heidi up.",
  },
  linkSent: {
    headline: "The link is on its way to {masked}.",
    steps: [
      "Open the email from Heidi. It usually arrives within a minute; if not, look in the spam folder.",
      "Tap “Open the confirmation page” in the email.",
      "Confirm on the page. The link works for twenty minutes, on any device.",
    ],
    after: "Afterwards the way back is always “Manage” in your account menu: the round button with your initial, top right.",
    button: "I have confirmed",
  },
  unconfirmed: {
    headline: "Almost there: confirm your email address.",
    body: "{email} is the admin address, but it is not confirmed yet. We send you one email with one link. Once you have opened it, this account can manage Heidi.",
    button: "Send the confirmation email",
    sentHeadline: "The email is on its way to {email}.",
    sentBody: "Open the link in it. It takes you straight to “Manage”. Later you find it in your account menu: the round button with your initial, top right.",
    recheck: "I have confirmed",
  },
  account: {
    viaOrangeCat: "an account signed in with OrangeCat",
    namedViaOrangeCat: "{name} (signed in with OrangeCat)",
    nameless: "an account without a name",
  },
  confirm: {
    title: "Should this account manage Heidi?",
    lead: "Whoever manages Heidi sees the numbers and requests, and decides who else can manage.",
    asked: "The account that asked:",
    unchanged: "Did you not ask for this yourself a few minutes ago? Then close this page. Nothing changes.",
    button: "Yes, let this account manage Heidi",
  },
  expired: {
    title: "This link no longer works.",
    lead: "It is older than twenty minutes, or only part of it was copied. A new one takes a minute.",
    button: "Send a new link",
  },
  mail: {
    subject: "Manage Heidi: please confirm",
    preheader: "One tap, and the account can manage Heidi. The link works for twenty minutes.",
    heading: "Should this account manage Heidi?",
    lead: "Somebody wants to manage Heidi (numbers, requests, invitations) and asked for this link: **{label}**. If that was you, open the page and confirm there.",
    button: "Open the confirmation page",
    expires: "The link works for twenty minutes, on any device.",
    ignore: "If this was not you, ignore this email. Nothing changes.",
    reason: "You are getting this email because this address is the admin address of Heidi and somebody just asked for a confirmation link.",
  },
};

export type OwnerWords = Words;

export const OWNER_WORDS = { de, en } as const;

/**
 * The first set for every locale whose mail and account screens are written in
 * the default language (`mailLanguage` knows which, from the dictionaries, so
 * there is no second list here); English for every other.
 */
export function ownerWords(locale: string): OwnerWords {
  return isLocale(locale) && mailLanguage(locale) === DEFAULT_LOCALE ? OWNER_WORDS.de : OWNER_WORDS.en;
}

/** `{name}` → its value; a placeholder with no value stays as written, so a typo is visible. */
export function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}
