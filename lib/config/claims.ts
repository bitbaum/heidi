/**
 * THE CLAIMS REGISTER (X02): every strengthened claim on Home, About, Method,
 * Technology, the white paper, the roadmap and the organisations page, tied to
 * what supports it.
 *
 *   flow        the live code path a visitor can use (a route, a page, the
 *               domain module behind it)
 *   test        a test that fails when the claim stops being true
 *   limitation  where the product says plainly what it does not do yet
 *
 * `key` is where the words live: a dictionary path (`home.trust.checkBody`,
 * the same in every locale) or a config page (`paper#gate`, `roadmap#…`).
 * `claims.test.ts` fails when a key no longer names copy, or when an
 * evidence file is gone. A claim with nothing to point at is not registered:
 * it is softened or removed from the copy, in every locale (X02, 2026-12-15:
 * Bernese and Valais courses «being built … with people from there who read
 * them through» became «planned»; «always tests with an unfamiliar voice»
 * became what the listening practice is built towards, with today's limit).
 *
 * Plans, Privacy, Legal and Investors own their claims separately and are not
 * here.
 *
 * In `config/`, beside the roadmap and the paper it points into: the claims
 * are about THIS deployment's copy and its course, replaced wholesale with it
 * (`variety/leak.test.ts`).
 */
export type ClaimPage = "home" | "about" | "method" | "technology" | "whitepaper" | "roadmap" | "organisations";
export type Evidence = { kind: "flow" | "test" | "limitation"; path: string };
/** `roadmap`: the id of the roadmap item, for a claim about what is planned and not there yet. */
export type Claim = { page: ClaimPage; key: string; claim: string; evidence: readonly Evidence[]; roadmap?: string };

const flow = (path: string): Evidence => ({ kind: "flow", path });
const test = (path: string): Evidence => ({ kind: "test", path });
const limitation = (path: string): Evidence => ({ kind: "limitation", path });

export const CLAIMS: readonly Claim[] = [
  // HOME
  { page: "home", key: "home.trustLine", claim: "Free to start; the warm-up needs no account", evidence: [flow("lib/pay/plan-cards.ts"), flow("app/[locale]/warmup/session/page.tsx")] },
  { page: "home", key: "home.trust.checkBody", claim: "A fixed rule list, not a model, reads every line before it is shown", evidence: [flow("lib/variety/check.ts"), test("lib/variety/check.test.ts"), test("lib/variety/leak.test.ts")] },
  { page: "home", key: "home.trust.openBody", claim: "Which model answers and how often it passes the check first time is public", evidence: [flow("app/[locale]/models/page.tsx"), flow("lib/domain/model/measured.ts"), test("lib/domain/model/measured.test.ts")] },
  { page: "home", key: "home.trust.nativeBody", claim: "Not yet checked by speakers, each situation says so; «Not right?» under any line reaches the people who write Heidi", evidence: [flow("lib/domain/review/lines.ts"), test("lib/domain/review/lines.test.ts"), limitation("lib/dialects/grid.ts")] },
  { page: "home", key: "home.dialectLead", claim: "Heidi can tell where a message comes from", evidence: [flow("lib/variety/detect.ts"), test("lib/variety/detect.test.ts")] },
  { page: "home", key: "home.dialectBody", claim: "One dialect per course; others are planned", evidence: [flow("lib/course/registry.ts"), flow("lib/course/catalogue.ts"), test("lib/course/registry.test.ts")] },
  { page: "home", key: "home.together.play", claim: "A shared round needs no account", evidence: [flow("app/api/play/challenges/route.ts"), flow("lib/domain/play")] },
  { page: "home", key: "home.problems.items.message.solution", claim: "A pasted message or a screenshot is explained, the reply checked", evidence: [flow("app/api/chat/route.ts"), test("lib/domain/model/auto-route.test.ts")] },
  { page: "home", key: "home.problems.items.work.solution", claim: "Each person decides whether to show progress; certificates checkable by link", evidence: [flow("lib/domain/teams/overview.ts"), test("lib/domain/teams/overview.test.ts"), test("lib/domain/progress/certificate.test.ts")] },
  { page: "home", key: "home.problems.items.media.solution", claim: "The listening page labels every programme dialect or Standard German", evidence: [flow("lib/listening/sources.ts"), test("lib/listening/sources.test.ts")] },
  { page: "home", key: "home.problems.items.trust.solution", claim: "No native speaker has reviewed the scenes yet, and they say so", evidence: [limitation("lib/dialects/grid.ts"), flow("lib/domain/review/lines.ts")] },
  { page: "home", key: "home.orgPoints.teamBody", claim: "A team chooses situations; a certificate per situation checkable by link", evidence: [flow("lib/domain/progress/certificate.ts"), test("lib/domain/progress/certificate.test.ts")] },

  // ABOUT
  { page: "about", key: "about.lead", claim: "Zurich German, Swiss Standard German and Swiss French are open; Swiss Italian and Romansh are written and open next", evidence: [flow("lib/course/registry.ts"), test("lib/course/registry.test.ts"), flow("lib/config/roadmap.ts")] },
  { page: "about", key: "about.sections", claim: "Research first, corrections published; what is live today and what is next", evidence: [flow("lib/research/sources.ts"), test("lib/research/sources.test.ts"), flow("lib/config/roadmap.ts")] },

  // METHOD
  { page: "method", key: "method.sections", claim: "Exposure over rules; rules inside practice; a new voice is the test; speaking last", evidence: [flow("lib/research/sources.ts"), limitation("lib/pay/plan-cards.ts"), flow("lib/domain/practice/session.ts")] },
  { page: "method", key: "research.decisions", claim: "An unfamiliar test voice and our own Zurich recordings are aims; no recordings by speakers exist yet", evidence: [limitation("lib/pay/plan-cards.ts")], roadmap: "native-review" },
  { page: "method", key: "method.loopSteps", claim: "Explained when needed, the same words come back later", evidence: [flow("lib/domain/practice/session.ts"), test("lib/domain/practice/memory.test.ts")] },

  // TECHNOLOGY
  { page: "technology", key: "technology.heidiBody", claim: "Dictation writes what you mean; the voice says which language it speaks; the check runs without a model", evidence: [flow("app/api/transcribe/route.ts"), flow("lib/voice/variety.ts"), flow("lib/variety/check.ts"), test("lib/research/speech-claims.test.ts")] },
  { page: "technology", key: "technology.engineNotes", claim: "The order is our measured ranking; no key or quota answers 503", evidence: [flow("lib/domain/model/chain.ts"), test("lib/domain/model/chain.test.ts"), test("lib/research/engine.test.ts")] },
  { page: "technology", key: "technology.evalWhat", claim: "Speaking reports only what can be measured; no pronunciation score", evidence: [flow("lib/domain/speaking/feedback.ts"), test("lib/domain/speaking/feedback.test.ts")] },
  { page: "technology", key: "technology.corporaLead", claim: "Public corpora and their licences", evidence: [flow("lib/research/language-tech.ts"), test("lib/research/language-tech.test.ts")] },

  // WHITE PAPER
  { page: "whitepaper", key: "paper#gate", claim: "Every line is checked before you see it", evidence: [flow("lib/variety/check.ts"), test("lib/variety/check.test.ts")] },
  { page: "whitepaper", key: "paper#variety", claim: "Course records and variety packs", evidence: [flow("lib/course/registry.ts"), test("lib/course/stored.test.ts")] },
  { page: "whitepaper", key: "paper#measure", claim: "No question can be answered from its options; the check has two forms held out of practice", evidence: [flow("lib/domain/questions/standard.ts"), flow("lib/domain/check/forms.ts"), test("lib/variety/packs/authored/sector-gist.test.ts")] },
  { page: "whitepaper", key: "paper#refuse", claim: "A register of claims we do not make", evidence: [test("lib/research/speech-claims.test.ts")] },
  { page: "whitepaper", key: "paper#privacy", claim: "The device keeps what it can", evidence: [flow("lib/browser/course-store.ts")] },
  { page: "whitepaper", key: "paper#what", claim: "Lessons, real messages and conversation", evidence: [flow("app/api/chat/route.ts"), flow("lib/domain/inventory/current.ts")] },

  // ROADMAP: only what it says is in progress needs work that exists.
  { page: "roadmap", key: "roadmap#native-review", claim: "Lines can be read and corrected by speakers", evidence: [flow("lib/domain/review/lines.ts")] },
  { page: "roadmap", key: "roadmap#zurich-lexicon", claim: "Grounding answers in Zurich vocabulary is in progress", evidence: [flow("lib/dialects/grid.ts"), test("lib/dialects/grid.test.ts")] },
  { page: "roadmap", key: "roadmap#zurich-journey", claim: "Guided paths are in progress", evidence: [flow("lib/variety/guided.ts")] },
  { page: "roadmap", key: "roadmap#swiss-standard", claim: "Swiss Standard German and Swiss French are open, with grammar, listening questions and a care check", evidence: [test("lib/domain/orgs/sector-courses.test.ts"), test("lib/course/grammar.test.ts"), flow("lib/variety/packs/de-ch.ts"), flow("lib/course/registry.ts"), test("lib/config/languages.test.ts")] },
  { page: "roadmap", key: "roadmap#french", claim: "Swiss Italian and Romansh are written and not open yet", evidence: [flow("lib/variety/packs/it-ch.ts"), flow("lib/variety/packs/rm.ts"), test("lib/config/languages.test.ts")] },

  // ORGANISATIONS
  { page: "organisations", key: "organisations.heroTitle", claim: "Every sector can train in every open course; the page counts what each has", evidence: [flow("lib/domain/orgs/sector-courses.ts"), test("lib/domain/orgs/sector-courses.test.ts")] },
  { page: "organisations", key: "organisations.teamsBody", claim: "A team chooses its focus; people decide whether to show standing; certificates by link", evidence: [flow("lib/domain/teams/overview.ts"), test("lib/domain/teams/overview.test.ts"), test("lib/domain/progress/certificate.test.ts")] },
  { page: "organisations", key: "organisations.passesBody", claim: "A pass asks three times as much in the chat; one code per person", evidence: [flow("lib/config/payments.ts"), flow("lib/config/caps.ts"), flow("lib/pay/codes.ts"), test("lib/pay/codes.test.ts")] },
];

/**
 * EVERY «COMING SOON», AND THE ROADMAP ITEM IT STANDS FOR (2026-12-26).
 *
 * A label that says something is coming is a promise. It is kept honest by
 * pointing at its item on the roadmap, where the order and the state are
 * said once. `claims.test.ts` reads every English string: one that says
 * "coming soon" and is not listed here, or whose item is not on the roadmap,
 * fails. The plans page draws the link from the same id (`#step-<id>`).
 */
export const COMING: readonly { key: string; roadmap: string }[] = [
  { key: "plans.soonButton", roadmap: "paid-plans" },
  { key: "plans.plus.soonPrice", roadmap: "paid-plans" },
  { key: "privacy.flows.passInterest", roadmap: "paid-plans" },
];
