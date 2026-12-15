import type { Run } from "../../db/run.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import type { PreparedAction, Provider } from "../admin/actions.ts";
import { replyDraft } from "./drafts.ts";
import type { OperatorWords } from "../../i18n/dictionaries/operator.ts";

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
    const [{ growthProvider }, today] = await Promise.all([import("../growth/today.ts"), import("./growth.ts")]);
    return growthProvider(() => today.heidiGrowthToday(run, new Date(), deps.from), w.act)();
  };

  return [customers, quality, health, people, growth];
}
