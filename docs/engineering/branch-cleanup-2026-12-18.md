# Branch cleanup, 18 December 2026

The owner asked for no unfinished or abandoned work anywhere: what is worth
keeping lands on `main`, the rest is dropped with a reason. This page is the
record once the branches below are deleted. GitHub may keep a deleted
branch's commits reachable by sha for a while, but nothing guarantees it: the
reasons below are what lasts.

Base: `main` at `ff061c4` (#556), which is what fragheidi.ch serves
(`/api/health`, 18 December). The one pull request open that day, #557
(admin documentation, its own session), merged the same day and is merged
into this branch; no pull request is left open.

## How «landed» was measured

No branch tip is an ancestor of `main`: work arrived by squash merges and
was often rewritten afterwards. So for every commit a branch has that `main`
does not, each added line of at least 12 characters was looked up among all
lines of every file on `main` (anywhere, so a moved file still counts). The
percentage below is that share. Every commit under 85 % was then read by
hand, and so were the four items the cleanup named; the unmatched lines were
in each case later rewrites of the same feature on `main`, except where the
verdict says otherwise. The script is short enough to restate: per commit,
`git show --unified=0`, strip each `+` line, test membership in the set of
stripped lines of `git ls-tree -r main`.

## Verdicts

| Branch | Tip | Tip date | Added lines on main | Verdict |
|---|---|---|---|---|
| `claude/chat` | `40f3f70e` | 2026-12-16 | 98 % of 18680 | Landed. Guest limit, sharing (behind `HEIDI_SHARE_PAGES`), chat quality. |
| `claude/course-de-ch` | `c72d589e` | 2026-12-16 | 97 % of 1574 | Landed. The Swiss Standard German course (hidden, `building`). |
| `claude/course-fr-ch` | `4ec4de7e` | 2026-12-16 | 91 % of 1652 | Landed. Later commits on main reworded some lines. |
| `claude/course-it-ch` | `15bd4e83` | 2026-12-16 | 92 % of 1111 | Landed. Later commits on main reworded some lines. |
| `claude/course-rm` | `fa0dc338` | 2026-12-16 | 94 % of 739 | Landed. The scaffold's tests were rewritten for the multi-course engine. |
| `claude/engine-2` | `a308101b` | 2026-12-17 | 97 % of 25900 | Landed. The two bottom-bar commits were superseded by main's later dock classes (`flex-auto`, icons hidden below 360px); «review voices in the request's course» is on main as `sceneById(…, data.scenes)`. |
| `claude/games` | `94572338` | 2026-12-16 | 93 % of 8695 | Landed. Debate cards, topic tables, challenges by topic, live rounds. |
| `claude/heidi-paths-and-checks` | `85981a4f` | 2026-12-15 | 96 % of 1507 | Landed. |
| `claude/multi-course` | `f03b1a2f` | 2026-12-16 | 93 % of 6437 | Landed. The multi-course engine. |
| `claude/r2-review` | `1ade8b6d` | 2026-12-17 | 97 % of 303 | Landed. Its two wiring-test edits were superseded: `lib/voice/wired.test.ts` on main pins the same wiring (the take judged against its course's pack). |
| `claude/r2-voice` | `24fa42fb` | 2026-12-17 | 94 % of 595 | Landed. The pre-generated audio seam (`lib/voice/audio-files.ts`). |
| `claude/r4-photos` | `ae2ab418` | 2026-12-18 | 10 % of 394 | Not judged: another agent's branch in progress tonight (scene photographs). |
| `claude/register-ladders-body-terms` | `73f106e9` | 2026-12-13 | 96 % of 927 | Landed. |
| `claude/simplicity` | `39a759ed` | 2026-12-16 | 90 % of 591 | Landed, except item 8 (hide the bar's «Practise» where the page's button practises): dropped, because main keeps all three doors by the owner's decision of 2026-12-16 (comment in `chat/dock.tsx`). |
| `claude/smart-practice` | `4086c321` | 2026-12-16 | 94 % of 8905 | Landed. Rounds lean toward interests, work and goal (`lib/domain/practice/lean.ts`). |
| `next` | `289c0e06` | 2026-12-09 | 98 % of 283003 | Dropped. A 2026-12-09 snapshot with unrelated history. Its two files absent from main are superseded: `exchange/appointment.tsx` by the authored pair activity (`lib/domain/exchange/activity.ts`, `stammtisch/exchange/activity.tsx`, the Zurich appointment in the course content); `exercises/level-badge.test.ts` pinned an absolutely positioned «why» panel in `question-card.tsx`, which now lives in flow in `session/difficulty.tsx`, so there is nothing left to pin. |
| `salvage/2026-12-18/heidi-agent-a1bcb69c7e86e5a3e` | `18450376` | 2026-12-15 | 82 % of 1759 | Landed, and its empty Bernese recognition lesson type (A08) dropped in this PR. Every file the branch added is on main (`regional.ts`, `recognition.ts`, the bridge-grammar test; `purity.ts` is further on main); the two `drizzle/next-release/*.sql` contract steps shipped as `0065_course_keys.sql`; the unmatched lines are the de-ch scaffold, replaced by the full course. `lib/variety/recognition.ts` had no content and no consumer, so this PR removes it; A08 waits for sourced Bernese audio and two reviewers. |
| `salvage/2026-12-18/heidi-agent-a1f55eb0c81784f9f` | `77f73125` | 2026-12-15 | 91 % of 1766 | Landed. One next action (L01), prerequisites and «Skip, I know this» (L03), opt-in boards and ties; the unmatched lines are later rewrites on main. |
| `salvage/2026-12-18/heidi-agent-a41868818499c7a04` | `c68aa585` | 2026-12-15 | 95 % of 19702 | Landed (a merge of the same day's branches). |
| `salvage/2026-12-18/heidi-agent-a574778ab6484cea1` | `6893193e` | 2026-12-15 | 96 % of 27570 | Landed. |
| `salvage/2026-12-18/heidi-agent-a65a075070460f31e` | `f2a2560d` | 2026-12-15 | 96 % of 26597 | Landed. |
| `salvage/2026-12-18/heidi-agent-a70bd174a5e691b28` | `53edd0bf` | 2026-12-15 | 97 % of 3333 | Landed. Private partner calls (T05). |
| `salvage/2026-12-18/heidi-agent-aa4f0c132f765c8e6` | `9d5697eb` | 2026-12-15 | 98 % of 1622 | Landed. The claims register is on main as `lib/config/claims.ts` + `claims.test.ts` (moved into `config/` beside the roadmap and paper it points into); its entries were already updated to today's copy (four courses written and closed, Swiss Standard German and the other three on the roadmap) and its test passes. Course-aware passes, the global cap, plan economics, the adult gate and the health-commit smoke check are on main too. |
| `salvage/2026-12-18/heidi-agent-abbf6cf505139ba48` | `9794b753` | 2026-12-15 | 95 % of 1986 | Landed. The spoken turn loop (S08). |
| `salvage/2026-12-18/heidi-agent-ada0ccfc39fafa7c5` | `0ee81ac1` | 2026-12-15 | 97 % of 1930 | Landed. The correction style goes with every chat message. |
| `salvage/2026-12-18/heidi-agent-afbef0b56d71dfb6a` | `45626033` | 2026-12-15 | 96 % of 10863 | Landed. |
| `salvage/2026-12-18/heidi-interesting-wescoff-5d67c4` | `0fe85893` | 2026-12-18 | 90 % of 119 | Landed, except `.claude/launch.json` (a local dev-server launcher on one laptop's port): dropped as personal editor configuration. |
| `salvage/2026-12-18/heidi-simulated-learner-pilot` | `d6e50dbb` | 2026-12-18 | 25 % of 106 | Dropped: everything in it is on main in a later, complete form. The appointment card (`appointment.tsx`, `lib/domain/exchange/appointment.ts`, hard-coded German and English, `gsw-zh` named in a component) is the authored pair activity with seven-locale words and the activity in the course's content; the «could no longer be resumed» notice is `restoreMiss` with a reason (`lib/domain/practice/resume.ts`); the guided-path wiring is `activitiesAt`. |
| `salvage/heidi-24ac4106-2026-12-11` | `fae5d16b` | 2026-12-06 | 98 % of 261116 | Dropped. A 2026-12-06 snapshot with unrelated history. Absent from main: `stammtisch/exchange/conversation.tsx`, superseded by `stammtisch/exchange/messenger.tsx` (the same polling conversation with report, block and the writing buttons); `level-badge.test.ts`, see `next`. |
| `salvage/heidi-4f2b2825-2026-12-11` | `eda357ea` | 2026-12-11 | 98 % of 255141 | Dropped. Snapshot; its only file absent from main is `exchange/conversation.tsx`, superseded by `stammtisch/exchange/messenger.tsx`. |
| `salvage/heidi-55b6912a-2026-12-11` | `d297e497` | 2026-12-07 | 98 % of 281498 | Dropped. Snapshot; its only file absent from main is `level-badge.test.ts`, see `next`. |
| `salvage/heidi-6a57b0b8-2026-12-11` | `2aded4ff` | 2026-12-06 | 98 % of 248092 | Dropped. Snapshot; no file absent from main. |
| `salvage/heidi-release-5e66131-2026-12-11` | `c577dd6c` | 2026-12-06 | 98 % of 261817 | Dropped. Snapshot; `conversation.tsx` and `level-badge.test.ts`, as above. |
| `salvage/heidi-release-exec-2026-12-11` | `827f9526` | 2026-12-06 | 98 % of 248954 | Dropped. Snapshot; no file absent from main. |

## What this PR changes because of it

- Removed `lib/variety/recognition.ts` and its test: a lesson type for
  Bernese recognition with no lesson in it and nothing that read it. The
  contract it wrote down (sourced audio only, labelled differences, two
  speaker reviews) is in the PRD's A08 row and in this page's history; it
  will be designed against the multi-course engine when there is a recording
  and a reviewer.
- Nothing else needed porting: the claims register, the appointment activity,
  the resume notice and the course keys are all on `main` in a later form.

## Deleting the branches

Every branch above except `claude/r4-photos` (in progress) can be deleted:

```bash
git push origin --delete <name>
```
