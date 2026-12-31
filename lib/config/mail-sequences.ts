import { fill, type MailDraft } from "@bitbaum/adminkit/growth";
import { tracked } from "../domain/growth/links.ts";
import { SECTORS } from "./sectors.ts";
import { ASSISTANT_NAME, SITE_URL } from "./site.ts";

/**
 * THE FOUR MAILS, for an organisation that is not written to in German. The
 * German sequence (`growth.ts`) was all there was while the only course was
 * Zurich German; an insurer in Lausanne or a shop in Lugano is written to in
 * its own language, with the words its own page has (`sectors.ts`): the
 * moment, the open question, the pilot. One link each, nothing claimed that
 * the page does not show.
 */
export type MailLanguage = "fr" | "it";

/** The language an organisation is written to in, from where it is. Bilingual places go by their postcode's larger language. */
export function mailLanguage(postcode: string | undefined): "de" | MailLanguage {
  const code = postcode?.trim() ?? "";
  if (/^(1\d|2[0-4]|2[6-9])\d{2}$/.test(code)) return "fr";
  return /^6[5-9]\d{2}$/.test(code) ? "it" : "de";
}

type Touch = { subject: string; body: readonly string[] };

const SEQUENCES: Readonly<Record<MailLanguage, { hello: string; helloName: string; bye: string; touches: readonly Touch[] }>> = {
  fr: {
    hello: "Bonjour",
    helloName: "Bonjour {name}",
    bye: "Meilleures salutations",
    touches: [
      { subject: "Les langues au travail", body: ["{moment}", "Nous développons {brand}, une application web pour cela. {offer}", "Essayez une situation vous-même, quelques minutes sur le téléphone, sans compte : {link}"] },
      { subject: "Une question en complément", body: ["Un complément à mon dernier message, sous forme de question. {unknown}", "Voici ce qui existe aujourd’hui : {link}", "Une ligne suffit."] },
      { subject: "Un pilote gratuit", body: ["Si cela convient à {organisation} : {pilot}", "Ce que vos équipes exercent, et à quoi cela ressemble : {link}", "Vingt minutes suffisent pour vous le montrer sur le téléphone. Serait-ce possible ces prochaines semaines ?"] },
      { subject: "Je classe le sujet", body: ["Je ne veux pas remplir davantage votre boîte et je classe le sujet. S’il devient important pour {organisation}, tout se trouve ici : {link}"] },
    ],
  },
  it: {
    hello: "Buongiorno",
    helloName: "Buongiorno {name}",
    bye: "Cordiali saluti",
    touches: [
      { subject: "Le lingue al lavoro", body: ["{moment}", "Sviluppiamo {brand}, un’applicazione web fatta per questo. {offer}", "Provate voi stessi una situazione, qualche minuto sul telefono, senza conto: {link}"] },
      { subject: "Una domanda in aggiunta", body: ["Un’aggiunta al mio ultimo messaggio, in forma di domanda. {unknown}", "Ecco che cosa c’è già oggi: {link}", "Basta una riga."] },
      { subject: "Un progetto pilota gratuito", body: ["Se va bene per {organisation}: {pilot}", "Che cosa esercitano le vostre persone, e com’è fatto: {link}", "Bastano venti minuti per mostrarvelo sul telefono. Sarebbe possibile nelle prossime settimane?"] },
      { subject: "Chiudo il tema", body: ["Non voglio riempire oltre la vostra casella e chiudo il tema. Se diventa importante per {organisation}, trovate tutto qui: {link}"] },
    ],
  },
};

export function draftIn(language: MailLanguage, to: { id: string; segment: string; organisation: string; name?: string }, step: number, from: string): MailDraft {
  const words = SEQUENCES[language];
  const sector = SECTORS.find((s) => s.id === to.segment) ?? SECTORS.find((s) => s.id === (to.segment === "spitex" ? "care" : "employers"))!;
  const touch = words.touches[Math.min(step, words.touches.length - 1)]!;
  const link = tracked(`${SITE_URL}/${language}/organisations/${sector.id}`, { source: "mail", medium: "email", campaign: `outreach-${to.segment}`, content: `${to.id}-${step}` });
  const greeting = to.name ? fill(words.helloName, { name: to.name }) : words.hello;
  const values = { brand: ASSISTANT_NAME, organisation: to.organisation, link, moment: sector.moment[language], offer: sector.offer[language], unknown: sector.unknown[language], pilot: sector.pilot[language] };
  return { subject: touch.subject, body: [greeting, ...touch.body.map((line) => fill(line, values)), `${words.bye}\n${from}`].join("\n\n") };
}
