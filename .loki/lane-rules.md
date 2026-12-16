# Lane rules — every Heidi session reads this first

Standing rules for any Loki Claude Code session working on this repo. A task prompt gives the goal and the acceptance list; these rules apply to every task.

## Ship path
- Branch off the current `origin/main`. Open a NON-DRAFT PR to `bitbaum/heidi`.
- Never force-push. Never `--no-verify`. Never merge or deploy by hand.
- The PR ships through GitHub's `verify` check and GitHub auto-merge (squash, armed by the forge bridge), then GitHub's Deploy workflow builds and ships it (AGENTS.md, "How a change goes live").
- Free tiers only. No paid API keys. CHF 0. Never print secrets, tokens or env values.
- No chat soaks and no load tests against production.

## Kits (first step of every batch)
Before any other change, bump every @bitbaum/* dependency to its latest published version (pnpm up '@bitbaum/*' --latest; keep ranges as ^x.y.z), commit it as the FIRST commit of the batch's single PR, run verify, and mention the version changes in the PR body. Never open a separate PR just for kits unless this is a kit-bump lane (title 'chore(kits): bump to <accountkit version>'). If verify fails after the bump, fix forward in the same PR or write the blocker to RESULTS.

## Heavy steps (one at a time on the shared runner)
Before tsc, lint or the full suite:
1. `free -m` shows at least 3000 MB available, and disk is below 95%.
2. Add a `HEAVY` line to `/home/ubuntu/RUNNER-LANES.md` and take the lock: `mkdir /home/ubuntu/.loki/heavy-step.lock`. If it exists, wait. Never remove a lock you did not take.
3. After the step, add a `RELEASED` line and `rmdir` the lock.

## Tests
- `node --test --test-concurrency=1`. tsc, lint and the FULL suite must pass locally before you push.
- `lib/variety/leak.test.ts`: taught-language (Zurich German) strings live only in packs. Run it explicitly when you touch strings.

## Reporting
- After the deploy, write the result (PR URL, merged SHA, files changed) to the RESULTS file the task names. Do not close your own session.
