"use server";

import { revalidatePath } from "next/cache";
import type { ReplyState } from "./states";

const DAY = 86_400_000;

/**
 * The replies box on `/manage/growth` (`domain/growth/replies.ts`).
 * `do=read` finds who wrote and what they say and proposes the next step,
 * writing nothing; `do=confirm` writes the one step the owner chose. Admins
 * only; the prospect must be one of the product's.
 */
export async function replyAction(_prev: ReplyState, form: FormData): Promise<ReplyState> {
  if (form.get("do") === "reset") return { status: "idle" };
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (!who || who.role !== "admin") return { status: "error", why: "denied" };
  const { run } = await import("@/lib/db/run");
  const { heidiGrowthToday } = await import("@/lib/domain/operator/growth");
  const now = new Date();
  const from = who.name || "Heidi";
  const locale = String(form.get("locale") ?? "de").slice(0, 5);
  try {
    const { views } = await heidiGrowthToday(run, now, from);
    if (views.length === 0) return { status: "error", why: "nobody" };

    if (form.get("do") === "confirm") {
      const { REPLY_MARKS, OUTCOMES } = await import("@/lib/domain/growth/replies");
      const view = views.find((v) => v.prospect.id === String(form.get("id") ?? ""));
      const mark = REPLY_MARKS.find((m) => m === form.get("mark"));
      if (!view || !mark) return { status: "error", why: "failed" };
      if (mark !== "keep") {
        const outcome = OUTCOMES.find((o) => o === form.get("outcome"));
        const quote = String(form.get("quote") ?? "").trim().slice(0, 300);
        const data: Record<string, string> = { via: "reply", ...(outcome ? { outcome } : {}), ...(quote ? { quote } : {}) };
        if (mark === "snoozed") {
          const day = String(form.get("until") ?? "");
          const valid = /^\d{4}-\d{2}-\d{2}$/.test(day) && day > now.toISOString().slice(0, 10) && Date.parse(day) < now.getTime() + 730 * DAY;
          data.until = valid ? `${day}T00:00:00.000Z` : new Date(now.getTime() + 30 * DAY).toISOString();
        }
        if (mark === "closed") data.reason = outcome ?? "reply";
        const { record } = await import("@/lib/domain/growth/store");
        await record(run, { subject: `prospect:${view.prospect.id}`, kind: mark, at: now.toISOString(), data }, who.actorId);
        revalidatePath(`/${locale}/manage/growth`);
      }
      return { status: "saved", organisation: view.prospect.organisation, mark };
    }

    const text = String(form.get("text") ?? "").slice(0, 20_000);
    if (!text.trim()) return { status: "error", why: "empty" };
    const { matchReply, OUTCOMES, proposal, replyAddress, replySubject } = await import("@/lib/domain/growth/replies");
    const { CONTACT_EMAIL, SITE_URL } = await import("@/lib/config/site");
    const { replyDraft } = await import("@/lib/config/growth");
    const { fillForm } = await import("@/lib/domain/owner/forms");
    const own = [CONTACT_EMAIL.slice(CONTACT_EMAIL.indexOf("@") + 1), new URL(SITE_URL).hostname.replace(/^www\./, "")];
    const ids = matchReply(text, views, own);
    const open = views.filter((v) => v.state.stage !== "closed");
    const rest = open
      .filter((v) => !ids.includes(v.prospect.id))
      .sort((a, b) => Number(b.state.stage !== "new") - Number(a.state.stage !== "new") || a.prospect.organisation.localeCompare(b.prospect.organisation));
    const ordered = [...ids.map((id) => views.find((v) => v.prospect.id === id)!), ...rest].slice(0, 400);
    const chosen = ordered[0];
    if (!chosen) return { status: "error", why: "nobody" };

    const filled = await fillForm("reply", text).catch(() => null);
    const outcome = OUTCOMES.find((o) => o === filled?.values.outcome) ?? null;
    const person = filled?.values.person || undefined;
    const step = outcome ? proposal(outcome, now, filled?.values.until) : { mark: "keep" as const };
    const lastSubject = [...chosen.events].reverse().find((e) => e.kind === "sent" && typeof e.data?.subject === "string")?.data?.subject;
    const name = chosen.state.name ?? chosen.prospect.contact.name;
    const to = replyAddress(text, own);
    return {
      status: "read",
      candidates: ordered.map((v) => ({ id: v.prospect.id, organisation: v.prospect.organisation })),
      sure: ids.length === 1,
      outcome,
      ...(outcome && filled?.quotes.outcome ? { quote: filled.quotes.outcome } : {}),
      mark: step.mark,
      ...("until" in step && step.until ? { until: step.until } : {}),
      ...(person ? { person } : {}),
      ...(to ? { to } : {}),
      subject: replySubject(text, typeof lastSubject === "string" ? lastSubject : chosen.prospect.organisation),
      draft: outcome ? replyDraft(outcome, { from, ...(name ? { name } : {}), ...(person ? { person } : {}), ...("until" in step && step.until ? { until: step.until } : {}) }) : null,
    };
  } catch {
    return { status: "error", why: "failed" };
  }
}
