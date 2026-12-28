import { complete as kitComplete } from "@bitbaum/ai-kit";
import { fill, MAX_TEXT, type Ask, type Field, type Filled } from "../../kits/forms/fill.ts";
import { COST_PRESETS } from "@bitbaum/adminkit/metrics";
import { CALL_MEANS, CALL_OUTCOMES } from "@bitbaum/adminkit/growth";
import { OUTCOME_MEANS, OUTCOMES } from "../growth/replies.ts";
import { llmHealth, modelChain } from "../model/chain.ts";

/**
 * The forms the back office can fill from a pasted document
 * (`kits/forms/fill.ts`). The field list lives here, on the server, keyed by
 * form id: the browser sends only the id and the text, never a prompt.
 *
 * Only the FREE chain (`modelChain(null, env, "free")`) is asked, at most
 * `ATTEMPTS` times, each a different model: Heidi pays nothing. Nothing is
 * saved: the values go into the form for the owner to read and save.
 */

export const ATTEMPTS = 3;
export const MAX_TOKENS = 800;
const TIMEOUT_MS = 30_000;

export const FORMS = {
  loan: [
    { name: "lender", kind: "text", verbatim: true, about: "the name of the lender (bank, fund or person who lends the money)" },
    { name: "balance", kind: "money", about: "the amount lent or still owed (the principal)" },
    { name: "service", kind: "money", about: "the amount paid each month, interest and principal together, only if the document states a monthly amount" },
    { name: "rate", kind: "number", about: "the interest rate in percent per year" },
    { name: "minCash", kind: "money", about: "a covenant: the minimum cash the borrower must hold" },
    { name: "minRunway", kind: "number", about: "a covenant: the minimum runway in months the borrower must keep" },
    { name: "minMrr", kind: "money", about: "a covenant: the minimum monthly recurring revenue the borrower must reach" },
    {
      name: "reportEvery",
      kind: "choice",
      about: "how often the borrower must send financial reports to the lender",
      choices: [
        { value: "1", means: "monthly" },
        { value: "3", means: "quarterly" },
        { value: "6", means: "every six months" },
        { value: "12", means: "yearly" },
      ],
    },
    { name: "reportDays", kind: "number", about: "how many days after each period ends the report is due" },
  ],
  cost: [
    {
      name: "preset",
      kind: "choice",
      about: "what the cost is for",
      choices: COST_PRESETS.map((p) => ({ value: p.key, means: `${p.label}: ${p.hint}` })),
    },
    { name: "amount", kind: "money", about: "the total amount to pay, including tax" },
    {
      name: "how",
      kind: "choice",
      about: "whether the amount is charged once, every month or every year",
      choices: [
        { value: "once", means: "a single charge" },
        { value: "monthly", means: "charged every month" },
        { value: "yearly", means: "charged every year" },
      ],
    },
    { name: "on", kind: "date", about: "the invoice date or the date the amount was charged" },
    { name: "note", kind: "text", about: "who sent the invoice, and for what, in a few words" },
  ],
  deadline: [
    { name: "title", kind: "text", about: "what has to be done or sent, in a few words" },
    {
      name: "kind",
      kind: "choice",
      about: "who or what the duty is for",
      choices: [
        { value: "lender", means: "a report or payment owed to a lender" },
        { value: "investor", means: "a report owed to investors" },
        { value: "tax", means: "a tax return or tax payment" },
        { value: "accounts", means: "annual accounts, audit or a filing with a register" },
        { value: "grant", means: "a report owed to a grant giver or foundation" },
        { value: "renewal", means: "a contract, licence or insurance to renew or cancel" },
        { value: "other", means: "anything else" },
      ],
    },
    { name: "due", kind: "date", about: "the first date it is due" },
    {
      name: "every",
      kind: "choice",
      about: "how often it comes back",
      choices: [
        { value: "once", means: "only once" },
        { value: "1", means: "every month" },
        { value: "3", means: "every quarter" },
        { value: "6", means: "every six months" },
        { value: "12", means: "every year" },
      ],
    },
    { name: "until", kind: "date", about: "the last date it comes back, if the document says when it ends" },
    { name: "to", kind: "text", about: "who receives it (a person, office or address)" },
    { name: "missed", kind: "text", about: "what happens if it is late or missed (a fine, a default, interest), in the document's words" },
  ],
  lead: [
    { name: "organisation", kind: "text", verbatim: true, about: "the name of the organisation (company, care home, hospital, school, office) the text is from or about" },
    { name: "town", kind: "text", verbatim: true, about: "the town or city where the organisation is" },
    { name: "personName", kind: "text", verbatim: true, about: "the full name of the person to contact there, if one is named" },
    { name: "personRole", kind: "text", verbatim: true, about: "that person's job title or function, as written" },
  ],
  contact: [
    { name: "role", kind: "text", verbatim: true, about: "the person's job title or function, as written (for example Leitung Pflege, HR, Geschäftsführung)" },
    { name: "name", kind: "text", verbatim: true, about: "the person's full name" },
    { name: "email", kind: "text", verbatim: true, about: "the person's email address, or the organisation's if no personal one is given" },
    { name: "phone", kind: "text", verbatim: true, about: "the person's direct phone number, or the organisation's main number" },
  ],
  /** An answer to an outreach mail (`growth/replies.ts`): what it says, never who it is from. */
  reply: [
    { name: "outcome", kind: "choice", about: "what the reply says, as a whole", choices: OUTCOMES.map((o) => ({ value: o, means: OUTCOME_MEANS[o] })) },
    { name: "until", kind: "date", about: "the day they ask to be contacted again, or the day they are back, only if the reply names it" },
    { name: "person", kind: "text", verbatim: true, about: "the full name of another person they point to as responsible, if they name one" },
    { name: "personEmail", kind: "text", verbatim: true, about: "that other person's email address, if given" },
  ],
  /** The owner's notes on a phone call (`growth/calls.ts`): what came of it, and anyone named. */
  call: [
    { name: "outcome", kind: "choice", about: "what came of the call, as a whole", choices: CALL_OUTCOMES.map((o) => ({ value: o, means: CALL_MEANS[o] })) },
    { name: "until", kind: "date", about: "the day to call or write again, only if the notes name one" },
    { name: "name", kind: "text", verbatim: true, about: "the full name of the person spoken to, or of the person they named as responsible" },
    { name: "role", kind: "text", about: "that person's job or role, as the notes say it" },
    { name: "email", kind: "text", verbatim: true, about: "an email address the notes give" },
    { name: "phone", kind: "text", verbatim: true, about: "a direct phone number the notes give" },
  ],
} satisfies Record<string, Field[]>;

export type FormId = keyof typeof FORMS;
export const isFormId = (id: string): id is FormId => Object.hasOwn(FORMS, id);

export async function fillForm(id: FormId, text: string, deps: { env?: Record<string, string | undefined>; complete?: typeof kitComplete } = {}): Promise<Filled> {
  const { chain, env } = modelChain(null, deps.env ?? process.env, "free");
  const complete = deps.complete ?? kitComplete;
  const answered = new Set<unknown>();
  const ask: Ask = async (messages) => {
    const rest = chain.filter((link) => !answered.has(link));
    if (rest.length === 0) throw new Error("no other free model left to ask");
    const result = await complete({ chain: rest, env, health: llmHealth, temperature: 0, maxTokens: MAX_TOKENS, timeoutMs: TIMEOUT_MS, app: "heidi", feature: "owner-form-fill", messages });
    answered.add(result.link);
    return { text: result.text, model: result.id };
  };
  return fill(FORMS[id], text.slice(0, MAX_TEXT), ask, ATTEMPTS);
}
