import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { isOwner, isOwnerAddress, ownerConfigured } from "@/lib/domain/owner/gate";
import { signInPath } from "@/lib/auth/paths";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { Reviewers } from "./reviewers";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: "Owner", noindex: true });
}

export const dynamic = "force-dynamic";

type Who =
  | { state: "signed-out" }
  | { state: "no-owner-named"; email: string; actorId: string }
  | { state: "not-the-owner"; email: string; actorId: string }
  | { state: "unconfirmed"; email: string }
  | { state: "owner"; email: string };

async function who(): Promise<Who> {
  const { authEnabled, getSession } = await import("@/lib/auth");
  const session = authEnabled ? await getSession() : null;
  if (!session) return { state: "signed-out" };
  const { actorId, email, emailVerified } = session.user as { actorId: string; email?: string | null; emailVerified?: boolean | null };
  const address = email ?? "";
  if (isOwner({ actorId, email, emailVerified })) return { state: "owner", email: address };
  if (!ownerConfigured()) return { state: "no-owner-named", email: address, actorId };
  if (!isOwnerAddress(email)) return { state: "not-the-owner", email: address, actorId };
  return { state: "unconfirmed", email: address };
}

/** Where everything the owner reads is, as links. JSON where the page is JSON. */
const PLACES: readonly { href: string; title: string; body: string; locale?: boolean }[] = [
  { href: "/api/owner/numbers", title: "Numbers", body: "Weekly active accounts, retention, passes, anonymous exercise totals, recent server errors (JSON)." },
  { href: "/api/owner/requests", title: "Pilot requests", body: "What organisations asked for on the sector pages, newest first (JSON)." },
  { href: "/api/owner/reviews", title: "Native-speaker review", body: "Every line readers judged, disputed ones first, with their wordings (JSON)." },
  { href: "/api/owner/bench", title: "Chat benchmark", body: "Every nightly run in full; the summary is public on /models (JSON)." },
  { href: "/owner/models", title: "Models", body: "What the model provider says about Heidi's key, and each model's last refusal.", locale: true },
  { href: "/owner/payments", title: "Payments", body: "Which ways to pay are on, and what is missing.", locale: true },
  { href: "/owner/pass-codes", title: "Pass codes", body: "Issue codes for an organisation's people.", locale: true },
];

/**
 * The owner's one door. Every other owner route answers 404 to anybody it
 * does not recognise, which is right for a stranger and a dead end for the
 * owner: on 2026-11-28 the owner opened `/owner/confirm` and got 404 with no
 * reason, because the check had sent them there without asking first whether
 * the signed-in address was the owner address at all.
 *
 * So this page never 404s. It says where the caller stands — signed out,
 * signed in with another address, owner address not yet confirmed, owner —
 * and the one next step, and for the owner it lists every owner page. It
 * shows a caller only their own address and their own account id, never who
 * the owner is. English, like every owner page.
 */
export default async function OwnerPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const state = await who();
  const sent = (await searchParams).sent === "1";
  const here = `/${locale}/owner`;

  async function confirm() {
    "use server";
    const again = await who();
    if (again.state !== "unconfirmed") return;
    const { getAuth } = await import("@/lib/auth");
    await getAuth().api.sendVerificationEmail({ body: { email: again.email, callbackURL: here } });
    redirect(`${here}?sent=1`);
  }

  const button = "inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90";

  return (
    <Shell>
      <div lang="en">
        <PageHeader title="Owner" lead="Everything only the owner of this deployment reads, and what to do if it does not open." />
        <Section>
          {state.state === "signed-out" && (
            <>
              <p className="max-w-measure text-fg-primary">Sign in with the owner address first.</p>
              <Link href={signInPath(here)} className={`${button} mt-4`}>Sign in</Link>
            </>
          )}
          {state.state === "no-owner-named" && (
            <p className="max-w-measure text-fg-primary">
              No owner is named on this server. Set <code>OWNER_EMAILS</code> to your address, or <code>OWNER_ACTOR_IDS</code> to this account&apos;s id: <code className="break-all">{state.actorId}</code>
            </p>
          )}
          {state.state === "not-the-owner" && (
            <div className="max-w-measure text-fg-primary" data-owner-state="not-the-owner">
              <p>
                You are signed in as <strong className="break-all">{state.email || "an account without an address"}</strong>, and that is not the owner address set on the server.
              </p>
              <p className="mt-3">Either sign out and sign in with the owner address, or have this account&apos;s id added to <code>OWNER_ACTOR_IDS</code> on the server:</p>
              <p className="mt-2"><code className="break-all">{state.actorId}</code></p>
            </div>
          )}
          {state.state === "unconfirmed" && !sent && (
            <form action={confirm} className="max-w-measure" data-owner-state="unconfirmed">
              <p className="text-fg-primary">This is the owner address, {state.email}, but it is not confirmed yet. One mail with one link confirms it.</p>
              <button type="submit" className={`${button} mt-4`}>Send the confirmation mail</button>
            </form>
          )}
          {state.state === "unconfirmed" && sent && (
            <p className="max-w-measure text-fg-primary">Sent to {state.email}. Open the link in that mail; it brings you back here, and this page then lists everything.</p>
          )}
          {state.state === "owner" && <Path />}
          {state.state === "owner" && <RunBenchmark />}
          {state.state === "owner" && <RunUnderstand />}
          {state.state === "owner" && <Reviewers locale={locale} />}
          {state.state === "owner" && (
            <ul className="m-0 flex flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-owner-state="owner">
              {PLACES.map((place) => (
                <li key={place.href} className="list-none py-4">
                  <Link href={place.locale ? `/${locale}${place.href}` : place.href} prefetch={false} className="font-heading text-lg font-semibold text-fg-primary underline-offset-4 hover:underline">
                    {place.title}
                  </Link>
                  <p className="mb-0 mt-1 text-sm text-fg-secondary">{place.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </Shell>
  );
}

/** A visitor's path over the last 28 days (`go:<step>`), as the steps follow one another. */
async function Path() {
  const { run } = await import("@/lib/db/run");
  const { usageTotals } = await import("@/lib/domain/usage/count");
  const { SECTORS } = await import("@/lib/config/sectors");
  const totals = await usageTotals(run, new Date()).catch(() => null);
  if (!totals) return null;
  const n = (step: string) => totals.path[step] ?? 0;
  const rows: [string, number][] = [
    ["Home page opened", n("home:view")],
    ["  of them from a shared answer", n("home:shared")],
    ["Chat tried", n("home:try")],
    ["Chat answered", n("home:answer")],
    ["Asked again", n("home:more")],
    ["Organisations page", n("org:hub")],
    ...SECTORS.map((sector): [string, number] => [`  ${sector.name.en}`, n(`org:${sector.id}`)]),
    ["Pilot requested", n("org:pilot")],
    ["Team invite opened", n("join:view")],
    ["Review page opened", n("review:open")],
    ["Word page opened", n("word:view")],
  ];
  return (
    <div className="mb-8" data-owner-path>
      <h2 className="kicker">Last {totals.days} days</h2>
      <table className="mt-2 w-full max-w-measure text-sm">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-border-subtle">
              <td className="whitespace-pre py-1.5 pr-4 text-fg-secondary">{label}</td>
              <td className="py-1.5 text-right font-mono text-fg-primary">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The chat benchmark, on request only: it spends about thirteen calls of the
 * free model allowance, which is why nothing runs it on a timer.
 */
function RunBenchmark() {
  async function start() {
    "use server";
    const { ownerActor } = await import("@/lib/domain/owner/session");
    if (!(await ownerActor())) return;
    const { lastRunAt } = await import("@/lib/domain/bench/bench");
    const { run } = await import("@/lib/db/run");
    const last = await lastRunAt(run);
    if (last && Date.now() - last.getTime() < 10 * 60 * 1000) return;
    const { after } = await import("next/server");
    const { benchNow } = await import("@/lib/domain/bench/live");
    after(async () => {
      try {
        await benchNow();
      } catch {
        // A failed run leaves no row; /models keeps the last good one.
      }
    });
  }
  return (
    <form action={start} className="mb-8 max-w-measure" data-owner-bench>
      <p className="text-sm text-fg-secondary">
        Chat benchmark: eight messages through the real chat, five of them also through the same models without Heidi. About thirteen calls of the free model allowance; nothing runs it on a schedule. Results appear on /models after about two minutes.
      </p>
      <button type="submit" className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised">
        Run the benchmark now
      </button>
    </form>
  );
}

/**
 * The understanding test (`bench/understand.ts`), on request only: about
 * thirty calls of the free model allowance, so nothing runs it on a timer.
 */
function RunUnderstand() {
  async function start() {
    "use server";
    const { ownerActor } = await import("@/lib/domain/owner/session");
    if (!(await ownerActor())) return;
    const { lastUnderstandAt } = await import("@/lib/domain/bench/understand");
    const { run } = await import("@/lib/db/run");
    const last = await lastUnderstandAt(run);
    if (last && Date.now() - last.getTime() < 10 * 60 * 1000) return;
    const { after } = await import("next/server");
    const { understandNow } = await import("@/lib/domain/bench/understand-live");
    after(async () => {
      try {
        await understandNow();
      } catch {
        // A failed run leaves no row; /models keeps the last good one.
      }
    });
  }
  return (
    <form action={start} className="mb-8 max-w-measure" data-owner-understand>
      <p className="text-sm text-fg-secondary">
        Understanding test: ten real lines from the situations, each explained by Heidi (with that line held back from what Heidi is told) and by the same models without Heidi, then judged against the line&apos;s known meaning. About thirty calls of the free model allowance; nothing runs it on a schedule. Results appear on /models after about four minutes.
      </p>
      <button type="submit" className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised">
        Run the understanding test now
      </button>
    </form>
  );
}
