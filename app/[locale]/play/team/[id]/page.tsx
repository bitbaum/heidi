import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth, authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { pageMetadata } from "@/lib/config/seo";
import { SITE_URL } from "@/lib/config/site";
import { isChallengeId } from "@/lib/domain/play/challenge";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { readChallenge } from "@/lib/domain/play/store";
import { matchView, sideOf, teamMatches } from "@/lib/domain/orgs/team-match";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ShareMessage } from "../../../_components/organisations/share-message";
import { TeamMatchBoard } from "../../../_components/organisations/team-match";
import { startTeamMatchAction } from "../../../_components/organisations/team-match-actions";
import { CTA } from "../../../_components/shared/cta";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; id: string }> };

const QUIET = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  // A link passed between teams, not a page to find.
  return pageMetadata(locale, null, { title: orgWords(locale).match.title, noindex: true });
}

/**
 * A TEAM GAME's page (`lib/domain/orgs/team-match.ts`): the board of teams,
 * the way in for whoever opened the link, and the two messages that carry it
 * on, to one's own team and to another. Anybody with the link sees it; only
 * somebody signed in and in a team plays for one.
 */
export default async function TeamMatchPage({ params }: Params) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  if (!dbConfigured() || !isChallengeId(id)) notFound();
  const now = new Date();
  const [match, challenge] = await Promise.all([teamMatches.read(id), readChallenge(run, id, now.getTime())]);
  if (!match || !challenge) notFound();

  const session = authEnabled ? await auth() : null;
  const actorId = session?.actorId ?? null;
  const { orgs } = await import("@/lib/domain/orgs/store");
  const mine = actorId ? await orgs.of(actorId) : [];
  const side = sideOf(match, mine);
  const team = mine.find((o) => o.id === side) ?? null;
  const view = await matchView(teamMatches, match, { side, actorId }, now);

  const w = orgWords(locale).match;
  const dict = getDictionary(locale);
  const here = href(locale, `play/team/${id}`);
  const play = href(locale, `play/c/${id}`);
  const link = `${SITE_URL}${here}`;
  const date = (iso: string) => formatDate(iso, locale);
  const number = (x: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x);
  const starter = view.board.find((r) => r.orgId === match.orgId)?.name ?? "";
  const other = view.board.find((r) => r.orgId !== match.orgId)?.name;
  const share = { share: dict.play.share, copy: orgWords(locale).lead.copy, copied: dict.play.copied, byMail: w.byMail };
  const values = { team: team?.name ?? starter, date: date(match.endsAt), link };

  return (
    <Shell>
      <PageHeader eyebrow={w.title} title={other ? fill(w.versus, { a: starter, b: other }) : starter} lead={w.lead} />
      <div className="flex max-w-2xl flex-col gap-10 pb-16 pt-6 md:pt-10">
        <TeamMatchBoard view={view} w={w} number={number} date={date} />

        <div data-match-you={view.over ? "over" : view.mine ? "played" : team ? "ready" : actorId ? "guest" : "signed-out"}>
          {view.mine ? (
            <p className="m-0 text-base font-medium text-fg-primary">{fill(w.mine, { right: String(view.mine.right), total: String(CHALLENGE_SIZE) })}</p>
          ) : view.over ? (
            <>
              <p className="m-0 max-w-measure text-base text-fg-secondary">{w.late}</p>
              <Link href={play} prefetch={false} className={`${QUIET} mt-2`}>{w.play}</Link>
            </>
          ) : team ? (
            <>
              <Link href={play} prefetch={false} className={CTA} data-match-play>{w.play}</Link>
              <p className="m-0 mt-3 max-w-measure text-sm text-fg-secondary">{fill(w.counted, { team: team.name })}</p>
            </>
          ) : actorId ? (
            <>
              <p className="m-0 max-w-measure text-base text-fg-primary">{w.guest}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link href={play} prefetch={false} className={BUTTON} data-match-play>{w.play}</Link>
                <Link href={href(locale, "organisations")} className={QUIET}>{w.guestTeam}</Link>
              </div>
            </>
          ) : (
            <>
              <p className="m-0 max-w-measure text-base text-fg-primary">{w.signIn}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link href={`${href(locale, "sign-in")}?next=${encodeURIComponent(here)}`} className={CTA}>{w.signInDo}</Link>
                <Link href={href(locale, "organisations")} className={QUIET}>{w.guestTeam}</Link>
              </div>
            </>
          )}
          {view.over && team && (
            <form action={startTeamMatchAction.bind(null, team.id, locale)} className="mt-4">
              <button type="submit" className={BUTTON} data-match-start>{w.again}</button>
            </form>
          )}
        </div>

        {team && !view.over && (
          <>
            <div data-match-share="other">
              <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.inviteTitle}</h2>
              <ShareMessage quiet text={fill(w.inviteText, values)} subject={w.title} words={share} />
            </div>
            <div data-match-share="own">
              <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.ownTitle}</h2>
              <ShareMessage quiet text={fill(w.ownText, values)} subject={w.title} words={share} />
            </div>
          </>
        )}

        <p className="m-0 max-w-measure text-sm leading-relaxed text-fg-muted">
          {w.who}{" "}
          <Link href={href(locale, "privacy")} className="text-link underline underline-offset-4 hover:text-accent">{dict.play.privacyLink}</Link>
        </p>
      </div>
    </Shell>
  );
}
