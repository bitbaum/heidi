# Executive portal: who it is for (2026-12-16)

The people below are **made up**. Each is a composite built from the sourced
findings in `executive-portal-research-2026-12-14.md`; the section that
supports each one is named. Names, ages and companies are invented. Pains
and quotes are not: they come from that research doc, which links every
source.

Anything about **paying** is a hypothesis until real people of each kind have
been asked. The only price found in a source is Carta at $8,000 a year, set
against an alternative "for 10% of the price" (research §3).

## Two kinds of people

**Payers** run a company and send reports.
- Mira: a solo founder.
- Daniel: a founder with venture debt.
- Sara: a finance lead.
- Anna: a grantee.

**Readers** receive reports.
- Thomas: a lender.
- Nadia: an investor.
- Beat: a foundation.

Readers rarely pay. But a reader who asks borrowers or portfolio companies to
use the portal brings payers. Recommendation: the reader's side stays free.

## What exists today (2026-12-16, main)

**What it does.**
- The metrics kit defines 74 figures (27 core), each with its formula,
  basis and case count.
- A board per reader, with sourced benchmarks.
- A printable pack per reader: ties-out check, covenant workings, P&L, MRR
  movements, plan against actual, definitions.
- A read-only JSON feed.
- Already merged (build items 2 and 4–9): loan report due dates with a
  "sent on" log, a deadline calendar, plan against actual, the one-step
  monthly update (insider and outsider), Excel and CSV export, one customer
  counted once across payment methods, and the foundation report in the
  Göhner form.
- New on this branch: cash read from the bank's camt.053 statement file
  (`/manage/money/bank`).

**Its limits.**
- It reads **only Heidi's own data**, for **one company**.
- There is no balance sheet and no cash-flow statement.
- Payments and costs can't be connected from outside yet. Cash can, from a
  bank file.

---

## Persona 0: the owner (you)

**Who.** Runs several products alone (Heidi, Hirnli, Evig and more), with AI
doing the legwork.

**Wants.** One place where money, metrics, sales, marketing and reporting are
done without hiring.

**Benefits today: yes, for Heidi only.**
- Heidi's board, costs form, "explain this month", the packs and the feed
  work on Heidi's real data.
- The other products can't use any of it yet.

**Needs next.**
- The kit lifted out of Heidi so Hirnli and Evig can use it.
- One front page across all the companies.
- A deadline calendar.

## Persona 1: Mira, solo founder (research §4, §3)

**Who.** 34. Sells a small subscription app from Zurich. Customers pay by card
and by a second payment method, through two providers. No employees, no
investors, a bank loan under discussion.

**What hurts.**
- Bookkeeping "completely eats up my weekends".
- Deadlines nobody tells her about: "What forms you owe, When you owe them,
  What happens if you miss them".
- "Something is always slipping".
- When a customer switches payment method, it shows as churn ("fake churn").
- She fears AI bills like the "$127 Gemini bill in 7 days".

**Benefits today: no.** The portal can't read her data. Once connected, the
board would answer "how am I doing" with figures she can trust and
"explain this month" in words.

**Needs before she pays.**
- **Connect in minutes.** Her payment providers, a bank statement import,
  her accounting.
- **Count a customer once** across payment methods (item 8, built).
- **A deadline calendar** on the front page (item 9, built).
- **One inbox for what slips:** a first line that answers what it can, with
  her taking the rest.
- **The cost shown before every AI action,** with a monthly cap.

**Why she would pay.** It gives her weekends back and keeps her from missing
deadlines. She compares it with bookkeeping software, not with Carta.

## Persona 2: Daniel, founder with venture debt (research §1, §2)

**Who.** 41. CEO of a 15-person software company, Series A, with a venture
loan. No CFO: an outside bookkeeper and his own spreadsheet.

**What hurts.**
- The lender wants P&L, balance sheet, cash flow and a compliance
  certificate within 30 days of month end. His pack goes out late, which is a
  technical default.
- He learns about a covenant problem when the lender does.
- Investors want the update by the 10th. His takes 1–2 hours, so it slips,
  and "VCs assume it's not good".
- His deck says one ARR and his model another.

**Benefits today: yes, this is who the portal was built for first,** once
his data is in.
- The lender pack shows each covenant's working, inputs, threshold and
  headroom, instead of a bare certificate.
- The ties-out check catches deck-versus-model mismatches before sending.
- The definitions sheet ends arguments about what "ARR" means.

**Needs before he pays.**
- **Balance sheet and cash-flow statement.** The lender requires them; today
  there are none.
- **Plan against actual** (item 4, built). Lenders test about 85% of plan.
- **A due date per loan, a "sent on" log, and an early warning** before a
  covenant tightens, so the lender hears it from him first.
- **Each lender's own covenant definitions,** stored with the loan.
- **The monthly update in one step** (item 5, built), in insider and outsider
  versions.
- **Excel export** (item 6, built): his lender works in Excel.

**Why he would pay.** Missing a report or breaching a covenant by surprise
can cost him the loan. That is the strongest reason to pay of anyone here.

## Persona 3: Sara, finance lead at Series B–C (research §2, §3)

**Who.** 38. Head of finance at a 60-person company. Has accounting software,
Carta, a board, three investors and a lender.

**What hurts.**
- Board prep takes "two or three weeks".
- "The spreadsheet is still the real system."
- Carta costs $8,000 a year and needed a meeting to cancel. She distrusts
  vendors who hold equity data.
- The board asks for NRR beside GRR, split by segment, and for forecasts
  against what happened.

**Benefits today: partly.**
- Definitions, ties, per-reader packs and the feed match her needs.
- She'd find the figures too thin without her accounting data and segments.

**Needs before she pays.**
- **Import from her accounting software,** with the chart of accounts mapped
  once.
- **Segments:** retention and revenue split by plan, size or region.
- **Forecast history:** each month's forecast kept and set against the
  actuals.
- **Days to close the books** and days to zero cash.
- **Several users with roles,** and an audit log of who sent what to whom.
- **The written promises:** data stays hers, no resale, no outreach to her
  investors, full export, leave without a meeting.

**Why she would pay.** Weeks saved each quarter, and an exit from tools she
resents. She would compare price with Carta.

## Persona 4: Anna, grantee (research §5)

**Who.** 45. Runs a small Swiss non-profit project funded by three
foundations.

**What hurts.**
- Applying takes about 63 hours; reporting about 31 hours.
- Every funder has its own template.
- Rejections teach nothing ("nicht klar geworden, was man anders machen
  sollte").

**Benefits today: little.** The figures are shaped for software companies.

**Needs.**
- **The foundation report** (item 7, built) in the Göhner three-page form:
  - goals reached, difficulties, continuation;
  - budget against actuals with variances explained;
  - the other funders listed.
- **Through Hirnli:** a pre-check of each application against the
  foundation's published criteria.

**Why she would pay: uncertain.** Non-profit budgets are small. A foundation
paying for its grantees (see Beat) may be the better route.

---

## Reader 1: Thomas, venture lender (research §1)

**Who.** 50. Relationship manager at a bank's venture-debt desk, 30
borrowers. (This is the seat you sat in.)

**What hurts.**
- Re-keying borrower files by hand: "30% of my week".
- Certificates without the math.
- Packs that arrive late.
- Definitions that drift.

**Benefits today: yes, per borrower.**
- The covenant working, the definitions and the JSON feed are what he asks
  for.
- But he'd have to open each borrower separately.

**Needs.**
- **One view of all his borrowers:** who sent, who is late, whose headroom
  shrank.
- **A borrowing base and receivables ageing,** for lines that use them.
- **Answers to "Where does the data go? Who has access to it?"**

**Pays? Not at first.** He brings borrowers if his bank asks them to send
through the portal. Later, a bank may pay for the portfolio view.

## Reader 2: Nadia, seed investor (research §2)

**Who.** 39. Partner at a seed fund with 25 companies.

**What hurts.**
- Updates arrive late or not at all ("happy if I get 4 a year").
- Metrics change names silently.
- "anything hidden, missing, or omitted."

**Benefits today: yes.**
- Definitions are stated, changes are dated, and an untrackable figure is
  said to be untrackable.
- The feed gives her structured data instead of PDFs.

**Needs.**
- **One inbox across her portfolio.**
- **Export to the shape her own investors ask for** (ILPA is drafting a
  template).

**Pays? Rarely.** She brings founders.

## Reader 3: Beat, foundation programme officer (research §5)

**Who.** 55. Reviews applications and reports at a Swiss foundation.

**What hurts.**
- Applications that don't fit at all.
- 25% more applications.
- A pile of unread reports.

**Benefits today: no.**

**Needs.**
- **Published criteria with a self-check** for applicants (Hirnli).
- **Reports in one comparable form.**

**Pays? Possibly.** A foundation saving review time could pay for the
self-check and for its grantees' reporting.

---

## What to build so they pay, in order

1. **Let another company in.**
   - Each company gets its own space and sign-up.
   - Connectors:
     - payment providers first;
     - bank statements (camt.053 cash is built; bookings into costs and
       revenue are not);
     - accounting import.

   Without this, nobody but you can use any of it. It's the largest gap.
2. **Full statements:** a balance sheet and a cash-flow statement. Lenders
   require all three.
3. **The rest of the lender loop:**
   - an early warning before a covenant tightens;
   - each lender's own definitions;
   - a share link that opens the lender's view.

   Due dates and the "sent on" log are built.
4. **Mira's last piece:** one inbox for what slips. The deadline calendar and
   counting a customer once are built.
5. **Trust:**
   - the written promises on a page;
   - roles;
   - an audit log;
   - export everything;
   - security answers for lenders.
6. **Sara's set:** segments, forecast history, days to close.
7. **Hirnli's pre-check** against each foundation's criteria. The foundation
   report is built; Hirnli using it is when the kit leaves Heidi.
8. **The readers' side:** Thomas's and Nadia's views across all their
   companies, free.

Built and merged: plan against actual, the monthly update, Excel and CSV
export, the deadline calendar, counting a customer once, the foundation
report.

## How to find out what people will pay

Talk to five of each payer kind before pricing:
- **Daniel first,** through your bank network. Ask what a late pack or a
  covenant surprise cost them last time.
- **Thomas** as the channel. Ask whether his bank would ask borrowers to send
  through the portal.
