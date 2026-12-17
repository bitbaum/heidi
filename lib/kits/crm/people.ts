import { emailOf, nameKey, phoneOf } from "./model.ts";

/**
 * THE PEOPLE A PAGE NAMES. A model reads an organisation's own pages (team,
 * contact, imprint) and proposes who works there; this file keeps only what
 * the pages say, word for word:
 *
 *   - the name stands in the page text, and looks like a person's name
 *     (two to four words, capitalised, no digits), not the organisation's;
 *   - the role stands in the same passage (`quote`), and the passage stands
 *     in the page;
 *   - an address or a number is kept only if it is written in the page.
 *
 * Nothing is guessed: no "firstname.lastname@" built from a pattern. A person
 * proposed here is `unverified` until the owner adds them.
 *
 * The model is the caller's (`ask`); this file imports only the kit.
 */

export type Message = { role: "system" | "user"; content: string };
export type Ask = (messages: Message[], attempt: number) => Promise<{ text: string; model: string }>;

export type FoundPerson = { name: string; role: string; email?: string; phone?: string; quote: string };
export type People = { people: FoundPerson[]; dropped: { name: string; why: string }[]; model: string | null };

export const MAX_PAGE_TEXT = 14_000;
const MAX_PEOPLE = 15;

const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

export function peopleMessages(text: string, organisation: string, roles: readonly string[] = []): Message[] {
  return [
    {
      role: "system",
      content:
        "You read pages of an organisation's website and list the people they name with their job. Use only what the pages state. " +
        "Never invent or complete an e-mail address or phone number; give one only if it is written next to that person. " +
        'Reply with one JSON object {"people": [{"name": ..., "role": ..., "email": ... or null, "phone": ... or null, "quote": ...}]} and nothing else. ' +
        '"quote" is the exact words copied from the page that show the name and the role together. List at most 15 people, the most senior and the ones in charge of staff, training or care first. ' +
        'If the pages name nobody, reply {"people": []}.',
    },
    {
      role: "user",
      content: `Organisation: ${organisation}\n${roles.length ? `People we look for first: ${roles.join(", ")}\n` : ""}\nPages:\n"""\n${text.slice(0, MAX_PAGE_TEXT)}\n"""`,
    },
  ];
}

function firstJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

const PARTICLES = new Set(["von", "van", "de", "di", "da", "du", "del", "la", "le", "dr.", "prof.", "med.", "lic.", "phil."]);

/**
 * A person's name: two to four capitalised words, letters only (with hyphens,
 * apostrophes, titles and particles). A lowercase word right after a particle
 * belongs to it ("van der", "von der", "de la"); anywhere else it does not,
 * so a role such as "Leiterin der Pflege" is not taken for a name.
 */
export function looksLikeName(name: string, organisation = ""): boolean {
  const words = name.trim().split(/\s+/);
  if (words.length < 2 || words.length > 5 || /\d|@|\//.test(name)) return false;
  const caps = words.filter((w, i) => {
    const lower = w.toLowerCase();
    if (PARTICLES.has(lower)) return false;
    const previous = words[i - 1]?.toLowerCase();
    return !(w === lower && previous !== undefined && PARTICLES.has(previous));
  });
  if (caps.length < 2 || !caps.every((w) => /^\p{Lu}[\p{L}'’.-]*$/u.test(w))) return false;
  return !organisation || nameKey(name) !== nameKey(organisation);
}

/** Keeps the people the page states, and says why each other one was dropped. */
export function checkPeople(answer: unknown, text: string, organisation = ""): Omit<People, "model"> {
  const page = squash(text);
  const digitsOfPage = text.replace(/\D/g, "");
  const people: FoundPerson[] = [];
  const dropped: People["dropped"] = [];
  const list = answer && typeof answer === "object" && Array.isArray((answer as { people?: unknown }).people) ? ((answer as { people: unknown[] }).people) : [];
  for (const raw of list.slice(0, MAX_PEOPLE * 2)) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const name = typeof r.name === "string" ? r.name.replace(/\s+/g, " ").trim() : "";
    const role = typeof r.role === "string" ? r.role.replace(/\s+/g, " ").trim() : "";
    const quote = typeof r.quote === "string" ? r.quote.replace(/\s+/g, " ").trim() : "";
    const drop = (why: string) => dropped.push({ name: name || "?", why });
    if (!name || !looksLikeName(name, organisation)) { drop("not a person's name"); continue; }
    if (!page.includes(squash(name))) { drop("the name is not on the page"); continue; }
    if (!quote || !page.includes(squash(quote))) { drop("the passage is not on the page"); continue; }
    if (!squash(quote).includes(squash(name))) { drop("the passage does not name them"); continue; }
    // The role must stand beside the name, not inside it: a heading "Unser Team" is not a person whose role is "Team".
    if (!role || !squash(quote).replace(squash(name), " ").includes(squash(role))) { drop("the role is not in the passage"); continue; }
    const person: FoundPerson = { name, role: role.slice(0, 120), quote: quote.slice(0, 300) };
    if (typeof r.email === "string" && r.email.trim()) {
      const email = emailOf(r.email);
      if (email && page.includes(email)) person.email = email;
    }
    if (typeof r.phone === "string" && r.phone.trim()) {
      const phone = phoneOf(r.phone);
      const national = phone?.replace(/^\+\d{2}/, "");
      if (phone && national && national.length >= 8 && digitsOfPage.includes(national)) person.phone = phone;
    }
    if (people.some((p) => nameKey(p.name) === nameKey(name))) continue;
    people.push(person);
    if (people.length >= MAX_PEOPLE) break;
  }
  return { people, dropped };
}

/**
 * Ranks people by how likely they decide on staff training: the product's
 * own `roles` first (in their order), then leadership words.
 */
export function rankPeople(people: readonly FoundPerson[], roles: readonly string[] = []): FoundPerson[] {
  const score = (p: FoundPerson) => {
    const r = squash(p.role);
    const own = roles.findIndex((x) => x && r.includes(squash(x)));
    if (own >= 0) return own;
    if (/bildung|ausbildung|personal|hr\b|human resources|pflegedienst|leitung pflege|pflegeleitung/.test(r)) return roles.length + 1;
    if (/geschäftsleit|geschaeftsleit|direktor|direktion|heimleit|zentrumsleit|ceo|leitung|leiter|leiterin/.test(r)) return roles.length + 2;
    return roles.length + 10;
  };
  return [...people].sort((a, b) => score(a) - score(b));
}

export async function findPeople(text: string, organisation: string, ask: Ask, roles: readonly string[] = [], attempts = 2): Promise<People> {
  const messages = peopleMessages(text, organisation, roles);
  let best: People = { people: [], dropped: [], model: null };
  let failure: unknown = null;
  let answered = false;
  for (let attempt = 0; attempt < attempts; attempt++) {
    let reply: { text: string; model: string };
    try {
      reply = await ask(messages, attempt);
    } catch (error) {
      failure = error;
      continue;
    }
    answered = true;
    const parsed = firstJson(reply.text);
    if (parsed === null) continue;
    const checked = checkPeople(parsed, text, organisation);
    if (best.model === null || checked.people.length > best.people.length) best = { ...checked, people: rankPeople(checked.people, roles), model: reply.model };
    // A clean answer (nothing dropped) is believed; a messy one gets one more try.
    if (checked.dropped.length === 0) break;
  }
  // No model answered at all: that is not "the page names nobody", so say so.
  if (!answered && failure !== null) throw failure;
  return best;
}
