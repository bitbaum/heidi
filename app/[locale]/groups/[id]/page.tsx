import type { Metadata } from "next";
import { fill } from "@/lib/i18n/fill";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth, authEnabled, signIn } from "@/lib/auth";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
import { dbConfigured } from "@/lib/db";
import { groupById, membersOf, messagesIn } from "@/lib/domain/groups/store";
import { visibleMessages } from "@bitbaum/threadkit";
import { groupThread, mayInvite, mayPost } from "@/lib/domain/groups/rules";
import { decodeAnswer } from "@/lib/domain/chat/answer";
import type { ChatMessage } from "@/lib/domain/chat/types";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { GroupChat } from "../../_components/groups/group-chat";
import { InvitePanel } from "../../_components/groups/invite-panel";
import { isSharing } from "@/lib/domain/teams/store";
import { ShareToggle } from "../../_components/groups/share-toggle";
import { TeamPanel } from "../../_components/groups/team-panel";
import { pageMetadata } from "@/lib/config/seo";
import { SITE_URL } from "@/lib/config/site";
import { BOARD_ROWS, groupWeek } from "@/lib/domain/groups/play";
import { subjectLabel } from "../../play/subjects";
import { GroupSafety } from "../../_components/groups/group-safety";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  // A private room is not a page for a search engine, and a sitemap that
  // advertised it would contradict this.
  return pageMetadata(raw, null, { title: dict.groups.title });
}

/** The group's week of play and its latest challenge's board, read once at the time of the request. */
async function playOf(groupId: string) {
  const now = Date.now();
  const { groupPlay } = await import("@/lib/domain/groups/play");
  const week = groupWeek(await groupPlay.plays(groupId).catch(() => []), now);
  const { run } = await import("@/lib/db/run");
  const { challengeBoard } = await import("@/lib/domain/play/service");
  const board = week.latest ? ((await challengeBoard(run, week.latest.challengeId, now).catch(() => null)) ?? []) : [];
  return { week, board };
}

/**
 * One study group.
 *
 * Membership is checked on the SERVER, before anything renders. A client-side
 * check would ship the group's name and member list to whoever asked for the
 * URL and then hide it with CSS, which is not a check.
 *
 * A non-member gets `notFound()` rather than a refusal, because whether a
 * given id is a real group is not theirs to learn.
 */
export default async function GroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ play?: string }>;
}) {
  const course = await pageCourseData();
  const { locale: raw, id } = await params;
  const limited = (await searchParams).play === "limit";
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.groups;

  if (!dbConfigured() || !authEnabled) {
    return (
      <Shell>
        <PageHeader eyebrow={t.title} title={t.title} />
        <Section>
          <p className="max-w-measure text-base text-fg-secondary">{t.notConfigured}</p>
        </Section>
      </Shell>
    );
  }

  const session = await auth();
  const actorId = session?.actorId;
  if (!actorId) {
    // A group URL is a link someone was GIVEN, so the person opening it signed
    // out is usually a member arriving from a message — and this page used to
    // tell them to sign in while offering no way to do it, under a heading that
    // said "Study groups" twice. Its one link went to the portal, which throws
    // away which group they were coming for.
    //
    // The invite page already had this right; the same server action runs here,
    // with the group id in `redirectTo` so the round trip through OrangeCat
    // lands them where they were going. A non-member still gets notFound()
    // afterwards, exactly as before — signing in is not membership, and the
    // copy deliberately does not promise an invitation it cannot confirm.
    return (
      <Shell>
        <PageHeader title={t.title} lead={t.lead} />
        <Section>
          <div className="max-w-measure rounded-control border border-border-strong bg-surface-raised px-4 py-5">
            <p className="text-base leading-relaxed text-fg-secondary">{t.signInFirst}</p>
            <form
              className="mt-4"
              action={async () => {
                "use server";
                await signIn("orangecat", { redirectTo: afterSignIn(href(locale, `groups/${id}`)) });
              }}
            >
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
              >
                {dict.auth.signInWith}
              </button>
            </form>
          </div>
        </Section>
      </Shell>
    );
  }

  const group = await groupById(id);
  if (!group) notFound();

  const members = await membersOf(group.id);
  if (!mayPost(members, actorId)) notFound();

  // The thread is rendered on the SERVER for the first paint — no loading
  // flash, and no fetch-on-mount. The client only polls for what arrives
  // afterwards. Visibility is threadkit's, applied here exactly as the API
  // route applies it, so the two cannot disagree about what this reader sees.
  const all = await messagesIn(group.id);
  // A block, either way round: neither sees the other's messages (`social/moderation.ts`), as the API route applies it.
  const { run } = await import("@/lib/db/run");
  const { blockedAround } = await import("@/lib/domain/social/moderation");
  const apart = await blockedAround(run, actorId).catch(() => new Set<string>());
  const thread = groupThread(group, members);
  const allowed = new Set(
    visibleMessages(
      thread,
      actorId,
      all.map((m) => ({
        id: m.id,
        threadId: group.id,
        authorId: m.authorId,
        body: m.body,
        createdAt: new Date(m.createdAt),
      })),
    ).map((m) => m.id),
  );
  // `answer` comes back out of jsonb as `unknown`, written by whichever
  // version of the prompt was live that day. Decoding rather than casting is
  // what lets the shared transcript render it at all — the group used to give
  // up here and show the plain body, which is why nobody in a group has ever
  // seen a gloss.
  const initialMessages: ChatMessage[] = all
    .filter((m) => allowed.has(m.id) && !apart.has(m.authorId))
    .map((m) => {
      const answer = decodeAnswer(m.answer);
      return {
        id: m.id,
        authorId: m.authorId,
        body: m.body,
        createdAt: m.createdAt,
        ...(answer ? { answer } : {}),
      };
    });
  const initialMembers = members
    .filter((m) => !m.leftAt)
    .map((m) => ({ actorId: m.actorId, displayName: m.displayName }));

  const focusScenes = group.focus ? (course.domains.find((d) => d.id === group.focus)?.scenes ?? []) : [];
  const first = focusScenes[0];
  const firstTitle = first ? (dict.situations.scenes[first.id as keyof typeof dict.situations.scenes]?.title ?? first.id) : "";
  const focusTitle = group.focus ? dict.situations.domains[group.focus as keyof typeof dict.situations.domains]?.title : undefined;

  // PLAY TOGETHER (`lib/domain/groups/play.ts`): ten questions on the
  // group's focus, or on everything, posted in the chat by anybody in it.
  const subject = group.focus ? `area:${group.focus}` : "all";
  const subjectName = subjectLabel(dict, subject);
  const here = `${href(locale, "groups")}/${group.id}`;

  async function challenge() {
    "use server";
    const { requireActor } = await import("@/lib/domain/actor");
    const who = await requireActor({ name: "Groups", toDo: "to post a challenge" });
    if (!who.ok) return;
    const now = new Date();
    const fresh = await membersOf(id);
    if (!mayPost(fresh, who.actorId)) return;
    const { groupPlay, CHALLENGES_A_DAY } = await import("@/lib/domain/groups/play");
    if ((await groupPlay.madeSince(id, who.actorId, new Date(now.getTime() - 86_400_000))) >= CHALLENGES_A_DAY) redirect(`${here}?play=limit`);
    const { run } = await import("@/lib/db/run");
    const { createChallenge } = await import("@/lib/domain/play/service");
    const { parseSubject, EVERYTHING } = await import("@/lib/domain/play/subject");
    // In the poster's course, as the page is. The poster is told when somebody in the group plays it (`play/notify.ts`).
    const data = await pageCourseData();
    const made =
      (await createChallenge(run, data, parseSubject(subject, data.domains) ?? EVERYTHING, now.getTime(), "read", who.actorId)) ??
      (await createChallenge(run, data, EVERYTHING, now.getTime(), "read", who.actorId));
    if (!made) return;
    await groupPlay.link(id, made.id, who.actorId, now);
    const { postMessage } = await import("@/lib/domain/groups/store");
    await postMessage({ groupId: id, authorId: who.actorId, body: fill(t.playPosted, { subject: subjectName, url: `${SITE_URL}/${locale}/play/c/${made.id}` }) });
    redirect(here);
  }

  const { week, board } = await playOf(group.id);

  return (
    <Shell>
      <PageHeader eyebrow={`${initialMembers.length} ${t.members}`} title={group.name} />

      {/* START HERE. A team with a focus is a set of situations to work
          through; a member who has just joined was shown an empty chat and
          nothing else (seen 2026-11-28). The first situation of the focus is
          the one button, and the rest are one tap away. */}
      {first && (
        <Section>
          <div className="max-w-measure rounded-control border border-border-strong bg-surface-raised p-5" data-team-start>
            <p className="kicker mb-1">{t.startKicker}</p>
            <p className="mb-0 font-heading text-xl font-semibold leading-snug text-fg-primary">{firstTitle}</p>
            <p className="mb-0 mt-1 text-base text-fg-secondary">{fill(t.startLead, { n: String(focusScenes.length), focus: focusTitle ?? "" })}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={`${href(locale, "situations")}/${first.id}`} className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90">
                {t.startCta} →
              </Link>
              <Link href={href(locale, "situations")} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
                {t.startAll}
              </Link>
            </div>
          </div>
        </Section>
      )}

      <Section title={t.playTitle}>
        <div className="max-w-measure" data-group-play>
          <p className="mb-0 text-base text-fg-secondary">{fill(t.playLead, { subject: subjectName })}</p>
          {limited && (
            <p role="status" className="mb-0 mt-3 text-sm text-fg-muted">
              {t.playLimit}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <form action={challenge}>
              <button type="submit" className="inline-flex min-h-11 items-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90">
                {t.playChallenge}
              </button>
            </form>
            <Link href={`${href(locale, "play/host")}?subject=${encodeURIComponent(subject)}`} className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised">
              {t.playLive}
            </Link>
          </div>
          {week.challenges > 0 && <p className="mb-0 mt-4 text-sm text-fg-muted">{fill(t.playWeek, { challenges: String(week.challenges), plays: String(week.plays) })}</p>}
          {week.latest && (
            <div className="mt-4 rounded-control border border-border-subtle p-4" data-group-board>
              <p className="kicker mb-2">{t.playLatest}</p>
              {board.length === 0 ? (
                <p className="mb-0 text-sm text-fg-secondary">{t.playNone}</p>
              ) : (
                <ol className="mb-0 space-y-1 text-base text-fg-primary">
                  {board.slice(0, BOARD_ROWS).map((row) => (
                    <li key={`${row.rank}-${row.nickname}`}>{fill(t.playRow, { rank: String(row.rank), nickname: row.nickname, right: String(row.right) })}</li>
                  ))}
                </ol>
              )}
              <Link href={href(locale, `play/c/${week.latest.challengeId}`)} className="mt-3 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                {t.playOpen} →
              </Link>
            </div>
          )}
        </div>
      </Section>

      <Section>
        <div>
          <GroupChat
            groupId={group.id}
            t={t}
            chatT={dict.chat}
            voiceT={dict.voice}
            modelT={dict.model}
            locale={locale}
            me={actorId}
            initialMessages={initialMessages}
            initialMembers={initialMembers}
          />
        </div>
      </Section>

      {/* A TEAM: the organiser picks the focus and sees who is ready; a member
          decides whether to show them. See `lib/domain/teams/overview.ts`. */}
      {mayInvite(group.createdBy, actorId) ? (
        <Section title={dict.team.title}>
          <TeamPanel
            groupId={group.id}
            locale={locale}
            t={dict.team}
            domains={course.domains.map((d) => [d.id, dict.situations.domains[d.id as keyof typeof dict.situations.domains]?.title ?? d.id] as const)}
            scenes={Object.fromEntries(
              course.scenes.map((s) => [s.id, dict.situations.scenes[s.id as keyof typeof dict.situations.scenes]?.title ?? s.id]),
            )}
          />
        </Section>
      ) : (
        group.focus && (
          <Section title={dict.team.shareTitle}>
            <ShareToggle
              groupId={group.id}
              organiser={members.find((m) => m.actorId === group.createdBy)?.displayName ?? ""}
              initial={await isSharing(group.id, actorId)}
              t={dict.team}
            />
          </Section>
        )
      )}

      {/* Only the organiser. The panel is not rendered at all for anyone else
          — there is no token in the HTML to find with a dev console. */}
      {mayInvite(group.createdBy, actorId) && (
        <Section title={t.inviteTitle}>
          <InvitePanel groupId={group.id} t={t} locale={locale} token={group.inviteToken!} />
        </Section>
      )}

      {/* Report or block another member, and leave the group (PRD T01, T03). */}
      <Section title={t.safety.title}>
        <GroupSafety
          groupId={group.id}
          t={t.safety}
          reasons={dict.stammtisch.exchange}
          micT={dict.chat}
          locale={locale}
          others={initialMembers.filter((m) => m.actorId !== actorId).map((m) => ({ ...m, blocked: apart.has(m.actorId) }))}
          back={href(locale, "")}
        />
      </Section>

      <Section>
        <Link
          href={href(locale, "")}
          className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
        >
          {t.back}
        </Link>
      </Section>
    </Shell>
  );
}
