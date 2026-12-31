import type { AdminLang } from "../../../lib/i18n/admin-lang.ts";
import type { Rail } from "../../../lib/pay/readiness.ts";
import { toolRu } from "./tool-words.ru.ts";

/**
 * The words of the owner's tools: pass codes, payments and models
 * (`/owner/{pass-codes,payments,models}`). German and English here, Russian
 * in `tool-words.ru.ts`.
 *
 * Apart from `words.ts` because `issue-codes.tsx` runs in the browser and
 * looks its words up itself (some are functions): this file must not reach
 * the site's dictionaries, so the page works out the language (`adminLang`)
 * and hands it over.
 *
 * The checklist lines on the payments page come from `lib/pay/readiness.ts`
 * and the refusals on the models page from the vendors, both in English; the
 * pages mark them as English.
 */
export type ToolWords = {
  /** The browser-tab title of `/owner/confirm`, which only leads on. */
  confirmTitle: string;
  codes: {
    title: string;
    lead: string;
    issuedTitle: string;
    none: string;
    batch: (days: number, date: string) => string;
    used: (redeemed: number, issued: number) => string;
    who: string;
    count: string;
    days: string;
    issue: string;
    errorFields: (count: number, days: number) => string;
    errorFailed: string;
    errorConnection: string;
    made: (count: number, label: string, days: number) => string;
    /** `{url}` is the page where a code is redeemed. */
    once: string;
    copy: string;
    copied: string;
  };
  payments: {
    title: string;
    lead: string;
    noDatabase: string;
    details: string;
    /** A way of paying by its id; the checklist's own title is the English one. */
    railTitle: (id: Rail["id"], english: string) => string;
    on: string;
    off: string;
    proposal: string;
    set: string;
    optional: string;
    missing: string;
    issueCodes: string;
  };
  models: {
    title: string;
    lead: string;
    key: string;
    noKey: string;
    label: string;
    freeTier: string;
    freeTierIs: { unknown: string; yes: string; no: string };
    usage: string;
    limit: string;
    noLimit: string;
    order: string;
    since: (time: string) => string;
    tally: (answered: number, skipped: number) => string;
    last: (reason: string) => string;
  };
};

const DE_RAILS: Record<Rail["id"], string> = {
  plus: "Plus und Max als Abo in Franken (Stripe)",
  plans: "Plus und Max über OrangeCat: einmal bezahlt, für 30 Tage oder ein Jahr",
  card: "Pass in Franken, einmal bezahlt: Karte, TWINT, Wallets (Stripe)",
  bitcoin: "Bitcoin (OrangeCat)",
  codes: "Pass-Codes (für Organisationen, jede Zahlungsart)",
  model: "Das stärkere Modell, das zum Pass gehört",
  voice: "Vorlesen vom Server (Stimme von Gemini)",
  caps: "Obergrenzen pro Person (nötig vor jedem Verkauf)",
};

const de: ToolWords = {
  confirmTitle: "Verwalten",
  codes: {
    title: "Pass-Codes",
    lead: "Ein Code pro Person. Jeder Code startet einen Pass, sobald die Person ihn auf der Pass-Seite einlöst.",
    issuedTitle: "Bisher ausgestellt",
    none: "Noch keine Codes ausgestellt.",
    batch: (days, date) => `${days} ${days === 1 ? "Tag" : "Tage"} · ausgestellt ${date}`,
    used: (redeemed, issued) => `${redeemed} von ${issued} eingelöst`,
    who: "Für wen sie sind",
    count: "Anzahl Codes",
    days: "Tage pro Code",
    issue: "Codes ausstellen",
    errorFields: (count, days) => `Prüfe die drei Felder: ein Name, 1 bis ${count} Codes, 1 bis ${days} Tage.`,
    errorFailed: "Die Codes liessen sich nicht ausstellen. Es wurde nichts erstellt.",
    errorConnection: "Die Codes liessen sich nicht ausstellen. Prüfe die Verbindung und versuche es noch einmal.",
    made: (count, label, days) => `${count} ${count === 1 ? "Code" : "Codes"} für ${label}, je ${days} ${days === 1 ? "Tag" : "Tage"}`,
    once: "Kopiere sie jetzt. Sie werden nicht gespeichert und nicht noch einmal gezeigt. Eingelöst wird jeder auf {url}, mit Konto angemeldet.",
    copy: "Link und alle Codes kopieren",
    copied: "Kopiert",
  },
  payments: {
    title: "Zahlungen",
    lead: "Jede Art, einen Pass zu bezahlen: ob sie eingeschaltet ist und was noch fehlt. Variablen werden auf dem Server gesetzt, der Rest auf der Seite des Anbieters.",
    noDatabase: "Hier gibt es keine Datenbank, darum lässt sich nichts verkaufen oder aufbewahren.",
    details: "Die Einzelheiten unten sind auf Englisch: Notizen für die Person, die den Server einrichtet.",
    railTitle: (id) => DE_RAILS[id],
    on: "Eingeschaltet",
    off: "Ausgeschaltet",
    proposal: "Vorschlag (du entscheidest, nicht übernommen):",
    set: "gesetzt",
    optional: "freiwillig",
    missing: "fehlt",
    issueCodes: "Pass-Codes ausstellen",
  },
  models: {
    title: "Modelle",
    lead: "Der Schlüssel, den dieser Server bei OpenRouter benutzt, die Reihenfolge, in der die Modelle gefragt werden, und warum jedes zuletzt übersprungen wurde.",
    key: "Schlüssel bei OpenRouter",
    noKey: "Auf diesem Server ist kein Schlüssel für OpenRouter gesetzt (OPENROUTER_API_KEY).",
    label: "Name bei OpenRouter",
    freeTier: "Gratis-Stufe (nie Guthaben gekauft)",
    freeTierIs: { unknown: "nicht gemeldet", yes: "ja: 50 Anfragen an freie Modelle pro Tag", no: "nein: Guthaben gekauft" },
    usage: "Verbraucht (USD)",
    limit: "Grenze des Schlüssels / noch übrig",
    noLimit: "keine",
    order: "Reihenfolge",
    since: (time) => `Seit ${time} UTC`,
    tally: (answered, skipped) => `geantwortet: ${answered} · übersprungen: ${skipped}`,
    last: (reason) => `zuletzt: ${reason}`,
  },
};

const en: ToolWords = {
  confirmTitle: "Owner",
  codes: {
    title: "Pass codes",
    lead: "Issue one code per person. Each code starts a pass when the person redeems it on the pass page.",
    issuedTitle: "Issued so far",
    none: "No codes have been issued yet.",
    batch: (days, date) => `${days} ${days === 1 ? "day" : "days"} · issued ${date}`,
    used: (redeemed, issued) => `${redeemed} of ${issued} used`,
    who: "Who they are for",
    count: "Codes",
    days: "Days each",
    issue: "Issue codes",
    errorFields: (count, days) => `Check the three fields: a name, 1 to ${count} codes, 1 to ${days} days.`,
    errorFailed: "The codes could not be issued. Nothing was created.",
    errorConnection: "The codes could not be issued. Check the connection and try again.",
    made: (count, label, days) => `${count} ${count === 1 ? "code" : "codes"} for ${label}, ${days} ${days === 1 ? "day" : "days"} each`,
    once: "Copy them now. They are not stored and will not be shown again. Each is redeemed at {url}, signed in.",
    copy: "Copy the link and all codes",
    copied: "Copied",
  },
  payments: {
    title: "Payments",
    lead: "Each way of paying for a pass, whether it is on, and what is missing. Variables are set on the server; the rest is done on the provider's site.",
    noDatabase: "There is no database on this deployment, so nothing can be sold or held.",
    details: "The details below are notes for the person who sets up the server.",
    railTitle: (_id, english) => english,
    on: "On",
    off: "Off",
    proposal: "Proposal (yours to decide, not applied):",
    set: "set",
    optional: "optional",
    missing: "missing",
    issueCodes: "Issue pass codes",
  },
  models: {
    title: "Models",
    lead: "The key this server uses at OpenRouter, the order models are tried in, and why each was last skipped.",
    key: "OpenRouter key",
    noKey: "No OpenRouter key is set on this server (OPENROUTER_API_KEY).",
    label: "Label on OpenRouter",
    freeTier: "Free tier (never bought credit)",
    freeTierIs: { unknown: "not reported", yes: "yes: 50 free-model requests a day", no: "no: credit bought" },
    usage: "Usage (USD)",
    limit: "Key limit / remaining",
    noLimit: "none",
    order: "Order tried",
    since: (time) => `Since ${time} UTC`,
    tally: (answered, skipped) => `answered ${answered} · skipped ${skipped}`,
    last: (reason) => `last: ${reason}`,
  },
};

export const TOOL_WORDS: Record<AdminLang, ToolWords> = { de, en, ru: toolRu };

export const toolWords = (lang: AdminLang): ToolWords => TOOL_WORDS[lang];
