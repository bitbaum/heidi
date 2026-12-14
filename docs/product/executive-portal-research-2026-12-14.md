# The executive portal: what its readers hate today, and what we build (2026-12-14)

**What this is.** Research for the owner's portal under `/manage`: metrics,
investor and lender reporting, foundation reports, and the rest of running a
company. It is being built inside Heidi (`lib/kits/metrics`,
`/manage/money/*`) and kept app-neutral so it can become its own product.

**How it was gathered.** Five research passes on 2026-12-14 covered lenders,
venture investors, founders and finance leads, solo founders, and foundations
with their grantees. Every item below comes from a page or PDF that was
actually opened. Quotes are verbatim:
- Hacker News quotes come from its raw API text.
- PDF quotes come from extracted text.
- Other pages were read through a fetch tool whose extraction is usually
  exact. Spot-check those before publishing.

Some sources are vendor marketing or vendor surveys; they are marked
**(vendor)**.

**What it does not cover.**
- Reddit, Wall Street Oasis, Indie Hackers, G2, Capterra and TrustRadius
  refused automated access, so nothing here comes from them.
- Few lenders complain in public. Their side rests mostly on law firms,
  loan reviewers and lenders' own guidance.

---

## 1. Lenders (banks, venture debt, private credit)

**What hurts:**
- **Borrower files are re-keyed by hand.**
  - A former Goldman debt investor, now a vendor: "I spent 30% of my week
    reviewing and correcting the reports that came in. All of that happened
    in Excel and required dozens of rounds of back-and-forth with
    borrowers."
    [HN 26495906](https://news.ycombinator.com/item?id=26495906), 2021.
  - At a large US bank, companies "take spreadsheets and email them to a
    bank, who then hires people to spread those financials in another
    spreadsheet".
    [HN 9259217](https://news.ycombinator.com/item?id=9259217), 2015.
- **Certificates assert compliance without showing the math.** "a
  certificate may confirm compliance without offering much visibility into
  the underlying ratio calculations". Lenders want the calculation and a
  reconciliation to the covenant group.
  [Davis Polk](https://www.davispolk.com/financial-calculations-and-covenants-series/compliance-certificates-what-lenders-actually-learn-and-what-they-don-t).
- **Definitions drift.**
  - "different companies may interpret and calculate ARR differently"
    ([Valuation Research](https://www.valuationresearch.com/insights/unlocking-the-potential-of-arr-a-guide-for-private-lenders/)).
  - "A covenant labelled 'revenue' might test recognized revenue, collected
    cash, or a custom contract definition"
    ([Founderpath](https://founderpath.com/blog/debt-covenants-for-saas-founders)).
  - Lenders increasingly "question or dispute the quarterly and monthly
    financials", including EBITDA add-backs
    ([Proskauer](https://www.proskauer.com/alert/private-credit-deep-dives-dodgy-accounting-europe), 2025).
- **Late or incomplete packs are an early warning that gets dismissed as
  admin.** Forvis Mazars loan review lists "delayed financial statements,
  incomplete reporting packages, borrower avoidance of lender
  communication" and reports a "six-month delay in collecting financial
  statements"
  ([2026-09](https://www.forvismazars.us/forsights/2026/09/financial-institutions-response-to-emerging-credit-risk)).
  Late reports are a technical default
  ([Orrick](https://www.orrick.com/en/Insights/2018/06/Venture-Debt-Default-Provisions-What-Every-Company-Should-Know-Before-They-Sign-on-the-Dotted-Line)).
- **Surprises.**
  - "Lenders really don't like surprises"
    ([TechCrunch, Volition](https://techcrunch.com/2020/01/30/the-donts-of-debt-for-fast-growing-startups/)).
  - Venture lenders "complained that companies were not forthcoming"
    ([YC](https://www.ycombinator.com/blog/venture-debt-101-basics-and-approach)).
- **Wrong start-up books.** "Your startup's financials are incorrect":
  spreadsheets, deferred revenue, no monthly close
  ([Lighter Capital](https://www.lightercapital.com/blog/the-5-top-issues-we-see-with-startup-financials)).
- **Security of shared data.** Field examiners ask "Where does the data go?
  Who has access to it?"
  ([SFNet](https://www.sfnet.com/docs/default-source/tsl-tslexpress/tsl1125_jung_tanber.pdf), 2025).
- **Counter-voice.** One former debt investor saw "only 2-3 misreported
  compliance certificates"
  ([HN 26499731](https://news.ycombinator.com/item?id=26499731)). The pain
  is worst in asset-backed lending and private credit.

**What a venture lender asks for each month:**
- **The core pack.** P&L, balance sheet and cash flow, plus a compliance
  certificate, within 30 days of month end
  ([Runway Growth CEO](https://techcrunch.com/2023/07/14/not-all-money-is-created-equal-what-raising-venture-debt-looks-like/);
  [SVB form, 2005](https://www.sec.gov/Archives/edgar/data/0001410197/000095013707013938/c15503exv10w16.htm)).
- **When a line is drawn.** A borrowing base and receivables ageing.
- **KPIs and cash.** ARR, customer count, runway
  ([Arc](https://www.joinarc.com/learning-center/manage-lender-relationship-after-closing)).
  Cash, burn and runway against budget every 30–90 days
  ([Runway Growth](https://runwaygrowth.com/?p=2658)).
- **Each year.** Audited accounts, budget and projections.
- **Performance covenant.** About 85% of plan, as a conversation starter.

## 2. Venture investors

- **A shared name is not a shared calculation.**
  - "just because it says 'recurring revenue' or 'gross renewal rate'
    doesn't mean it's measured the same way everyone else measures it". The
    author asks for a KPI-definitions slide
    ([David Cummings](https://davidcummings.org/2025/07/05/kpi-definitions-in-board-decks/), 2025).
  - ARR terms cause "a lot of confusion and, maybe, obfuscation"
    ([M13 in Fortune](https://fortune.com/2025/09/28/how-is-arr-calculated-startups-venture)).
  - Contracted ARR and annual run rate "sound nearly identical. They are
    not."
    ([N47](https://www.n47.com/insights/revenue-models-metrics-and-the-investor-conversation-in-the-consumption-era)).
- **Numbers that do not tie.** "your deck says $2M in ARR, but your model
  shows $1.5M". Other faults: only three months of history, quarterly but
  not monthly revenue, cherry-picked cohorts
  ([a16z data rooms](https://a16z.com/the-insiders-guide-to-data-rooms-what-to-know-before-you-raise/)).
- **Blended figures hide problems.** "Aggregated NRR hides segment-specific
  failures." Show NRR beside GRR, and state the method
  ([CRV](https://www.crv.com/content/net-revenue-retention)).
- **Timing.**
  - "If you haven't gotten your investor updates out by the 10th of the
    month, VCs assume it's not good." Slides that arrive the morning of the
    meeting are a "confidence destroyer"
    ([SaaStr](https://www.saastr.com/10-hacks-to-have-happier-investors)).
  - "If a founder commits to monthly updates, I'm happy if I get 4 a year"
    ([Tremendous](https://tremendous.blog/2024/10/09/how-often-do-founders-actually-send-updates)).
- **Omissions.** "The biggest red flag is anything hidden, missing, or
  omitted."
  ([Bain Capital Ventures](https://baincapitalventures.com/insight/guide-to-creating-an-effective-board-meeting-deck/)).
- **Different readers, different views.** "do you run 2 update emails, the
  insider one and outsider one?"
  ([HN 28516089](https://news.ycombinator.com/item?id=28516089)).
- **Above the funds, LPs want structured data, not PDFs.**
  - "92 per cent" of surveyed fund-of-funds people say data quality hurt
    decisions
    ([Accelex/Carta survey](https://alternativecreditinvestor.com/2025/09/25/private-markets-struggling-with-inconsistent-data-quality-from-gps/), vendor).
  - ILPA is building a portfolio-company template
    ([ILPA](https://ilpa.org/industry-guidance/templates-standards-model-documents/ilpa-templates-hub/ilpa-portfolio-company-template/)).

**What each stage asks for:**
- **Angels.** Two pages at most, one to three asks, a consistent template
  ([ACA](https://angelcapitalassociation.org/blog/the-why-and-how-of-updating-your-angel-investors/)).
- **Seed.** Cash, net burn, headcount and revenue (not only ARR), monthly
  ([Jarvis on Aumni data](https://www.alexanderjarvis.com/kpis-across-stages-what-kpis-do-venture-firms-care-about-across-stages/);
  [NFX](https://www.nfx.com/post/investor-updates-tough-times)). If the
  metrics change, "make sure you call them out".
- **Series A.** The top few metrics within 48 hours of month end, plus exact
  runway. Cohort retention and a monthly bridge from GRR to NRR
  ([CRV](https://www.crv.com/content/series-a-unit-economics)).
- **Series B and C.**
  - Actuals, change on last year and against target, the P&L down to burn,
    "Days to zero cash", "Days to close books"
    ([BCV](https://baincapitalventures.com/insight/guide-to-creating-an-effective-board-meeting-deck/);
    [Cummings](https://davidcummings.org/2025/07/05/kpi-definitions-in-board-decks/)).
  - Records of forecasts against what happened
    ([TechCrunch](https://techcrunch.com/2022/09/16/due-diligence-roadmap-for-series-b-investors)).

## 3. Founders and finance leads

The themes, ranked by how many sourced items support each:
1. **The spreadsheet is still the real system (11 items).**
   - "the cap table report is sloppy and has to be cleaned up in a
     spreadsheet"
     ([Trustpilot](https://www.trustpilot.com/review/carta.com?page=2)).
   - Churn fixed by hand because a changed payment method reads as a
     cancellation ("fake churn")
     ([HN 25666564](https://news.ycombinator.com/item?id=25666564)).
   - Billing and expenses copied into Excel by hand
     ([HN 39758086](https://news.ycombinator.com/item?id=39758086)).
2. **Price (10 items).** Carta at $8,000 a year, against an alternative "for
   10% of the price"
   ([HN 38898992](https://news.ycombinator.com/item?id=38898992)).
3. **Lock-in (8 items).**
   - Cancelling Carta needed a meeting booked after the renewal date
     ([TechCrunch](https://techcrunch.com/2024/12/12/carta-is-making-it-too-difficult-to-cancel-subscriptions-some-founders-say/)).
   - Planning tools shut down or pivoted
     ([HN 42022721](https://news.ycombinator.com/item?id=42022721)).
   - Pulley announced its shutdown in 2026
     ([HN 49715984](https://news.ycombinator.com/item?id=49715984)).
4. **Numbers not trusted (7 items).** "I don't have confidence in these
   numbers"
   ([Pilot](https://pilot.com/blog/your-first-board-meeting-is-coming-up-heres-what-your-investors-actually-want-to-see),
   vendor). The ARR definition is disputed
   ([HN 50784182](https://news.ycombinator.com/item?id=50784182)).
5. **Data scattered** across Stripe, PayPal, bank, accounting and expense
   tools (6 items).
6. **Time (6 items).** Investor updates take "1-2 hours"
   ([Neumann](https://chrisneumann.squarespace.com/archives/i-hate-investor-updates)).
   Board prep takes "two or three weeks", and decks run "more than 80 pages"
   ([TechCrunch](https://techcrunch.com/2023/05/24/early-stage-board-decks-are-dead-how-to-run-a-meeting-in-60-minutes)).
7. **Each audience wants its own package (5 items).**
8. **Distrust of vendors holding equity data (5 items).** Carta used
   cap-table data to approach Linear's angels
   ([HN 38898140](https://news.ycombinator.com/item?id=38898140)).
9. **Tools imposed by investors or lawyers, not chosen (3 items).**
10. **The metric needed is missing (3 items).**

## 4. Solo founders running everything

- **Bookkeeping is the largest recurring drain.**
  - It "completely eats up my weekends"
    ([Product Hunt](https://www.producthunt.com/p/recite-3/what-does-your-bookkeeping-stack-look-like-i-hate-doing-this-manually)).
  - Arvid Kahl: P&Ls and churn get deprioritised for their "boring
    regularity"
    ([podcast](https://share.transistor.fm/s/d0045ee4/transcription)).
  - Surveys (both vendor): 60% spend 10+ hours a week on admin
    ([FreshBooks](https://www.freshbooks.com/press/data-research/solopreneur));
    27% of the week is "wasted" on admin
    ([Xero, 2026-12-10](https://www.xero.com/media-releases/spreadsheet-tax/)).
- **Deadlines nobody tells you about.** "there's no clear system that tells
  you: What forms you owe, When you owe them, What happens if you miss them"
  ([HN 45042589](https://news.ycombinator.com/item?id=45042589)).
- **Things slip through the cracks.** "Something is always slipping"
  ([HN 40079257](https://news.ycombinator.com/item?id=40079257)). The
  pattern that works: a first line answers what it can, and the founder
  takes the rest
  ([patio11](https://news.ycombinator.com/item?id=10648579)).
- **AI is trusted for sorting and drafting, not for judgment or filings.**
  - "With a CPA or attorney, you at least have recourse"
    ([HN 46293977](https://news.ycombinator.com/item?id=46293977)).
  - Agents need "'boring' deterministic backbones"
    ([HN 49636281](https://news.ycombinator.com/item?id=49636281)).
  - Spend caps: "$127 Gemini bill in 7 days"
    ([HN 47296664](https://news.ycombinator.com/item?id=47296664)).
  - No single provider: "never let a single model or a single provider
    become a single point of failure"
    ([weli.dev](https://weli.dev/blog/anthropic-suspended-us-in-the-most-critical-time-of-the-year/)).

## 5. Foundations and grantees (Switzerland first)

- **Time.** A survey of 7 Swiss foundations by CEPS (Basel):
  - Applying takes 63 h on average for funded applicants and 32 h for
    rejected ones. Reporting takes 31 h.
  - Net cost per successful application is CHF 6,290 for the applicant and
    CHF 1,531 for the foundation.
  - Only "knapp einem Viertel der Antragsteller" (barely a quarter of
    applicants) find the formal requirements very clear.
  - [Grantee Review 2019](https://ceps.unibas.ch/fileadmin/user_upload/ceps/5_Praxistransfer/Grantee_Review_Report/GR_Gesamtreport_2019_final_re.pdf)
- **Rejections that teach nothing.** "nicht klar geworden, was man anders
  machen sollte" (it did not become clear what to do differently)
  ([GRS 2019](https://grstiftung.mironet.ch/dam/jcr:0d256696-46d1-4d03-9ed1-6301ef9687ba/GranteeReview_2019_GRS.pdf)).
  - Rejections feel like "Willkür" (arbitrariness)
    ([ZiviZ 2026](https://ziviz.de/sites/ziv/files/2026-03/kleine_summen_grosse_hilfe.pdf)).
  - Swiss SMEs write off the whole application cost when rejected and want a
    short sketch first
    ([Innosuisse study 2026](https://www.innosuisse.admin.ch/dam/it/sd-web/CjuMHkd9qcgm/Schlussbericht_Befragung_KMU_Innosuisse.pdf)).
- **Reporting burden.** 41% of 546 German non-profits name "umfangreiche
  Berichtspflichten" (extensive reporting duties) as their biggest challenge
  ([CEPS 2/2026](https://ceps.unibas.ch/fileadmin/user_upload/ceps/1_Home/Philanthropie_Aktuell/PA_26_02_de.pdf)).
  - Every funder wants "their own custom templates and timelines"
    ([Candid](https://candid.org/blogs/increasing-efficiency-in-grant-reporting-nonprofit-sector/)).
  - Some charities stopped applying for small grants because of the
    reporting
    ([Carleton 2025](https://carleton.ca/cicp-pcpob/2025/the-burden-of-reporting/)).
- **The funder's side.**
  - Applications that do not fit at all (Binding Stiftung, in CEPS 2/2026).
  - 41% of foundations in a non-representative poll saw over 25% more
    applications in 2026 (CEPS 2/2026).
  - Unpublished criteria cause unfit applications; publishing them plus a
    self-check before applying reduces them (Hürlimann-Wyss; Knüpffer; both
    vendor case studies).
  - Unread reports: "That pile just sits there making me feel guilty"
    ([CEP](https://cep.org/blog/alternatives-to-the-fiery-furnace-thoughtful-reporting-requirements/)).
- **What funders ask for.**
  - Ernst Göhner wants at most 3 A4 pages within 6 months: goals reached,
    difficulties, sustainability and continuation. Also final accounts
    against the budget with variances explained, and a list of all funders
    ([Merkblatt](https://www.ernst-goehner-stiftung.ch/fileadmin/user_upload/ernst-goehner-stiftung/Downloads/Merkbl%C3%A4tter/EGS_Merkblatt_Schlussberichte_DE.pdf)).
  - Hewlett wants actuals with a variance column, and early notice of
    underspending.
  - The 2026 Swiss foundation report describes a shift from counting outputs
    to joint learning
    ([Stiftungsreport 2026](https://ceps.unibas.ch/fileadmin/user_upload/ceps/2_Forschung/Publikationen/Stiftungsreport/Schweizer_Stiftungsreport_2026.pdf)).

---

## What we build, ranked

The two lists below tell apart what already exists from what each finding
asks for. Each point names the readers it serves.

**Already built** (`lib/kits/metrics`, `/manage/money/*`):
- One computation for every reader. Each figure carries its formula, its
  basis and the number of cases it rests on.
- "Not connected" instead of zero.
- Six reader lenses.
- Full cohort tables and statements.
- A read-only JSON feed per key: revocable, rate-limited, only a hash
  stored.
- Sourced benchmarks with a stated fit.

**To build, in order:**
1. **Definitions sheet (all readers).** A printable, exportable page of every
   figure shown: the name, the formula in words, the basis, and how it
   departs from common usage. Any change to a definition is dated and listed
   ("call them out", NFX). This answers Cummings, N47, M13, Valuation
   Research and Founderpath.
2. **Lender pack with the working shown (lenders).**
   - Each month: P&L, balance sheet, cash flow, KPIs (ARR, customers,
     runway, burn against budget).
   - A covenant page that shows each test's calculation, the inputs, the
     threshold, the headroom and the test date (Davis Polk). Each lender's
     own definition is stored with the loan ("revenue" means recognised,
     collected or contracted).
   - A due date per loan, a "sent on" log, and a warning before a covenant
     tightens, so bad news reaches the lender early.
3. **Ties-out check (investors, lenders).** Before anything is sent, it is
   checked to tie out: ARR = 12 × MRR; the MRR bridge sums from start to
   end; revenue on the board equals revenue in the P&L. A figure that does
   not tie blocks the send and says why. This is the datakit principle
   applied to reports.
4. **Actuals against plan (Series A and later, lenders, foundations).** A
   simple monthly plan entered once. Every statement and every headline
   figure gets "plan" and "variance" columns; a foundation sees variance
   against the grant budget.
5. **Monthly update in one step (investors).**
   - A draft built from the month's figures with highlights, lowlights, asks
     and runway.
   - Insider and outsider versions.
   - Ready by the 2nd working day; sent only when the owner presses send.
   - Its model cost is stated before drafting. Nothing runs on a timer.
6. **Excel and CSV export of every statement (everyone).** Excel is where
   lenders and accountants work, and an export is the way out. It is never
   a lock-in.
7. **Foundation report (funders, and Hirnli).** The Göhner-style three-page
   structure, filled from live figures:
   - reach and outcomes kept apart;
   - the budget against actuals, with variances explained;
   - the other funders listed.

   Hirnli reuses it for applications, with a pre-check against each
   foundation's published criteria.
8. **Revenue identity across payment methods (founders).** A customer who
   changes card or provider is one customer, so churn is not "fake".
9. **Deadline calendar (solo founders).** Lender reports, VAT, annual
   accounts, renewals: what is due, when, and what happens if it is missed.
   Entered once, shown on the portal's front page.

**Promises the portal makes in writing** (from the distrust findings):
- Data stays in the company's own database.
- Nothing is shared with anyone without a key the owner made and can
  revoke.
- No resale, and no outreach to the company's investors.
- A full export at any time.
- No meeting is needed to leave.

**Rules for AI in the portal** (from the solo-founder findings):
- AI drafts and sorts; a person sends and signs.
- Spend caps, stated per action.
- A second provider behind the first.
- No AI output stands as a filed figure: figures come from the deterministic
  kit.

**Not found in any source we could open:**
- lender complaints on Reddit or Wall Street Oasis (access refused);
- independent founder reviews of Standard Metrics, Visible or Mosaic;
- a Swiss figure for typical foundation grant size.

## Evig

Evig (`bitbaum/evig`) has a 30+ section admin for a shop: products, users,
workshops, reports. This portal is the executive's: money, metrics, readers
outside the company. They are different products. Building blocks may be
shared (roles, an audit log, navigation patterns) after a side-by-side
comparison; that comparison is not done yet.
