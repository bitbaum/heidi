import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import type { Purchase } from "@/lib/domain/owner/purchases";
import { tierOfPlan } from "@/lib/pay/tier";
import { BUTTON, Frame } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** Every payment and whether its plan runs, and the orders nobody has paid (`lib/domain/owner/purchases.ts`). Admins only. */
export default async function PurchasesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const words = operatorWords(locale);
  const w = words.money.purchases;
  const said = wordsLocale(locale);
  const plans = getDictionary(locale).plans;
  const tierName = (planId: string) => (tierOfPlan(planId) === "max" ? plans.max.name : plans.plus.name);
  const money = (p: Purchase) =>
    p.currency === "CHF" ? new Intl.NumberFormat(said, { style: "currency", currency: "CHF" }).format(p.amount / 100) : `${p.amount.toLocaleString(said)} ${p.currency.toLowerCase()}`;

  async function refund(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if ((await caller())?.role !== "admin") return;
    const [{ refundPlan }, { payEnv }] = await Promise.all([import("@/lib/pay/orangecat-refund"), import("@/lib/pay/settings")]);
    await refundPlan(String(form.get("payment")), await payEnv());
    revalidatePath(`/${locale}/manage/money/purchases`);
  }

  return (
    <Frame locale={locale} sub current="money" lead={words.money.lead}>
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { purchases } = await import("@/lib/domain/owner/purchases");
        const list = await purchases(run).catch(() => null);
        const line = (p: Purchase, paid: boolean) => (
          <li key={p.id} className="py-3" data-purchase={paid ? "paid" : "waiting"}>
            <p className="m-0 flex min-w-0 items-baseline justify-between gap-4 text-fg-primary">
              <span className="min-w-0 font-medium">
                {p.planId ? `${tierName(p.planId)}, ${p.planId.endsWith("year") ? w.year : w.days}` : w.unknownPlan}
                {p.gift ? ` · ${w.gift}` : ""}
              </span>
              <span className="shrink-0 tabular-nums">{money(p)}</span>
            </p>
            {paid && !p.gift && (
              <p className="mb-0 mt-1 text-sm text-fg-primary">{p.holds ? w.runs(tierName(p.holds.planId), formatDate(p.holds.until, said)) : w.ended}</p>
            )}
            <p className="mb-0 mt-1 text-sm text-fg-secondary">
              {(paid ? w.paidOn : w.orderedOn)(formatDate(p.at, said))} · {p.actorId === who.actorId ? w.you : p.actorId ? `${words.money.person} ${p.actorId.slice(0, 8)}` : w.unknownPerson}
            </p>
            {p.refundedAt && <p className="mb-0 mt-1 text-sm text-fg-primary">{w.refundedOn(formatDate(p.refundedAt, said))}</p>}
            <p className="wrap-anywhere mb-0 mt-1 font-mono text-caption text-fg-muted">{p.id}</p>
            {paid && p.refundable && (
              <details className="mt-1" data-refund>
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4">{w.refund}</summary>
                <p className="mb-3 mt-1 text-sm leading-relaxed text-fg-secondary">{w.refundLead(money(p))}</p>
                <form action={refund}>
                  <input type="hidden" name="payment" value={p.id} />
                  <button type="submit" className={BUTTON}>{w.refundDo}</button>
                </form>
              </details>
            )}
          </li>
        );
        const LIST = "m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0";
        return (
          <div className="max-w-measure" data-purchases={list ? "read" : "unreadable"}>
            <p className="m-0 max-md:hidden">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {words.pay.back}
              </Link>
            </p>
            <h2 className="mb-2 mt-6 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
            <p className="m-0 leading-relaxed text-fg-secondary">{w.lead}</p>
            {!list ? (
              <p role="status" className="mt-6 text-fg-secondary">{words.money.unreadable}</p>
            ) : (
              <>
                <section className="mt-8">
                  <h3 className="m-0 font-heading text-xl font-semibold text-fg-primary">{w.paid}</h3>
                  {list.paid.length ? <ul className={LIST}>{list.paid.map((p) => line(p, true))}</ul> : <p className="mb-0 mt-2 text-fg-secondary">{w.nonePaid}</p>}
                </section>
                <section className="mt-10">
                  <h3 className="m-0 font-heading text-xl font-semibold text-fg-primary">{w.waiting}</h3>
                  <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.waitingLead}</p>
                  {list.waiting.length ? <ul className={LIST}>{list.waiting.map((p) => line(p, false))}</ul> : <p className="mb-0 mt-2 text-fg-secondary">{w.noneWaiting}</p>}
                </section>
              </>
            )}
          </div>
        );
      }}
    </Frame>
  );
}
