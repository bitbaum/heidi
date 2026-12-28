import type { Run } from "../../db/run.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import type { PreparedAction, Provider } from "../admin/actions.ts";
import { replyDraft } from "./drafts.ts";
import type { OperatorWords } from "../../i18n/dictionaries/operator.ts";

/** How long a pilot that has just been started is news on the Overview. */
const NEWS_DAYS = 3;

/**
 * What Heidi itself sees to do, area by area (`admin/actions.ts` for the
 * contract). Each provider reads what is already stored and costs a query or
 * two: nothing here calls a model, and nothing runs unless somebody opens the
 * back office.
 */
export function heidiProviders(deps: {
  run: Run;
  words: OperatorWords;
  /** Who replies are signed by. */
  from: string;
  /** The first invitation of the pack, filled with its link; none when the pack has none. */
  invitation: string | null;
  mailWorks: boolean;
  /** Money is an admin screen: its actions are shown to admins only. */
  admin?: boolean;
  locale?: string;
}): Provider[] {
  const { run, words: w } = deps;

  const customers: Provider = async () => {
    const { recentOrgRequests } = await import("../orgs/request.ts");
    return (await recentOrgRequests(run))
      .filter((r) => !r.handledAt)
      .map((r): PreparedAction => ({
        id: `request:${r.id}`,
        area: "customers",
        urgency: "now",
        title: w.act.request(r.organisation),
        detail: w.act.requestDetail,
        draft: replyDraft(r, deps.from),
        act: { label: w.act.requestDo, href: `inbox#r-${r.id}` },
        since: r.createdAt,
      }));
  };

  /** Somebody who runs a pilot wrote, or their pilot has stopped moving and the mails have done what they can. */
  const pilots: Provider = async () => {
    if (!deps.admin) return [];
    const { orgs } = await import("../orgs/store.ts");
    const { pilotsOverview } = await import("../orgs/pilots.ts");
    return (await pilotsOverview(orgs, run)).flatMap((p): PreparedAction[] => {
      const act = { label: w.act.pilotDo, href: `orgs/${p.org.id}` };
      if (p.waiting) {
        const { note, since } = p.waiting;
        return [{ id: `pilot-said:${note.id}`, area: "customers", urgency: "now", title: w.act.pilotSaid[note.kind === "go-on" ? "go-on" : "question"](p.org.name), detail: note.body, act, since }];
      }
      // Somebody who was written to is not «stuck» again the next day.
      const written = p.notes.some((n) => n.kind === "reply" || n.kind === "done");
      const begun = p.org.fromRequest && !p.org.stopped && p.org.claimedAt && Date.now() - Date.parse(p.org.claimedAt) < NEWS_DAYS * 86_400_000;
      if (begun) return [{ id: `pilot-started:${p.org.id}`, area: "customers", urgency: "soon", title: w.act.pilotStarted(p.org.name), detail: w.act.pilotStartedDetail, act: { ...act, label: w.act.pilotLook }, since: p.org.claimedAt! }];
      return p.stuck && !written ? [{ id: `pilot-stuck:${p.org.id}`, area: "customers", urgency: "soon", title: w.act.pilotStuck[p.stuck](p.org.name), detail: w.act.pilotStuckDetail, act, since: p.org.claimedAt ?? p.org.createdAt }] : [];
    });
  };

  const quality: Provider = async () => {
    const { allReviews } = await import("../review/lines.ts");
    const { lastUnderstandAt } = await import("../bench/understand.ts");
    const [reviews, tested] = await Promise.all([allReviews(run, ACTIVE_COURSE.id), lastUnderstandAt(run)]);
    const disputed = reviews.lines.filter((l) => l.standing === "disputed" || l.standing === "rejected").length;
    return [
      ...(disputed > 0 ? [{ id: "quality:disputed", area: "quality" as const, urgency: "now" as const, title: w.act.disputed(disputed), act: { label: w.act.disputedDo, href: "quality" } }] : []),
      ...(reviews.readers === 0
        ? [
            {
              id: "quality:no-readers",
              area: "growth" as const,
              urgency: "soon" as const,
              title: w.act.noReaders,
              detail: w.act.noReadersDetail,
              ...(deps.invitation ? { draft: { kind: "post" as const, body: deps.invitation } } : {}),
              act: { label: w.act.noReadersDo, href: "quality" },
            },
          ]
        : []),
      ...(tested === null ? [{ id: "quality:no-test", area: "quality" as const, urgency: "soon" as const, title: w.act.noTest, detail: w.act.noTestDetail, act: { label: w.act.noTestDo, href: "quality" } }] : []),
    ];
  };

  const health: Provider = async () => {
    const { schemaProblems } = await import("../../db/usable.ts");
    // If the check itself cannot run, say nothing about the database here
    // (Health reports it) but still say what is known about mail.
    const problems = await schemaProblems().catch(() => []);
    return [
      ...(problems.length > 0 ? [{ id: "health:database", area: "health" as const, urgency: "now" as const, title: w.act.database, act: { label: w.act.healthDo, href: "health" } }] : []),
      ...(!deps.mailWorks ? [{ id: "health:mail", area: "health" as const, urgency: "now" as const, title: w.act.mail, detail: w.act.mailDetail, act: { label: w.act.healthDo, href: "health" } }] : []),
    ];
  };

  const people: Provider = async () => {
    const { managersOn } = await import("../admin/people.ts");
    const { managers, pendingInvites } = managersOn(run);
    const [all, pending] = await Promise.all([managers(), pendingInvites(new Date())]);
    return all.length <= 1 && pending.length === 0
      ? [{ id: "people:alone", area: "people" as const, urgency: "soon" as const, title: w.act.alone, detail: w.act.aloneDetail, act: { label: w.act.aloneDo, href: "people" } }]
      : [];
  };

  // Who to write to and what to post today (`growth/today.ts`); the screen
  // is `/manage/growth`. Templates only: opening the Overview costs a query.
  const growth: Provider = async () => {
    const [{ growthProvider }, today] = await Promise.all([import("@bitbaum/adminkit/growth"), import("./growth.ts")]);
    return growthProvider(() => today.heidiGrowthToday(run, new Date(), deps.from), w.act)();
  };

  // The money watch (`@bitbaum/adminkit/metrics, watch.ts`): covenants, ties, stale
  // cash, runway. Deterministic, read when the Overview opens; the note to a
  // lender is written from the covenant test's own numbers.
  const money: Provider = async () => {
    if (!deps.admin) return [];
    const [{ heidiFacts }, { readout, covenantTestsFor }, { ties }, { averageNetBurn, monthEnd }, { watch, urgent, lenderNote }, { LOCALE_TAGS, isLocale, DEFAULT_LOCALE }] = await Promise.all([
      import("../owner/metrics-source.ts"),
      import("@bitbaum/adminkit/metrics"),
      import("@bitbaum/adminkit/metrics"),
      import("@bitbaum/adminkit/metrics"),
      import("@bitbaum/adminkit/metrics"),
      import("../../i18n/locales.ts"),
    ]);
    const now = new Date();
    const facts = await heidiFacts(run, now);
    const read = readout(facts, now, 12);
    const complete = read.report.months.filter((m) => monthEnd(m) <= now);
    const findings = watch({
      tests: covenantTestsFor(facts, read.report, now),
      tieList: ties(read),
      cash: facts.cash,
      burn: averageNetBurn(read.report.pnl, complete).value,
      runway: read.report.metrics.runway.value,
      now,
    });
    const tag = LOCALE_TAGS[deps.locale && isLocale(deps.locale) ? deps.locale : DEFAULT_LOCALE];
    const money = (minor: number) => new Intl.NumberFormat(tag, { style: "currency", currency: "CHF" }).format(minor / 100);
    const asOf = now.toISOString().slice(0, 10);
    const what = (k: string) => (k === "minCash" ? w.act.whatCash : k === "minRunwayMonths" ? w.act.whatRunway : w.act.whatMrr);
    return findings.map((f): PreparedAction => {
      const urgency = urgent(f) ? "now" : "soon";
      switch (f.kind) {
        case "covenant-broken":
        case "covenant-soon": {
          const note = lenderNote(f, { company: "Heidi", money, asOf });
          return {
            id: `money:${f.kind}:${f.test.loanId}:${f.test.kind}`,
            area: "money",
            urgency,
            title: f.kind === "covenant-broken" ? w.act.moneyBroken(f.test.lender, what(f.test.kind)) : w.act.moneySoon(f.test.lender, what(f.test.kind), f.months),
            detail: f.kind === "covenant-broken" ? w.act.moneyBrokenDetail : w.act.moneySoonDetail,
            draft: { kind: "mail", subject: note.subject, body: `${note.subject}\n\n${note.body}` },
            act: { label: w.act.moneyDo, href: "money/metrics/pack?lens=lender" },
          };
        }
        case "covenant-untested":
          return { id: `money:untested:${f.test.loanId}:${f.test.kind}`, area: "money", urgency, title: w.act.moneyUntested(f.test.lender), detail: f.test.why, act: { label: w.act.moneyDo, href: "money/metrics/pack?lens=lender" } };
        case "ties-broken":
          return { id: "money:ties", area: "money", urgency, title: w.act.moneyTies(f.broken.length), detail: w.act.moneyTiesDetail, act: { label: w.act.moneyDo, href: "money/metrics/pack" } };
        case "cash-missing":
          return { id: "money:cash", area: "money", urgency, title: w.act.moneyCashMissing, detail: w.act.moneyCashDetail, act: { label: w.act.moneyCashDo, href: "money/bank" } };
        case "cash-stale":
          return { id: "money:cash", area: "money", urgency, title: w.act.moneyCashStale(f.days), detail: w.act.moneyCashDetail, act: { label: w.act.moneyCashDo, href: "money/bank" } };
        case "runway-short":
          return {
            id: "money:runway",
            area: "money",
            urgency,
            title: f.line === "no-return" ? w.act.moneyNoReturn(f.months) : w.act.moneyRaise(f.months),
            detail: f.line === "no-return" ? w.act.moneyNoReturnDetail : w.act.moneyRaiseDetail,
            act: { label: w.act.moneyDo, href: "money/metrics" },
          };
      }
    });
  };

  // Can anything cost the owner money today (`admin/spend-safety.ts`)? Reads
  // the running settings and the margin window; calls nothing.
  const spending: Provider = async () => {
    if (!deps.admin) return [];
    const [{ spendSafety, fundedBudget, spendAlarm }, { spendActions }, { payEnv }, { marginReport }, { capFromPaid }, { moneyPolicy }, { francs }, { LOCALE_TAGS, isLocale, DEFAULT_LOCALE }] = await Promise.all([
      import("../admin/spend-safety.ts"),
      import("@bitbaum/adminkit/spend"),
      import("../../pay/settings.ts"),
      import("../owner/margin.ts"),
      import("../spend/cap.ts"),
      import("../spend/policy.ts"),
      import("../admin/ai-costs.ts"),
      import("../../i18n/locales.ts"),
    ]);
    const env = await payEnv().catch(() => process.env);
    const policy = await moneyPolicy();
    const margin = await marginReport(run).catch(() => null);
    const alarm = spendAlarm(spendSafety(env), margin ? fundedBudget(margin.all, (tier, paid) => capFromPaid(tier, paid, policy)) : null);
    const tag = LOCALE_TAGS[deps.locale && isLocale(deps.locale) ? deps.locale : DEFAULT_LOCALE];
    return spendActions(
      alarm,
      { open: w.act.spendOpen, openDetail: w.act.spendOpenDetail, over: w.act.spendOver, overDetail: w.act.spendOverDetail, act: w.act.spendDo },
      { money: (micro) => francs(micro, tag) },
    );
  };

  // Has the funnel broken, or the first model started failing
  // (`owner/product-alarms.ts`)? Last 7 days against the 7 before; two reads
  // of the product's own counts, no model call.
  const product: Provider = async () => {
    if (!deps.admin) return [];
    const [{ funnelReport, fallbackReport }, alarms, { productWords }, { LOCALE_TAGS, isLocale, DEFAULT_LOCALE }] = await Promise.all([
      import("../owner/product-metrics.ts"),
      import("../owner/product-alarms.ts"),
      import("../../i18n/dictionaries/portal-product.ts"),
      import("../../i18n/locales.ts"),
    ]);
    const locale = deps.locale && isLocale(deps.locale) ? deps.locale : DEFAULT_LOCALE;
    const now = new Date();
    const days = alarms.ALARM_DAYS;
    const [funnel, fallback, fallbackBefore] = await Promise.all([
      funnelReport(run, now, null, days).catch(() => null),
      fallbackReport(run, now, days).catch(() => null),
      fallbackReport(run, new Date(now.getTime() - days * 86_400_000), days).catch(() => null),
    ]);
    const out: PreparedAction[] = [];
    const drop = funnel ? alarms.funnelDrop(funnel.rows) : null;
    if (drop) {
      const steps = productWords(locale).funnel.steps;
      out.push({ id: `growth:funnel-drop:${drop.step}`, area: "growth", urgency: "soon", title: w.act.funnelDrop(steps[drop.step], steps[drop.from], drop.per100, drop.before), detail: w.act.funnelDropDetail, act: { label: w.act.funnelDo, href: "money/funnel" } });
    }
    const rise = fallback && fallbackBefore ? alarms.fallbackRise(fallback.all, fallbackBefore.all) : null;
    if (rise) {
      const pct = new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "percent", maximumFractionDigits: 0 });
      out.push({ id: "quality:fallback-rise", area: "quality", urgency: rise.urgent ? "now" : "soon", title: w.act.fallbackUp(pct.format(rise.rate), rise.before === null ? null : pct.format(rise.before)), detail: w.act.fallbackUpDetail, act: { label: w.act.fallbackDo, href: "money/ai" } });
    }
    return out;
  };

  return [customers, pilots, quality, health, people, growth, money, spending, product];
}
