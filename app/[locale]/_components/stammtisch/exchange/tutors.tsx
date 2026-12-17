"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { langEntries, langLabel } from "@/lib/domain/exchange/lang-search";
import { courseLang, learnLangsFor, type Lang } from "@/lib/domain/exchange/languages";
import type { MyTutoring, TutorCard, TutorTable } from "@/lib/domain/exchange/tutors";
import { send } from "../api";
import { LangPicker } from "./lang-picker";
import { langName, ownName } from "./names";
import { useCourse } from "../../course/course-provider";

type Words = Dictionary["stammtisch"]["tutors"];

const PRIMARY = "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
const FIELD = "min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary";

/**
 * Unpaid tutors (behind `HEIDI_TUTORS_ENABLED`; the page is 404 while it is
 * off): every tutor carries the label «self-declared, unverified», there is
 * no price anywhere, and a learner books by asking for a seat.
 */
export function Tutors({
  t,
  xt,
  micT,
  locale,
  dialect,
  dialectOwn,
}: {
  t: Words;
  /** The exchange's words: the language picker's, and the name of Mandarin. */
  xt: Dictionary["stammtisch"]["exchange"];
  micT: Dictionary["chat"];
  locale: Locale;
  dialect: string;
  /** The variety's own name for itself (`names.ts`). */
  dialectOwn: string;
}) {
  const [data, setData] = useState<{ tutors: TutorCard[]; mine: MyTutoring } | null>(null);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const name = (code: string) => langName(code, locale, dialect, xt.mandarin);
  const pick = { xt, micT, own: (code: string) => ownName(code, dialectOwn) };
  const when = (at: number) => new Date(at).toLocaleString(LOCALE_TAGS[locale], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/stammtisch/exchange/tutors", { cache: "no-store" });
      if (response.ok) setData((await response.json()) as { tutors: TutorCard[]; mine: MyTutoring });
      else setNote({ text: t.errors.network, bad: true });
    } catch {
      setNote({ text: t.errors.network, bad: true });
    }
  }, [t]);

  useEffect(() => {
    const first = async () => {
      await load();
    };
    void first();
  }, [load]);

  async function act(url: string, body: unknown) {
    setBusy(true);
    setNote(null);
    const got = await send<Record<string, unknown>>(url, body);
    setBusy(false);
    if (got.ok) setNote({ text: t.done, bad: false });
    else setNote({ text: (t.errors as Record<string, string>)[got.code] ?? t.errors.network, bad: true });
    void load();
    return got;
  }

  if (!data) return <p role={note ? "alert" : "status"} className={note ? "font-medium text-danger" : "text-fg-secondary"}>{note?.text ?? "…"}</p>;

  return (
    <div className="flex min-w-0 max-w-2xl flex-col gap-8" data-tutors>
      <p className="mb-0 max-w-measure rounded-control border border-border-subtle bg-surface-raised p-3 text-sm leading-relaxed text-fg-secondary">{t.unpaid}</p>
      {note && <p role={note.bad ? "alert" : "status"} className={`mb-0 ${note.bad ? "font-medium text-danger" : "text-fg-secondary"}`}>{note.text}</p>}

      <section className="flex min-w-0 flex-col gap-4">
        {data.tutors.length === 0 && <p className="mb-0 text-fg-secondary">{t.none}</p>}
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
          {data.tutors.map((tutor) => (
            <li key={tutor.publicId} className="flex min-w-0 flex-col gap-2 py-4">
              <p className="mb-0 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 font-medium text-fg-primary">
                <span aria-hidden="true" className="text-2xl">{tutor.avatar}</span>
                <span className="min-w-0 wrap-anywhere">{tutor.handle}</span>
                <span className="rounded-control border border-border-subtle px-2 text-xs font-normal text-fg-secondary">{t.label}</span>
              </p>
              {tutor.about && <p className="mb-0 text-sm text-fg-secondary wrap-anywhere">{tutor.about}</p>}
              <p className="mb-0 text-sm text-fg-secondary">{tutor.stars === null ? t.noReviews : fill(t.rating, { stars: String(tutor.stars), n: String(tutor.reviews) })}</p>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {tutor.tables.map((table) => (
                  <TableRow key={table.id} t={t} table={table} name={name} when={when} busy={busy} locale={locale} onRequest={() => act(`/api/stammtisch/exchange/tutors/tables/${table.id}`, { action: "request" })} />
                ))}
              </ul>
              {tutor.tables.some((x) => x.mine === "accepted" && x.startsAt <= Date.now()) && <ReviewForm t={t} busy={busy} onSend={(stars, body) => act("/api/stammtisch/exchange/tutors/review", { tutor: tutor.publicId, stars, body })} />}
            </li>
          ))}
        </ul>
      </section>

      {data.mine ? (
        <MyTutorCard t={t} mine={data.mine} name={name} when={when} busy={busy} locale={locale} act={act} pick={pick} />
      ) : (
        <Become t={t} busy={busy} onSend={(about) => act("/api/stammtisch/exchange/tutors", { adult: true, conduct: true, about })} />
      )}
    </div>
  );
}

function TableRow({ t, table, name, when, busy, locale, onRequest }: { t: Words; table: TutorTable; name: (c: string) => string; when: (at: number) => string; busy: boolean; locale: Locale; onRequest: () => void }) {
  return (
    <li className="flex min-w-0 flex-col gap-1 rounded-control border border-border-subtle p-3">
      <p className="mb-0 font-medium text-fg-primary wrap-anywhere">{table.title}</p>
      <p className="mb-0 text-sm text-fg-secondary">{name(table.lang)} · {when(table.startsAt)} · {fill(t.seats, { taken: String(table.taken), seats: String(table.seats) })}</p>
      {table.mine === null && <button type="button" className={`${QUIET} self-start`} disabled={busy} onClick={onRequest}>{t.request}</button>}
      {table.mine === "requested" && <p className="mb-0 text-sm text-fg-secondary">{t.requested}</p>}
      {table.mine === "declined" && <p className="mb-0 text-sm text-fg-secondary">{t.declined}</p>}
      {table.mine === "accepted" && <p className="mb-0 text-sm font-medium text-fg-primary">{t.accepted}</p>}
      {table.stammtischId && <Link href={href(locale, `stammtisch/${table.stammtischId}`)} className={LINK}>{t.join}</Link>}
    </li>
  );
}

function ReviewForm({ t, busy, onSend }: { t: Words; busy: boolean; onSend: (stars: number, body: string) => void }) {
  const [stars, setStars] = useState(5);
  const [body, setBody] = useState("");
  return (
    <form className="flex min-w-0 flex-col gap-2" onSubmit={(e) => { e.preventDefault(); onSend(stars, body); }}>
      <p className="mb-0 text-sm font-medium text-fg-primary">{t.reviewTitle}</p>
      <label className="flex flex-col gap-1 text-sm text-fg-primary">
        {t.stars}
        <select className={FIELD} value={stars} onChange={(e) => setStars(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm text-fg-primary">
        {t.reviewBody}
        <input className={FIELD} maxLength={300} value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <button type="submit" className={`${QUIET} self-start`} disabled={busy}>{t.reviewSend}</button>
    </form>
  );
}

function Become({ t, busy, onSend }: { t: Words; busy: boolean; onSend: (about: string) => void }) {
  const [adult, setAdult] = useState(false);
  const [conduct, setConduct] = useState(false);
  const [about, setAbout] = useState("");
  return (
    <section aria-labelledby="tu-become" className="flex min-w-0 flex-col gap-3 rounded-control border border-border-subtle p-5">
      <h2 id="tu-become" className="mb-0 font-heading text-xl font-semibold text-fg-primary">{t.becomeTitle}</h2>
      <p className="mb-0 text-sm text-fg-secondary">{t.becomeLead}</p>
      <label className="flex min-h-11 items-start gap-3 text-base text-fg-primary">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
        <span className="min-w-0">{t.adult}</span>
      </label>
      <label className="flex min-h-11 items-start gap-3 text-base text-fg-primary">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={conduct} onChange={(e) => setConduct(e.target.checked)} />
        <span className="min-w-0">{t.conduct}</span>
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
        {t.about}
        <textarea className={`${FIELD} py-2`} rows={3} maxLength={300} value={about} onChange={(e) => setAbout(e.target.value)} />
      </label>
      <button type="button" className={`${PRIMARY} self-start`} disabled={busy || !conduct || !adult} onClick={() => onSend(about)}>{t.become}</button>
    </section>
  );
}

function MyTutorCard({
  t,
  mine,
  name,
  when,
  busy,
  locale,
  act,
  pick,
}: {
  /** What the language picker needs: its words, the microphone's, and a language's own name. */
  pick: { xt: Dictionary["stammtisch"]["exchange"]; micT: Dictionary["chat"]; own: (code: string) => string };
  t: Words;
  mine: NonNullable<MyTutoring>;
  name: (c: string) => string;
  when: (at: number) => string;
  busy: boolean;
  locale: Locale;
  act: (url: string, body: unknown) => Promise<unknown>;
}) {
  const [title, setTitle] = useState("");
  // A table opens in the page's course's language, first in the list (A06).
  const course = useCourse();
  const learnable = learnLangsFor(course);
  const [lang, setLang] = useState<Lang>(courseLang(course) ?? learnable[0]!);
  const [picking, setPicking] = useState(false);
  const chosen = langLabel({ code: lang, name: name(lang), own: pick.own(lang) });
  const [at, setAt] = useState("");
  const [seats, setSeats] = useState(4);
  const [about, setAbout] = useState<string | null>(null);
  return (
    <section aria-labelledby="tu-mine" className="flex min-w-0 flex-col gap-4">
      {/* My own card, as the others read it: what I wrote about myself, and the way to change it. */}
      <div className="flex min-w-0 flex-col gap-2 rounded-control border border-border-subtle bg-surface-raised p-3" data-tutor-about>
        <p className="mb-0 text-sm font-medium text-fg-primary">{t.aboutMine}</p>
        {about === null ? (
          <>
            <p className="mb-0 text-sm text-fg-secondary wrap-anywhere">{mine.about || t.aboutEmpty}</p>
            <button type="button" className={`${QUIET} self-start`} onClick={() => setAbout(mine.about)}>{t.aboutEdit}</button>
          </>
        ) : (
          <form
            className="flex min-w-0 flex-col gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              // The same call that made me a tutor: it keeps what I accepted and replaces the text.
              const got = (await act("/api/stammtisch/exchange/tutors", { adult: true, conduct: true, about })) as { ok?: boolean };
              if (got.ok) setAbout(null);
            }}
          >
            <label className="flex flex-col gap-1 text-sm text-fg-primary">
              {t.about}
              <textarea className={`${FIELD} py-2`} rows={3} maxLength={300} value={about} onChange={(e) => setAbout(e.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={QUIET} disabled={busy}>{t.aboutSave}</button>
              <button type="button" className={LINK} onClick={() => setAbout(null)}>{t.aboutCancel}</button>
            </div>
          </form>
        )}
      </div>
      <h2 id="tu-mine" className="mb-0 font-heading text-xl font-semibold text-fg-primary">{t.mineTitle}</h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {mine.tables.map((table) => (
          <li key={table.id} className="flex min-w-0 flex-col gap-2 rounded-control border border-border-subtle p-3">
            <p className="mb-0 font-medium text-fg-primary wrap-anywhere">{table.title}</p>
            <p className="mb-0 text-sm text-fg-secondary">{name(table.lang)} · {when(table.startsAt)} · {fill(t.seats, { taken: String(table.taken), seats: String(table.seats) })}</p>
            <p className="mb-0 text-sm font-medium text-fg-primary">{t.requests}</p>
            {table.requests.length === 0 && <p className="mb-0 text-sm text-fg-secondary">{t.noRequests}</p>}
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {table.requests.map((r) => (
                <li key={r.publicId} className="flex min-w-0 flex-wrap items-center gap-2">
                  <span aria-hidden="true">{r.avatar}</span>
                  <span className="min-w-0 wrap-anywhere text-fg-primary">{r.handle}</span>
                  {r.status === "requested" ? (
                    <>
                      <button type="button" className={QUIET} disabled={busy} onClick={() => act(`/api/stammtisch/exchange/tutors/tables/${table.id}`, { action: "accept", learner: r.publicId })}>{t.accept}</button>
                      <button type="button" className={QUIET} disabled={busy} onClick={() => act(`/api/stammtisch/exchange/tutors/tables/${table.id}`, { action: "decline", learner: r.publicId })}>{t.decline}</button>
                    </>
                  ) : (
                    <span className="text-sm text-fg-secondary">{r.status === "accepted" ? t.accepted : t.declined}</span>
                  )}
                </li>
              ))}
            </ul>
            {table.stammtischId ? (
              <Link href={href(locale, `stammtisch/${table.stammtischId}`)} className={LINK}>{t.join}</Link>
            ) : (
              <button type="button" className={`${QUIET} self-start`} disabled={busy} onClick={() => act(`/api/stammtisch/exchange/tutors/tables/${table.id}`, { action: "open" })}>{t.open}</button>
            )}
          </li>
        ))}
      </ul>

      <form
        className="flex min-w-0 flex-col gap-3 rounded-control border border-border-subtle p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void act("/api/stammtisch/exchange/tutors/tables", { title, lang, startsAt: at ? new Date(at).toISOString() : null, seats });
        }}
      >
        <p className="mb-0 font-medium text-fg-primary">{t.newTable}</p>
        <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
          {t.tableTitle}
          <input className={FIELD} required maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        {/* Tutors teach what people learn: the same picker as the profile's «I am learning», over the same list. */}
        <div className="flex min-w-0 flex-col gap-1 text-sm font-medium text-fg-primary">
          <span id="tu-table-lang">{t.tableLang}</span>
          <button type="button" aria-labelledby="tu-table-lang tu-table-lang-value" className={`${FIELD} flex items-center gap-2 text-left`} onClick={() => setPicking(true)} data-lang-chosen={lang}>
            <span id="tu-table-lang-value" className="min-w-0 flex-1 truncate">
              {chosen.own && <bdi dir="auto" lang={lang}>{chosen.own}</bdi>}
              {chosen.own && <span aria-hidden="true"> · </span>}
              {chosen.name}
            </span>
            <span aria-hidden="true" className="shrink-0 text-fg-muted">▾</span>
          </button>
          {picking && (
            <LangPicker
              title={t.tableLang}
              entries={langEntries(learnable, name, pick.own)}
              searchLabel={pick.xt.langSearch}
              noneLabel={pick.xt.langNone}
              closeLabel={pick.xt.cancel}
              micT={pick.micT}
              locale={locale}
              onClose={() => setPicking(false)}
              onPick={(code) => {
                setLang(code as Lang);
                setPicking(false);
              }}
            />
          )}
        </div>
        <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
          {t.tableWhen}
          <input type="datetime-local" required className={FIELD} value={at} onChange={(e) => setAt(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
          {t.tableSeats}
          <select className={FIELD} value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <button type="submit" className={`${PRIMARY} self-start`} disabled={busy}>{t.create}</button>
      </form>
      <button type="button" className={`${LINK} self-start`} disabled={busy} onClick={() => fetch("/api/stammtisch/exchange/tutors", { method: "DELETE" }).then(() => window.location.reload())}>{t.stop}</button>
    </section>
  );
}
