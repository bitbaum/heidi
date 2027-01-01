
# Heidi — agent guide

Heidi helps an adult who has German understand the Zurich German spoken around them. Product in `HEIDI.md`; this file is how to work in the repo.

## Stack

Next.js 16 (App Router, `app/[locale]/…`, seven locales) on React 19 and TypeScript 6; Tailwind 4; Postgres through Drizzle (`drizzle/`, `pnpm run db:generate`), PGlite in tests; accounts with better-auth through `@bitbaum/accountkit`; model calls through `@bitbaum/ai-kit`. Package manager `pnpm@11.25.0`. Tests are Node's own runner (`node --test`), no Jest or Vitest.

## Commands

| | |
|---|---|
| `pnpm run dev` | `next dev` |
| `pnpm run verify` | type-check, lint, `check:file-inputs`, `check:claims`, then the tests: what the forge's merge check runs |
| `pnpm run check:claims` | `bip-claims check` (`@bitbaum/bip-kit`) on `lib/config/claims.json`: every listed sentence is on a page and has its proof or its roadmap item, every measured figure says where and when |
| `pnpm run test` | the unit tests: `app/**/*.test.ts` and `lib/**/*.test.ts`, one file at a time |
| `pnpm run type-check` / `pnpm run lint` | `tsc --noEmit` / `eslint .` |
| `pnpm run build` | media check, then `next build` |

`verify` runs no browser. The browser checks (`audit:responsive`, `audit:overlays`, `audit:speaking`, `audit:language`) are run by hand, below. CI's `site` job also runs `audit:browsers`: the main pages in WebKit and Firefox at a phone's width (`scripts/audit/browsers.mjs`).

# Merge → live

<!-- fleet:rules:begin — generated from bitbaum/fleet templates/agent-rules.md; edit it there, not here -->

## Org rules

Read `bitbaum/fleet` `AGENTS.md`, `SHARED.md` and the registers it names before
inventing a host, a name, a page or a shared behaviour. Do not copy their facts
into this file.

- **Packages first.** If a `@bitbaum/*` package (or `bip-kit`, `limitkit`,
  `threadkit`, `ai-forms`) already does it, use it and fix a defect in the
  package, not in this app. Every chat is `@bitbaum/chatkit`, every search box
  `@bitbaum/searchkit`, every chart `@bitbaum/chartkit`, accounts
  `@bitbaum/accountkit`, model calls `@bitbaum/ai-kit`. Review this product's
  `package-plan.json` before building anything. When a second product needs
  what one product built (a map, a globe, a calculator), extract it into a
  package before writing the second copy.
- **The experience belongs to the package.** Anywhere a person types words
  there is a microphone (`@bitbaum/chatkit`: `Composer`, `DictationField`);
  articles are `@bitbaum/writingkit/react`, comments are chatkit's
  `CommentThread`, header, menu, tab bar and footer are `@bitbaum/sitekit`,
  every walkthrough or tour is `@bitbaum/sitekit/guide`.
  Apps own brand, words and backend, not the behaviour or the layout. If a
  component cannot do what the product needs, extend the package in the same
  session (fleet `AGENTS.md`, "The experience belongs to the package").
- **A gap is a task, not an answer.** Never end the work, or a reply, at "not
  supported" or "not available". When a source cannot be read or a case does
  not fit the model, find another way (another format or publisher, the
  official tool measured, the model extended) and do it. What truly cannot be
  done yet is tracked with its plan, never presented as a limit of the product.
- **Work from the plan, and keep it true** (the owner, 2026-12-26). The plan is
  `docs/prd/<name>/PRD.md` where there is one, else `ROADMAP.md`. Read it
  before you start; with Loki's tools connected, `loki_plan_read` shows it with
  the owner's newest changes. In the same pull request, tick what you finished
  and write in what was decided or added. End a commit message with
  `PRD: <item ID>` where the item has one, or `PRD: none, <why>`. Loki lists
  what was built and is in no plan.
- **We improve as we work.** Every session leaves the system better at the
  next one. When something fails, fix the cause where it lives (package,
  template, check, prompt, these rules) and add the check that would have
  caught it. Before building what a lab already ships (Claude, ChatGPT, Grok,
  Gemini, Cursor), study how theirs works and take the good parts. Write what
  the next agent needs where it will read it, dated (fleet `AGENTS.md`, "We
  improve as we work").
- **We only pay when somebody pays us** (the owner, 2026-12-23). A person's own
  AI key pays for itself: we are the plumbing. A subscriber's models are paid
  out of what they paid, never more. Everybody else gets free models and a
  clear offer to subscribe or bring a key. No spending on free users, tools or
  ads until the owner sets a loss budget in the back office
  (`@bitbaum/adminkit/spend`, `AiMoney`); do not propose any. Never write a
  second set of these limits in an app (fleet `AGENTS.md`, "Money").
- **Every page leads to an action.** What a reader learns, they can act on
  from the same screen: file, pay, apply, compare, ask, contact.
- **One shape per kind.** Things of the same kind look the same and sit in the
  same place (fleet `AGENTS.md`, "One shape per kind").
- **Designed, not generated.** Before building or restyling a screen, follow
  the `bitbaum-design` skill in `@bitbaum/design-tokens` (from 1.8.0:
  `.claude/skills/bitbaum-design` after `pnpm exec design-tokens-skill`, or
  `node_modules/@bitbaum/design-tokens/skills/bitbaum-design/SKILL.md`): one
  art direction, built on the tokens, then screenshotted with its `look.mjs`
  and fixed until it holds up. A visual pull request carries its screenshots.
- **GitHub Actions is CI and deploy** (decided 2026-12-23). Checks and deploys
  run on GitHub Actions. Gitea is an optional mirror.
- **One big PR per deployable unit.** Batch related work. Merge only when
  checks are green and the PR has no hold label. No duplicate CI runs. Open a
  non-draft pull request and leave it. Never merge by hand, through the merge
  API, with `--auto` or with an admin bypass. Never force-push a shared
  branch. Never use `--no-verify`.
- **Open source by default.** Existing public repos stay public. Private data
  (legal case, finances, other people's details, secrets) never goes in a repo.
- **Nothing made up.** A fact on a page or in a doc needs a source that was
  opened; where there is none, the line is removed or softened. A gap is
  filled with sourced data, never with a guess.
- **Bitcoin orange is for Bitcoin and top-of-funnel actions only.**
- **No model identifier** in anything pushed to a repository.
- Before you finish, run `node <fleet>/scripts/ci/docs-truth-audit.mjs --dir .`:
  the same check the sweep runs on every pull request.

<!-- fleet:rules:end -->

How a change goes live (verified 2026-12-16: the Deploy runs on GitHub, and
`bitbaum/forge-ops` `targets.sh`, whose reconciler logs `skip heidi: GitHub
deploys heidi (tiers.conf)`). Everything runs on GitHub: it checks, merges,
builds and deploys. The forge does not deploy heidi.

1. Open a non-draft pull request on GitHub. GitHub Actions runs `CI`: four
   unit shards and the `site` job (build, then the layout and overlay audits
   side by side), about 12 minutes. `verify` is the one required check.
2. The forge's merge bridge applies the contributor gate and arms GitHub's
   auto-merge (squash). Green `verify` merges it on GitHub.
3. The push to main starts `.github/workflows/deploy.yml` within seconds:
   loki's `selfhost-deploy.yml` builds on GitHub and ships to the box with
   the deploy key in this repo's secrets (about 9 minutes for #523), then
   `smoke` requests every page (under a minute).
4. Live when https://fragheidi.ch/api/health reports the merged commit.
   Check it with the smoke script, which fails unless the served `commit`
   is the one you name (full or abbreviated, 7+ characters), then exercise
   the journey you changed:

   ```
   scripts/smoke.sh https://fragheidi.ch "$(git rev-parse origin/main)"
   EXPECT_SHA=<sha> scripts/smoke.sh          # the same, from the environment
   ```

`account / lifecycle` (accounts in a browser) is the `account` job of the `CI`
run since 23 December 2026, and `verify` asks for it on a pull request since
#669. ECONNRESET right after the recovery scenario means the server was
building courses and answered nobody for longer than a waiting connection is
kept: measure how long `courseData` takes (`lib/course/data.ts`) before looking
for a fault in the sign-in. By hand:
`gh workflow run browser-smoke.yml --ref <branch>`.

To redeploy without a new commit (after a box env change), run the Deploy
workflow by hand: Actions → Deploy → Run workflow on `main`.

# Layout: the mistake this repo keeps making

Horizontal overflow has been reported from a phone three times, by a person,
after it was live: the chat transcript, `/portal`, and the header the day an
avatar was added to it. Every one of them passed review, passed the type
checker and passed every test. They are LAYOUT facts — real glyphs, real font,
real viewport — and reading the source finds none of them.

So before changing anything that affects layout, know these four:

1. **A grid track defaults to `auto`, whose automatic minimum is min-content.**
   One `truncate` line is `white-space: nowrap`, so its min-content is the
   whole sentence, and the column becomes as wide as it. Put `grid-cols-safe`
   (globals.css) on any grid whose base layout is one column.
2. **A flex item refuses to shrink below its content** unless it is told to.
   `min-w-0` on the item, or `wrap-anywhere` on a container of text nobody on
   this side wrote.
3. **`overflow-x: clip` on the body is a backstop, not a fix.** It turns a
   sideways-scrolling site into a clipped card. The card is still broken.
4. **An `absolute right-0` panel hangs from the nearest positioned ancestor.**
   That is correct only while its button is the last control in the row. Put
   the anchor on the row.

# The microphone is the same mistake, one floor down

"I don't think that the speaking part works, at least with regards to the
dialect" was answered with a question — what did you see? — when everything
needed to find out was already here. Chrome takes a fake microphone, the page
is three clicks, and the network tab says whether audio was sent.

A microphone fact needs a real `getUserMedia`, a real `MediaRecorder` and a
real upload, and reading the source finds none of them. The unit tests around
`useRecorder` all pass whether or not a single byte of audio ever leaves the
page.

```bash
pnpm run dev                                        # in another terminal
pnpm run audit:speaking                             # both varieties, both lengths
BASE=https://fragheidi.ch pnpm run audit:speaking
AUDIO=~/zuerich.wav pnpm run audit:speaking         # for transcript QUALITY
```

It makes its own audio (ffmpeg, pink noise under a tremolo) because Chrome's
synthetic tone sits below this product's own `too-quiet` floor — measure with
that and every take reads as unusable, and the harness blames the page for its
own microphone. It found one real defect on its first run: a 1.5-second take,
which the product itself calls too short to say anything about, was sent to the
transcriber and came back as «Bis zum nächsten Mal.» — four words nobody said.

And run the check, which is the only thing here that actually finds them:

```bash
pnpm run dev                                        # in another terminal
pnpm run audit:responsive                           # every page, 3 languages
LOCALES=de,fr,ru WIDTHS=320 pnpm run audit:responsive   # narrow it down
```

It measures elements rather than the document (the backstop hides the document
symptom), and it OPENS the header's dropdowns, because measuring a page at
rest is what let the fourth one through. Nothing runs it for you: `verify` and the
forge's merge check start no browser, so run it yourself before you open a pull
request that touches layout.

It also lays out every word and fails on one drawn across two lines
(`findBrokenWords` from `@bitbaum/chatkit/audit`): nothing overflows, nothing
is clipped, and «Schwiizerdütsch» still read «Schwiizerd / ütsch» in the
footer on every page, because `wrap-anywhere` makes a box willing to cut a word
whenever a narrower one would fit. Reserve `wrap-anywhere` for text nobody on
this side wrote; a known word gets a column wide enough for it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Implementation checkpoint: [Everyday Ask Heidi](docs/handoffs/2026-12-08-everyday-chat.md).
