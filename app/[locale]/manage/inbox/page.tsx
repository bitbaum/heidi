import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { revalidatePath } from "next/cache";
import { formatDate } from "@/lib/i18n/dates";
import { BUTTON, Frame } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** What people sent, open ones first; each can be answered or closed here. */
export default async function Inbox({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  async function setDone(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if (!(await caller())) return;
    const { run } = await import("@/lib/db/run");
    const { setHandled } = await import("@/lib/domain/orgs/request");
    await setHandled(run, String(form.get("id")), form.get("done") === "1", new Date());
    revalidatePath(`/${locale}/manage/inbox`);
  }

  return (
    <Frame locale={locale} current="inbox" lead="Pilot requests from the pages for organisations. Answer by mail, then mark it done.">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { recentOrgRequests } = await import("@/lib/domain/orgs/request");
        const { SECTORS } = await import("@/lib/config/sectors");
        const requests = await recentOrgRequests(run).catch(() => []);
        if (requests.length === 0) return <p className="text-fg-secondary" data-inbox="none">Nothing has come in yet. Requests arrive from the «Pilot anfragen» form on each page for organisations.</p>;
        return (
          <ul className="m-0 flex max-w-measure list-none flex-col gap-4 p-0" data-inbox>
            {requests.map((r) => {
              const sector = SECTORS.find((s) => s.id === r.sector)?.name.en ?? r.sector;
              const subject = encodeURIComponent(`Heidi: ${r.organisation}`);
              return (
                <li key={r.id} className={`rounded-control border p-4 ${r.handledAt ? "border-border-subtle opacity-70" : "border-border-strong"}`}>
                  <p className="mb-0 font-mono text-caption text-fg-muted">
                    {formatDate(r.createdAt, "en")} · {sector}
                    {r.handledAt ? " · done" : ""}
                  </p>
                  <p className="mb-0 mt-1 wrap-anywhere font-heading text-lg font-semibold text-fg-primary">{r.organisation}</p>
                  <p className="mb-0 wrap-anywhere text-sm text-fg-secondary">
                    {r.name}
                    {r.role ? `, ${r.role}` : ""}
                    {r.people ? ` · ${r.people} people` : ""}
                  </p>
                  {r.message && <p className="mb-0 mt-2 whitespace-pre-wrap wrap-anywhere text-fg-primary">{r.message}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={`mailto:${r.email}?subject=${subject}`} className={BUTTON}>Reply to {r.email}</a>
                    <form action={setDone}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="done" value={r.handledAt ? "0" : "1"} />
                      <button type="submit" className={BUTTON}>{r.handledAt ? "Open again" : "Mark done"}</button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        );
      }}
    </Frame>
  );
}
