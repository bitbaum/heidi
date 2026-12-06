/**
 * THE CONTACT FILTER: does a private message try to take the conversation
 * off the platform, or ask for money? Local and deterministic, no model: a
 * private message is read by no AI unless its author taps for help.
 *
 * Four kinds:
 *
 *   phone    seven or more digits in a run, spaces, dots and digit words
 *            («null sieben neun», «0 7 9 …») included; dates are not phones
 *   email    an address, also written «anna at gmail dot com», or a mail
 *            provider's name
 *   link     a web address, a bare domain, or a messenger to move to
 *   payment  a payment channel (TWINT, IBAN, PayPal, Revolut …) or an IBAN
 *
 * What the service does with them is `service.ts`'s rule: a payment request
 * is always refused, the other three are refused in a conversation's early
 * messages and flagged with a safety tip after that.
 *
 * Pure.
 */
export const CONTACT_KINDS = ["phone", "email", "link", "payment"] as const;
export type ContactKind = (typeof CONTACT_KINDS)[number];

/** C0/C1 controls, zero-width and bidirectional formatting: what hides a digit between two others. */
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿­]/g;

/** Digit words in the site's languages, read as digits when they make a run. */
const DIGIT_WORDS: Record<string, string> = {
  // de / gsw
  null: "0", nul: "0", eins: "1", ein: "1", eis: "1", zwei: "2", zwöi: "2", drei: "3", drü: "3", vier: "4", fünf: "5", füf: "5", sechs: "6", sächs: "6", sieben: "7", sibe: "7", acht: "8", neun: "9", nün: "9",
  // en
  zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9",
  // fr
  zéro: "0", un: "1", deux: "2", trois: "3", quatre: "4", cinq: "5", sept: "7", huit: "8", neuf: "9",
  // it
  uno: "1", due: "2", tre: "3", quattro: "4", cinque: "5", sei: "6", sette: "7", otto: "8", nove: "9",
  // ru
  ноль: "0", один: "1", два: "2", три: "3", четыре: "4", пять: "5", шесть: "6", семь: "7", восемь: "8", девять: "9",
};

/** Dates and times are digits too, and nobody's phone number. */
const DATES = /\b\d{1,2}[./]\d{1,2}[./](?:\d{4}|\d{2})\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}[:h]\d{2}\b/g;

/** Word edges that know letters beyond ASCII: `\b` does not, and «überweisung» starts with one. */
const B = String.raw`(?<![\p{L}\p{N}])`;
const E = String.raw`(?![\p{L}\p{N}])`;
const words = (alternatives: string) => new RegExp(`${B}(?:${alternatives})${E}`, "iu");

const MAIL_PROVIDERS = words(String.raw`gmail|googlemail|hotmail|outlook|yahoo|gmx|bluewin|protonmail|proton\.me|icloud|web\.de|hispeed|sunrise\.ch|yandex|mail\.ru`);
const AT = String.raw`(?:@|＠|\s*[([{]\s*(?:at|ät|ad)\s*[)\]}]\s*|\s+(?:at|ät|ad|bei)\s+)`;
const DOT = String.raw`(?:\.|\s*[([{]\s*(?:dot|punkt|point|punto)\s*[)\]}]\s*|\s+(?:dot|punkt|point|punto)\s+)`;
const TLD = String.raw`(?:com|ch|li|de|at|net|org|io|me|fr|it|info|app|ru|ua|co|uk)`;
const EMAIL = new RegExp(String.raw`[\p{L}\p{N}._%+-]+${AT}[\p{L}\p{N}-]+(?:${DOT}[\p{L}\p{N}-]+)*${DOT}${TLD}${E}`, "iu");

const URL_LIKE = /\b(?:https?:\/\/|www\.)\S+|\b(?:wa\.me|t\.me|bit\.ly|linktr\.ee|paypal\.me)\b/i;
const DOMAIN = new RegExp(String.raw`${B}[\p{L}\p{N}-]{2,}${DOT}${TLD}${E}`, "iu");
const MESSENGERS = words(
  String.raw`whats\s?app|telegram|insta(?:gram)?|snap(?:chat)?|tik\s?tok|facebook|messenger|discord|wechat|viber|threema|skype|zoom\.us|meine nummer|my number|ma nummer|mi nummer|mon numéro|il mio numero|мой номер`,
);

const PAYMENT_WORDS = words(
  String.raw`twint|iban|pay\s?pal|revolut|venmo|western\s?union|moneygram|bank\s?transfer|wire\s?transfer|banküberweisung|überweisung|überwiis\p{L}*|kontonummer|bankverbindung|virement|bonifico|перевод\p{L}*|на карту|номер карты|crypto|krypto|usdt|bitcoin|btc`,
);
const IBAN = /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,3})?\b/i;

/** Seven or more digits in a run, digit words and separators between them included. */
function phoneLike(text: string): boolean {
  const tokens = text
    .replace(DATES, " § ")
    .toLowerCase()
    .split(/(\s+|[^\p{L}\p{N}+]+)/u)
    .filter((t) => t !== "");
  let run = 0;
  for (const token of tokens) {
    const word = token.trim();
    if (word === "") continue;
    if (/^\+?\d+$/u.test(word)) run += word.replace("+", "").length;
    else if (DIGIT_WORDS[word] !== undefined) run += 1;
    else if (/^[\s().\-/_*·,]+$/u.test(token)) continue;
    else run = 0;
    if (run >= 7) return true;
  }
  return false;
}

/** What a message contains of the four kinds, in their order. Empty: nothing. */
export function scanContact(raw: string): ContactKind[] {
  const text = raw.normalize("NFKC").replace(INVISIBLE, "");
  const found = new Set<ContactKind>();
  if (phoneLike(text)) found.add("phone");
  if (EMAIL.test(text) || MAIL_PROVIDERS.test(text)) found.add("email");
  if (URL_LIKE.test(text) || DOMAIN.test(text) || MESSENGERS.test(text)) found.add("link");
  if (PAYMENT_WORDS.test(text) || IBAN.test(text.replace(/\s+/g, " "))) found.add("payment");
  // An address is also a domain: say email, not both.
  if (found.has("email") && !URL_LIKE.test(text) && !MESSENGERS.test(text)) found.delete("link");
  return CONTACT_KINDS.filter((k) => found.has(k));
}

/** The kinds as stored on a message (`exchange_messages.flags`). */
export const flagsOf = (kinds: readonly ContactKind[]) => kinds.join(",");

export function kindsOf(flags: string): ContactKind[] {
  return flags
    .split(",")
    .filter((f): f is ContactKind => (CONTACT_KINDS as readonly string[]).includes(f));
}
