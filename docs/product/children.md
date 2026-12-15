# Children on Heidi: what must happen before any child-facing release

Requirement X01 in `docs/product/heidi-product-requirements.md`. Status on
15 December 2026: **no children's experience exists and none is launched.**
What exists is the isolation a child's profile would need, so that the day one
is designed it starts from closed doors rather than open ones.

## What is built

| Part | Where | What it does |
|---|---|---|
| One adult gate | `lib/domain/exchange/age.ts`, `lib/domain/social/adult.ts`, `/api/stammtisch/adult` | A date of birth that is 18 or older today **and** the statement. Asked by the Stammtisch, groups (join and create) and the exchange; checked again on every seat, join and message, not once at the door. A Stammtisch statement from before 2026-12-15 without a date of birth is asked once more. |
| A child-profile flag | `ProfileRecord.child` in `lib/domain/profile/profile.ts` | Only `true` is kept. Nothing in the product sets it yet. |
| Closed surfaces | `lib/domain/social/child.ts`, `app/[locale]/{stammtisch,groups,join,play}/layout.tsx` | On a child's profile the menu has no «together» heading, the home page has no section about it, the group list is empty, and every page under `/stammtisch` (tables, exchange, tutors), `/groups`, `/join` and `/play` (rounds and public challenge boards) shows only that it is closed. |
| Tests | `lib/domain/social/child.test.ts`, `lib/domain/groups/routes.test.ts` | A child's profile reaches none of these surfaces; a person who has not passed the gate can neither join nor open a group. |

The flag is the screen's half and lives in the browser. The lock is the
server's adult gate: a child cannot pass it, whatever the browser holds.

## What must happen before any child-facing release

None of these is done. Each needs a named person and a written result; the
release waits for all of them.

1. **Pedagogy.** A children's course is a different course, not the adult one
   with a flag: age bands, reading level of the interface and of the
   explanations, how much a child is asked to speak, what counts as progress.
   Written by somebody qualified in teaching children a language, reviewed
   against the material actually shown.
2. **Consent.** Who may open a child's profile (a parent or a school, never the
   child alone), how that consent is recorded, how it is withdrawn and what is
   deleted then. Checked against the Swiss Federal Act on Data Protection and,
   for children in the EU, the GDPR's rules on a child's consent, by somebody
   who can sign the result.
3. **Data.** What a child's profile stores and sends: no free-text chat with a
   model without a decision on what the model may be asked and what is logged;
   no voice recordings kept; no analytics beyond what the adult product keeps.
   The privacy page gets its own section before the first child signs in.
4. **Safeguarding review.** An outside review of every surface a child can
   reach, including the model's answers (what it refuses, what it says about
   itself) and every way a stranger could contact a child. The adult social
   surfaces stay closed; the review decides whether any supervised, child-only
   social surface is ever built, and how it is moderated.
5. **Setting the flag.** The setup that sets `child` (and cannot be undone by
   the child) is built only after 1–4, together with a server-side record of
   it, so that a child's profile is closed on every device, not only in one
   browser.
6. **Pilot.** A small pilot with a school or a parents' group that agreed to it
   in writing, with the reviewers' conditions, before anything is public.

## What does not change

Adults keep every surface they have. The adult gate is the same rule for the
Stammtisch, groups and the exchange: one gate, not three.
