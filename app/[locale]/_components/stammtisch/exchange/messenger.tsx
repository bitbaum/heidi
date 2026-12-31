"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Messenger, type MessengerLabelOverrides } from "@bitbaum/chatkit/messenger";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { SITE_TIME_ZONE } from "@/lib/config/site";
import type { Home } from "@/lib/domain/exchange/service";
import { exchangeTransport, VIEWER, type ToneOption, type WireView } from "@/lib/exchange/messenger-transport";
import { micLabels, micVoice } from "../../chat/composer";
import { ModalSheet } from "../../shared/modal-sheet";
import { send } from "../api";
import { AssistButtons } from "../assist-buttons";
import type { Activity } from "@/lib/domain/exchange/activity";
import { ActivityPicker } from "./activity";
import { ReportBox } from "./report-box";
import { VoiceNoteRecorder } from "./voice-note";
import { CallPanel } from "./call-panel";

type Words = Dictionary["stammtisch"];

const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
const ICON = "ck-icon-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control";

/** Put words into the kit's box as if they had been typed: the kit owns the draft, so the box is told, not the state. */
function typeInto(box: HTMLTextAreaElement | null, text: string) {
  if (!box) return;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
  setter?.call(box, text);
  box.dispatchEvent(new Event("input", { bubbles: true }));
  box.focus();
}

const Flag = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 22V4" />
    <path d="M4 4h13l-2 4 2 4H4" />
  </svg>
);
const Info = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6" />
    <path d="M12 7.5v.5" />
  </svg>
);

/**
 * The exchange's conversations, drawn by `@bitbaum/chatkit/messenger`: the
 * list, the thread, day lines, the unread line, reply, pin, mute, "delete
 * for me". This component owns the words, the sheets around a send (the tone
 * gate), report and block in the top bar, the partners and the profile.
 * Heidi's own bubbles are gone; nothing here draws a message.
 */
export function ExchangeMessenger({
  t,
  challengeLabel,
  chatT,
  locale,
  dialect,
  tutors,
  home,
  name,
  conversationId,
  legal,
  onReload,
  onEdit,
  activities = [],
  activity = null,
  speakingT,
  calls = false,
}: {
  t: Words;
  challengeLabel: string;
  chatT: Dictionary["chat"];
  locale: Locale;
  dialect: string;
  tutors: boolean;
  home: Home & { profile: NonNullable<Home["profile"]> };
  name: (code: string) => string;
  conversationId: string | null;
  legal?: ReactNode;
  onReload: () => Promise<void> | void;
  onEdit: () => void;
  /** The course's authored pair activities (`domain/exchange/activity.ts`), from the page. */
  activities?: readonly Activity[];
  /** An activity the address asked to open (a lesson's «Practise it with a partner»). */
  activity?: string | null;
  speakingT: Dictionary["speaking"];
  /** Private partner calls are on (`exchange/call.ts`, `callsEnabled`). */
  calls?: boolean;
}) {
  const x = t.exchange;
  const m = x.messenger;
  const [openId, setOpenId] = useState<string | null>(conversationId);
  const [checking, setChecking] = useState(false);
  const [assisting, setAssisting] = useState(false);
  const [held, setHeld] = useState<string | null>(null);
  const [choice, setChoice] = useState<{ original: string; options: ToneOption[]; answer: (picked: ToneOption | null) => void } | null>(null);
  const [views, setViews] = useState<Record<string, { early: boolean; lastMine: boolean | null; practice: string[] }>>({});
  const [draft, setDraft] = useState("");
  // A lesson's «Practise it with a partner» opens the activity as soon as a conversation is open.
  const [sheet, setSheet] = useState<"partners" | "profile" | "about" | "activity" | "voice" | null>(activity && conversationId ? "activity" : null);
  const [reporting, setReporting] = useState<{ name: string; profile: string; conversation?: string } | null>(null);
  // `block`: the person just reported and not blocked. Their conversation is closed and they are off every list
  // here, so this line offers the block at once. The profile sheet (`home.off`) can show them again later.
  const [notice, setNotice] = useState<{ text: string; block?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [offFailed, setOffFailed] = useState(false);
  const box = useRef<HTMLTextAreaElement | null>(null);
  const texts = useRef(new Map<string, string>());
  const open = useRef(openId);
  const errorOf = useCallback((code: string) => (x.errors as Record<string, string>)[code === "too-long" ? "tooLong" : code] ?? x.errors.network, [x]);

  const change = useCallback(
    (id: string | null) => {
      open.current = id;
      setOpenId(id);
      setHeld(null);
      setDraft(id ? (texts.current.get(id) ?? "") : "");
      // The address follows the open conversation, so it can be shared with oneself, reloaded and left with Back.
      window.history.pushState(null, "", href(locale, id ? `stammtisch/exchange/${id}` : "stammtisch/exchange"));
    },
    [locale],
  );

  const words = useMemo(() => ({ you: m.you, flaggedTitle: x.flagged, voiceName: x.voice.name, voiceGone: x.voice.gone }), [m.you, x.flagged, x.voice]);
  const transport = useMemo(
    () =>
      exchangeTransport({
        words,
        gate: {
          checking: setChecking,
          choose: (original, options) => new Promise<ToneOption | null>((answer) => setChoice({ original, options, answer })),
          back: (text, code) => {
            // Found on the page, not through the ref: this runs long after render, from the transport.
            typeInto(document.querySelector<HTMLTextAreaElement>("[data-exchange-box] textarea"), text);
            setHeld(code ? errorOf(code) : null);
          },
        },
        onView: (view: WireView, fresh: boolean) =>
          setViews((all) => {
            const newest = view.lines[view.lines.length - 1];
            const before = all[view.id];
            const lastMine = newest ? newest.mine : fresh ? null : (before?.lastMine ?? null);
            const practice = view.practice ?? before?.practice ?? [];
            return before && before.early === view.early && before.lastMine === lastMine && before.practice.join() === practice.join()
              ? all
              : { ...all, [view.id]: { early: view.early, lastMine, practice } };
          }),
        onSent: (id) => {
          setHeld(null);
          setViews((all) => ({ ...all, [id]: { early: all[id]?.early ?? false, lastMine: true, practice: all[id]?.practice ?? [] } }));
        },
      }),
    [words, errorOf],
  );
  useEffect(() => () => transport.stop(), [transport]);

  const drafts = useMemo(
    () => ({
      get: (id: string) => texts.current.get(id) ?? "",
      set: (id: string, text: string) => {
        texts.current.set(id, text);
        if (id === open.current) setDraft(text);
      },
    }),
    [],
  );

  const labels = useMemo<MessengerLabelOverrides>(
    () => ({
      title: x.conversationsTitle,
      search: m.search,
      searchPlaceholder: m.searchPlaceholder,
      filter: m.filter,
      filterAll: m.filterAll,
      filterUnread: m.filterUnread,
      listEmpty: m.listEmpty,
      noMatch: m.noMatch,
      noUnread: m.noUnread,
      listFailed: m.listFailed,
      retry: m.retry,
      loading: m.loading,
      unread: m.unread,
      conversations: x.conversationsTitle,
      pickOne: m.pickOne,
      back: x.back,
      more: m.more,
      leave: m.leave,
      leaveConfirm: m.leaveConfirm,
      leaveFailed: m.leaveFailed,
      thread: m.thread,
      threadEmpty: x.empty,
      threadFailed: m.threadFailed,
      loadOlder: m.loadOlder,
      loadingOlder: m.loadingOlder,
      olderFailed: m.olderFailed,
      newMessages: m.newMessages,
      jump: m.jump,
      you: m.you,
      sending: m.sending,
      sent: m.sent,
      read: m.read,
      notSent: m.notSent,
      retrySend: m.retry,
      discard: m.discard,
      dismiss: chatT.dismiss,
      reconnecting: m.reconnecting,
      offline: m.offline,
      placeholder: x.placeholder,
      composer: m.composer,
      send: chatT.send,
      cannotWrite: m.cannotWrite,
      cancel: x.cancel,
      sendFailed: m.sendFailed,
      emptyMessage: m.emptyMessage,
      actions: m.actions,
      reply: m.reply,
      replyingTo: m.replyingTo,
      quoted: m.quoted,
      copy: m.copy,
      // The kit's one caption above a bubble. Nothing is forwarded here: it marks a line Heidi made kinder.
      forwarded: x.nicer,
      pin: m.pin,
      unpin: m.unpin,
      mute: m.mute,
      unmute: m.unmute,
      pinned: m.pinned,
      muted: m.muted,
      settingFailed: m.settingFailed,
      hide: m.hide,
      hideConfirm: m.hide,
      // The words of a voice note are a machine's interpretation, asked for on a tap: the labels say so.
      voiceTextShow: x.voice.textShow,
      voiceTextHide: x.voice.textHide,
      voiceTextLoading: x.voice.textLoading,
      voiceTextEmpty: x.voice.textEmpty,
      voiceTextFailed: x.voice.textFailed,
      close: m.close,
      days: { today: m.today, yesterday: m.yesterday },
      preview: { you: m.previewYou, empty: m.previewEmpty },
      titles: { self: x.conversationsTitle },
    }),
    [x, m, chatT],
  );

  async function write(to: string) {
    setBusy(true);
    setNotice(null);
    const got = await send<{ id: string }>("/api/stammtisch/exchange/conversations", { to });
    setBusy(false);
    if (got.ok) {
      setSheet(null);
      change(got.body.id);
      void onReload();
    } else setNotice({ text: errorOf(got.code) });
  }

  /** «Only block», after a report that did not block: the report stays, so the words say both. */
  async function blockReported(profile: string) {
    setBusy(true);
    const got = await send("/api/stammtisch/exchange/report", { profile, block: true });
    setBusy(false);
    setNotice(got.ok ? { text: x.reportedBlocked } : { text: x.errors.network, block: profile });
    if (got.ok) {
      transport.drop(profile);
      void onReload();
    }
  }

  /** From the profile sheet: take my block back (DELETE), or show somebody I reported again (PATCH). */
  async function bringBack(profile: string, blocked: boolean) {
    setBusy(true);
    setOffFailed(false);
    const got = await send("/api/stammtisch/exchange/report", { profile }, blocked ? "DELETE" : "PATCH");
    if (got.ok) {
      setNotice(null);
      await onReload();
      transport.relist();
    } else setOffFailed(true);
    setBusy(false);
  }

  async function visible(on: boolean) {
    setBusy(true);
    await fetch("/api/stammtisch/exchange/profile", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ visible: on }) }).catch(() => null);
    setBusy(false);
    void onReload();
  }

  async function erase() {
    if (!window.confirm(x.removeConfirm)) return;
    setBusy(true);
    await fetch("/api/stammtisch/exchange/profile", { method: "DELETE" }).catch(() => null);
    setBusy(false);
    void onReload();
  }

  const answer = (picked: ToneOption | null) => {
    choice?.answer(picked);
    setChoice(null);
  };

  const p = home.profile;
  const view = openId ? views[openId] : undefined;
  const closed = checking || assisting;

  const listHeader = (
    <div className="flex min-w-0 flex-col gap-2 px-[var(--ck-gutter)] pb-2" data-exchange-list-header>
      <div className="flex min-w-0 flex-wrap gap-2">
        {p.visible && (
          <button type="button" className={`${QUIET} min-w-0 grow justify-center sm:grow-0`} onClick={() => { setNotice(null); setSheet("partners"); }} data-exchange-partners-open>
            {x.partnersTitle}
          </button>
        )}
        <button type="button" className={`${QUIET} min-w-0 grow justify-center gap-2 sm:grow-0`} onClick={() => { setOffFailed(false); setSheet("profile"); }} data-exchange-profile-open>
          <span aria-hidden="true">{p.avatar}</span>
          <span className="min-w-0 truncate">{m.profile}</span>
        </button>
      </div>
      {!p.visible && <p className="mb-0 text-sm text-fg-secondary">{x.hidden}</p>}
      {notice && <p role="status" className="mb-0 text-sm text-fg-secondary">{notice.text}</p>}
      {notice?.block && (
        <button type="button" className={`${QUIET} self-start`} disabled={busy} onClick={() => blockReported(notice.block!)} data-exchange-block-reported>
          {x.blockOnly}
        </button>
      )}
    </div>
  );

  return (
    // `data-chrome="chat"`: the page is exactly the visible height, without the footer and the dock, so the
    // messenger fills what the site header leaves and nothing sits on its box (globals.css).
    <div data-chrome="chat" data-exchange-messenger data-checking={checking ? "" : undefined} className="flex min-h-0 w-full min-w-0 flex-1 flex-col">
      <Messenger
        viewer={{ id: VIEWER }}
        transport={transport}
        conversationId={openId}
        onConversationChange={change}
        fill="parent"
        locale={LOCALE_TAGS[locale]}
        timeZone={SITE_TIME_ZONE}
        labels={labels}
        drafts={drafts}
        listHeader={listHeader}
        headerActions={(conversation) => {
          const other = conversation.participants.find((who) => who.actorId !== VIEWER);
          if (!other) return null;
          return (
            <>
              {calls && <CallPanel key={conversation.id} t={x.call} conversation={conversation.id} name={other.name} />}
              <button
                type="button"
                className={ICON}
                aria-label={fill(x.report, { name: other.name })}
                title={fill(x.report, { name: other.name })}
                onClick={() => setReporting({ name: other.name, profile: other.actorId, conversation: conversation.id })}
                data-exchange-report-open
              >
                <Flag />
              </button>
              <button type="button" className={ICON} aria-label={m.about} title={m.about} onClick={() => setSheet("about")} data-exchange-about-open>
                <Info />
              </button>
            </>
          );
        }}
        composer={{
          attach: false,
          voice: micVoice(locale),
          labels: { send: chatT.send, ...micLabels(chatT) },
          inputRef: box,
          header: openId ? (
            <div className="flex min-w-0 flex-col gap-2 pb-2" data-exchange-composer-header>
              {view?.early && <p className="mb-0 text-xs leading-relaxed text-fg-muted" data-exchange-early>{x.early}</p>}
              <div className="flex min-w-0 flex-wrap gap-x-4">
                <Link href={href(locale, "play/new")} className={LINK} data-exchange-challenge>{challengeLabel}</Link>
                {activities.length > 0 && (
                  <button type="button" className={LINK} onClick={() => setSheet("activity")} data-exchange-activity-open>
                    {x.activity.open}
                  </button>
                )}
                <button type="button" className={LINK} disabled={closed} onClick={() => setSheet("voice")} data-exchange-voice-open>
                  {x.voice.open}
                </button>
              </div>
              <AssistButtons t={t.assist}
                dialect={dialect}
                draft={draft}
                onDraft={(text) => typeInto(box.current, text)}
                context={{ conversation: openId }}
                canReply={view?.lastMine === false}
                plansHref={href(locale, "plans")}
                onBusy={setAssisting}
                notice={false}
              />
              {checking && <p role="status" className="mb-0 text-sm text-fg-secondary" data-exchange-checking>{x.tone.checking}</p>}
              {held && !checking && <p role="status" className="mb-0 text-sm font-medium text-fg-primary" data-exchange-held>{held}</p>}
            </div>
          ) : undefined,
          // While Heidi reads a line (or writes one), nothing can be typed or sent: the gate is never overtaken.
          wrap: (composerBox) => (
            <div inert={closed} aria-busy={closed} className={closed ? "opacity-60" : undefined} data-exchange-box>
              {composerBox}
            </div>
          ),
        }}
      />

      {choice && (
        <ModalSheet title={x.tone.title} closeLabel={x.tone.change} onClose={() => answer(null)}>
          <div className="flex min-w-0 flex-col gap-4" data-exchange-tone>
            <p className="mb-0 leading-relaxed text-fg-secondary">{x.tone.lead}</p>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="mb-0 text-sm font-medium text-fg-muted">{x.tone.yours}</p>
              <p className="mb-0 whitespace-pre-line rounded-control border border-border-subtle px-3 py-2 leading-relaxed text-fg-secondary wrap-anywhere" data-exchange-tone-original>{choice.original}</p>
            </div>
            <ul className="m-0 flex min-w-0 list-none flex-col gap-3 p-0">
              {choice.options.map((option, i) => (
                <li key={option.text} className="flex min-w-0 flex-col gap-2 rounded-control bg-accent-tint p-3">
                  <p className="mb-0 text-sm font-medium text-fg-muted">{i === 0 ? x.tone.playful : x.tone.calm}</p>
                  <p className="mb-0 text-base leading-relaxed text-fg-primary wrap-anywhere">{option.text}</p>
                  <button type="button" className={PRIMARY} onClick={() => answer(option)}>
                    {x.tone.sendThis}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className={QUIET} onClick={() => answer(null)}>
              {x.tone.change}
            </button>
          </div>
        </ModalSheet>
      )}

      {reporting && (
        <ModalSheet title={fill(x.report, { name: reporting.name })} closeLabel={x.cancel} onClose={() => setReporting(null)}>
          <ReportBox
            t={x}
            micT={chatT}
            locale={locale}
            name={reporting.name}
            profile={reporting.profile}
            conversation={reporting.conversation}
            onCancel={() => setReporting(null)}
            onDone={(done) => {
              setReporting(null);
              setNotice({ text: x[done], block: done === "reported" ? reporting.profile : undefined });
              // The reported person is off this reader's lists from now on.
              if (open.current && open.current === reporting.conversation) change(null);
              transport.drop(reporting.profile);
              void onReload();
            }}
          />
        </ModalSheet>
      )}

      {sheet === "activity" && openId && (
        <ModalSheet title={x.activity.open} closeLabel={m.close} onClose={() => setSheet(null)}>
          <div className="flex min-w-0 flex-col gap-3" data-exchange-activity>
            <p className="mb-0 text-sm text-fg-secondary">{x.activity.lead}</p>
            <ActivityPicker
              key={openId}
              t={x.activity}
              locale={locale}
              activities={activities}
              initial={activity}
              languages={view?.practice ?? []}
              languageName={name}
              onInvite={
                closed
                  ? undefined
                  : (text) => {
                      setSheet(null);
                      typeInto(box.current, text);
                    }
              }
            />
          </div>
        </ModalSheet>
      )}

      {sheet === "voice" && openId && (
        <ModalSheet title={x.voice.open} closeLabel={m.close} onClose={() => setSheet(null)}>
          <VoiceNoteRecorder
            key={openId}
            t={x.voice}
            speaking={speakingT}
            conversation={openId}
            onCancel={() => setSheet(null)}
            onSent={() => {
              setSheet(null);
              transport.refresh(openId);
            }}
          />
        </ModalSheet>
      )}

      {sheet === "about" && (
        <ModalSheet title={m.about} closeLabel={m.close} onClose={() => setSheet(null)}>
          <div className="flex min-w-0 flex-col gap-3 text-base leading-relaxed text-fg-secondary" data-exchange-about>
            <p className="mb-0">{t.assist.notice}</p>
            <p className="mb-0">{m.aboutTone}</p>
            <p className="mb-0">{x.early}</p>
          </div>
        </ModalSheet>
      )}

      {sheet === "partners" && (
        <ModalSheet title={x.partnersTitle} closeLabel={m.close} onClose={() => setSheet(null)}>
          <div className="flex min-w-0 flex-col gap-3" data-exchange-partners>
            <p className="mb-0 text-sm text-fg-secondary">{fill(x.left, { n: String(home.left) })}</p>
            {notice && <p role="alert" className="mb-0 text-sm font-medium text-danger">{notice.text}</p>}
            {home.partners.length === 0 ? (
              <p className="mb-0 text-fg-secondary">{x.partnersNone}</p>
            ) : (
              <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {home.partners.map((partner) => (
                  <li key={partner.publicId} className="flex min-w-0 flex-col gap-2 py-4">
                    <p className="mb-0 flex min-w-0 items-center gap-3 font-medium text-fg-primary">
                      <span aria-hidden="true" className="text-2xl">{partner.avatar}</span>
                      <span className="min-w-0 wrap-anywhere">{partner.handle}{partner.city ? ` · ${partner.city}` : ""}</span>
                    </p>
                    {partner.mutual && <p className="mb-0 text-sm font-medium text-accent">{x.mutual}</p>}
                    <p className="mb-0 text-sm text-fg-secondary">{fill(x.speaksLine, { langs: partner.speaks.map((s) => name(s.lang)).join(", ") })}</p>
                    <p className="mb-0 text-sm text-fg-secondary">{fill(x.learnsLine, { langs: partner.learns.map((l) => name(l.lang)).join(", ") })}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <button type="button" className={QUIET} disabled={busy} onClick={() => write(partner.publicId)}>{x.write}</button>
                      <button type="button" className={LINK} onClick={() => { setSheet(null); setReporting({ name: partner.handle, profile: partner.publicId }); }}>{fill(x.report, { name: partner.handle })}</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ModalSheet>
      )}

      {sheet === "profile" && (
        <ModalSheet title={m.profile} closeLabel={m.close} onClose={() => setSheet(null)}>
          <div className="flex min-w-0 flex-col gap-4" data-exchange-me>
            <p className="mb-0 flex min-w-0 items-center gap-3 font-heading text-xl font-semibold text-fg-primary">
              <span aria-hidden="true" className="text-3xl">{p.avatar}</span>
              <span className="min-w-0 wrap-anywhere">{p.handle}</span>
            </p>
            <p className="mb-0 text-sm text-fg-secondary">{p.visible ? x.shown : x.hidden}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={QUIET} onClick={() => { setSheet(null); onEdit(); }}>{x.edit}</button>
              <button type="button" className={QUIET} disabled={busy} onClick={() => visible(!p.visible)}>{p.visible ? x.hide : x.show}</button>
              <button type="button" className={`${QUIET} text-danger`} disabled={busy} onClick={erase}>{x.erase}</button>
            </div>
            {home.off.length > 0 && (
              <section className="flex min-w-0 flex-col gap-2" aria-labelledby="exchange-off-title" data-exchange-off>
                <h3 id="exchange-off-title" className="mb-0 text-sm font-medium text-fg-primary">{x.offTitle}</h3>
                {home.off.some((person) => !person.blocked) && <p className="mb-0 text-sm text-fg-secondary">{x.reportStays}</p>}
                {offFailed && <p role="alert" className="mb-0 text-sm font-medium text-danger">{x.errors.network}</p>}
                <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {home.off.map((person) => {
                    const label = person.blocked ? x.unblock : x.showAgain;
                    return (
                      <li key={person.publicId} className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3">
                        <span className="flex min-w-0 items-center gap-3 text-fg-primary">
                          <span aria-hidden="true" className="text-2xl">{person.avatar}</span>
                          <span className="min-w-0 wrap-anywhere">{person.handle}</span>
                        </span>
                        <button type="button" className={QUIET} disabled={busy} aria-label={`${label}: ${person.handle}`} onClick={() => bringBack(person.publicId, person.blocked)}>{label}</button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
            {tutors && <Link href={href(locale, "stammtisch/tutors")} className={LINK}>{x.tutorsLink}</Link>}
            {legal}
          </div>
        </ModalSheet>
      )}
    </div>
  );
}
