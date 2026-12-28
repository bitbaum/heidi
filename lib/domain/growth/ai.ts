import type { Link } from "@bitbaum/ai-kit";
import { confirms, distinctiveWords, guessDomains, hostCarries, peoplePages, type Evidence } from "../../kits/crm/confirm.ts";
import { fetchPage, type PageResult } from "../../kits/crm/fetch-page.ts";
import type { Account } from "../../kits/crm/model.ts";
import { findPeople, type FoundPerson } from "../../kits/crm/people.ts";
import { pageLinks, readPage } from "../../kits/crm/quick.ts";
import { askModel } from "../model/ask.ts";
import { llmHealth, modelChain } from "../model/chain.ts";
import type { Ask, Message } from "./writer.ts";

/**
 * THE SALES TOOLS' MODELS. Every call here is made because a person pressed
 * a button, and only FREE models are asked (`modelChain(…, "free")`): the
 * back office costs nothing to run. What a model says is never stored as
 * it said it: websites are confirmed against the page (`kits/crm/confirm`),
 * people against the page text (`kits/crm/people`), drafts against the facts
 * (`writer.ts`).
 *
 * Finding a website needs a search: Groq's own browser search, offered on
 * its GPT-OSS models (console.groq.com/docs/browser-search). On Groq's free
 * plan nothing is billed (console.groq.com/docs/billing-faqs: billing starts
 * with the paid Developer tier, which needs a payment method). Without a
 * Groq key the button says so and the person pastes the website.
 */

type Env = Record<string, string | undefined>;
type Deps = { env?: Env; complete?: typeof askModel; fetch?: typeof fetchPage };

const TIMEOUT_MS = 45_000;

/** An `ask` over the free chain: each attempt a different model, so one bad answer is not asked twice. */
export function freeAsk(feature: string, maxTokens: number, deps: Deps = {}, timeoutMs = TIMEOUT_MS): Ask {
  const { chain, env } = modelChain(null, deps.env ?? process.env, "free");
  const complete = deps.complete ?? askModel;
  const answered = new Set<Link>();
  return async (messages: Message[]) => {
    const rest = chain.filter((link) => !answered.has(link));
    if (rest.length === 0) throw new Error("no other free model left to ask");
    const result = await complete({ chain: rest, env, health: llmHealth, temperature: 0.3, maxTokens, timeoutMs, feature, priority: "waiting", messages });
    answered.add(result.link);
    return { text: result.text, model: result.id };
  };
}

/**
 * The free links that can search the web (Groq's GPT-OSS models), the smaller
 * first. Learners' chat runs on the same free models, each with its own daily
 * token allowance, and leads with the larger one; a search (whose results
 * count as input) spends the allowance learners need least.
 */
export function searchLinks(env: Env = process.env): Link[] {
  const links = modelChain(null, env, "free").chain.filter((l) => l.provider.baseUrl.includes("groq.com") && /gpt-oss/.test(l.model));
  const size = (l: Link) => Number(/(\d+)b\b/i.exec(l.model)?.[1] ?? 1e9);
  return [...links].sort((a, b) => size(a) - size(b));
}

/** A vendor's refusal for its daily allowance, as the ai-kit reports it ("429 daily"). */
export const isDailyLimit = (error: unknown) => /\b429\b[^;]*\bdaily\b|tokens per day|\bTPD\b/i.test(String((error as Error)?.message ?? error));

/**
 * Where the tools look: the deployment's market, not the engine's (Heidi's:
 * `lib/config/sales-voice.ts`).
 */
export type Market = {
  /** The country phone numbers are read for (ISO 3166, "CH"). */
  country: string;
  /** The country as a web search is asked to look in it ("Switzerland"). */
  searchIn: string;
  /** Top-level domains a bare address in a search answer may end in. */
  domains: readonly string[];
  /** The market's directories, maps and job boards: they list organisations and are none. "name." matches any ending. */
  directories: readonly string[];
  /** Words many organisation names in this market share, so they tell no one apart (`kits/crm/confirm`). */
  commonWords: ReadonlySet<string>;
};

/** Sites anywhere that list organisations rather than being one: their pages hold everyone's phone number. */
const EVERYWHERE = ["google.", "facebook.com", "instagram.com", "linkedin.com", "wikipedia.org", "yelp.", "tripadvisor.", "xing.com", "kununu.", "indeed.", "exa.ai"];

/** Whether a host is one of `listed`: the host or a subdomain of it; "name." for that name under any ending. */
export function listedHost(host: string, listed: readonly string[]): boolean {
  return listed.some((entry) => (entry.endsWith(".") ? host.startsWith(entry) || host.includes(`.${entry}`) : host === entry || host.endsWith(`.${entry}`)));
}

/** The addresses a search answer points at, in its order: its results first, then links in its text. */
export function candidatesFrom(raw: unknown, text: string, market: Market): string[] {
  const urls: string[] = [];
  const message = (raw as { choices?: { message?: { executed_tools?: { search_results?: { results?: { url?: string }[] } }[] } }[] })?.choices?.[0]?.message;
  for (const tool of message?.executed_tools ?? []) for (const r of tool.search_results?.results ?? []) if (r.url) urls.push(r.url);
  const tlds = market.domains.map((d) => d.replace(/[^a-z0-9-]/gi, "")).filter(Boolean).join("|");
  const addresses = new RegExp(String.raw`https?:\/\/[^\s)\]【>"']+` + (tlds ? String.raw`|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:${tlds})\b(?:\/[^\s)\]【>"']*)?` : ""), "gi");
  for (const m of text.matchAll(addresses)) urls.push(m[0]);
  const directories = [...EVERYWHERE, ...market.directories];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const u of urls) {
    let url: URL;
    try {
      url = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`);
    } catch {
      continue;
    }
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (listedHost(host, directories) || seen.has(host)) continue;
    seen.add(host);
    out.push(url.toString());
  }
  return out;
}

export type WebsiteFound =
  | { ok: true; website: string; page: string; evidence: Evidence; title: string | null; description: string | null }
  | { ok: false; why: "no-search" | "not-found" | "busy" | "failed" };

const describe = (html: string) => {
  const m = /<meta[^>]+(?:name|property)=["'](?:og:)?description["'][^>]*content=["']([^"']{20,400})["']/i.exec(html);
  return m ? m[1]!.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, " ").trim() : null;
};

/**
 * The account's own website. First the addresses its name suggests
 * (`guessDomains`): a page fetch each and no model. Then, only if none is
 * theirs, a web search proposes. Either way the page decides (`confirms`);
 * at most five search candidates are read.
 */
export async function findWebsite(account: Pick<Account, "name" | "phone" | "place">, market: Market, deps: Deps = {}): Promise<WebsiteFound> {
  const env = deps.env ?? process.env;
  const get = deps.fetch ?? fetchPage;
  /** The page at `url`, if it is the account's. */
  const check = async (url: string): Promise<WebsiteFound | null> => {
    let page: PageResult;
    try {
      page = await get(url);
    } catch {
      return null;
    }
    if (!page.ok) return null;
    const at = new URL(page.url);
    const read = readPage(page.html, market.country, at.hostname);
    const evidence = confirms(account, read.text + "\n" + read.found.phones.join("\n"), market.commonWords, at.hostname);
    if (!evidence) return null;
    // Their own domain: the site is the domain. A page on someone else's (an
    // operator running several homes): the site is that page.
    const own = hostCarries(at.hostname, distinctiveWords(account.name, market.commonWords));
    const website = own || at.pathname === "/" ? at.origin + "/" : at.origin + at.pathname;
    return { ok: true, website, page: page.url, evidence, title: read.name, description: describe(page.html) };
  };

  const tld = market.domains[0];
  if (tld) {
    const guesses = guessDomains(account.name, account.place.town, tld, market.commonWords);
    const tried = await Promise.all(guesses.map(async (host) => (await check(`https://${host}/`)) ?? (await check(`https://www.${host}/`))));
    const hit = tried.find(Boolean);
    if (hit) return hit;
  }

  const chain = searchLinks(env);
  if (chain.length === 0) return { ok: false, why: "no-search" };
  const complete = deps.complete ?? askModel;
  const where = [account.place.street, [account.place.postcode, account.place.town].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  let result: Awaited<ReturnType<typeof askModel>>;
  try {
    result = await complete({
      chain,
      env,
      health: llmHealth,
      temperature: 0,
      maxTokens: 2000,
      timeoutMs: 60_000,
      feature: "growth-find-website",
      priority: "waiting",
      tools: [{ type: "browser_search" }],
      toolProtocol: "native",
      extraBody: { tool_choice: "required", reasoning_effort: "low" },
      messages: [{ role: "user", content: `Find the official website of this organisation in ${market.searchIn}: "${account.name}"${where ? `, ${where}` : ""}. Reply with the website's address only.` }],
    });
  } catch (error) {
    return { ok: false, why: isDailyLimit(error) ? "busy" : "failed" };
  }
  const words = distinctiveWords(account.name, market.commonWords);
  const candidates = candidatesFrom(result.raw, result.text, market).sort((a, b) => {
    const own = (u: string) => Number(words.some((w) => new URL(u).hostname.replace(/[^a-z0-9]/gi, "").toLowerCase().includes(w)));
    return own(b) - own(a);
  });
  for (const candidate of candidates.slice(0, 5)) {
    const home = new URL(candidate).origin + "/";
    const tries = candidate.replace(/\/$/, "") === home.replace(/\/$/, "") ? [home] : [home, candidate];
    for (const url of tries) {
      const found = await check(url);
      if (found) return found;
    }
  }
  return { ok: false, why: "not-found" };
}

export type PeopleFound = { ok: true; people: (FoundPerson & { page: string })[]; emails: string[]; pages: string[]; model: string | null } | { ok: false; why: "no-website" | "unreachable" | "busy" | "failed" };

/**
 * The people an organisation's own website names: its home page and up to
 * four team, contact, about or imprint pages, read once each; a free model
 * proposes, `checkPeople` keeps what the pages say.
 */
export async function findPeopleOnSite(website: string, organisation: string, roles: readonly string[], market: Market, deps: Deps = {}): Promise<PeopleFound> {
  const get = deps.fetch ?? fetchPage;
  let home: PageResult;
  try {
    home = await get(website);
  } catch {
    return { ok: false, why: "unreachable" };
  }
  if (!home.ok) return { ok: false, why: "unreachable" };
  const pages: { url: string; text: string; emails: string[] }[] = [];
  const add = (url: string, html: string) => {
    const read = readPage(html, market.country, new URL(url).hostname);
    pages.push({ url, text: read.text.slice(0, 4000), emails: read.found.emails });
  };
  add(home.url, home.html);
  for (const url of peoplePages(pageLinks(home.html, home.url))) {
    try {
      const p = await get(url);
      if (p.ok) add(p.url, p.html);
    } catch {
      // A page that does not answer is left out; the others are read.
    }
  }
  const text = pages.map((p) => `--- ${p.url}\n${p.text}`).join("\n\n");
  try {
    const found = await findPeople(text, organisation, freeAsk("growth-find-people", 1600, deps), roles);
    const people = found.people.map((person) => ({ ...person, page: pages.find((p) => p.text.replace(/\s+/g, " ").toLowerCase().includes(person.name.toLowerCase()))?.url ?? home.url }));
    const host = new URL(home.url).hostname.replace(/^www\./, "");
    const emails = [...new Set(pages.flatMap((p) => p.emails))].filter((e) => e.endsWith(`@${host}`) || e.split("@")[1]?.endsWith(host)).slice(0, 5);
    return { ok: true, people, emails, pages: pages.map((p) => p.url), model: found.model };
  } catch (error) {
    return { ok: false, why: isDailyLimit(error) ? "busy" : "failed" };
  }
}
