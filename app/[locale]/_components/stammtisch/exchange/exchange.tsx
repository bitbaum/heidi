"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { AVATARS, CITY_MAX, LANGS, MAX_LANGS, type Avatar, type Lang, type Learned, type LearnLevel, type Spoken } from "@/lib/domain/exchange/languages";
import type { Home } from "@/lib/domain/exchange/service";
import { send } from "../api";
import { langName } from "./names";
import { ReportBox } from "./report-box";

type Words = Dictionary["stammtisch"]["exchange"];

const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
const FIELD = "min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary";

const errorOf = (t: Words, code: string) => (t.errors as Record<string, string>)[code] ?? t.errors.network;

/**
 * Language exchange: the profile (off until switched on), the partners who
 * suit me, and my conversations. Everything shown of another person is
 * what they chose to show: a handle, an emoji, a city, their languages.
 */
export function Exchange({ t, locale, dialect, tutors }: { t: Words; locale: Locale; dialect: string; tutors: boolean }) {
  const router = useRouter();
  const [home, setHome] = useState<Home | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [reporting, setReporting] = useState<{ name: string; profile: string } | null>(null);
  const [reported, setReported] = useState(false);
  const [busy, setBusy] = useState(false);
  const name = (code: string) => langName(code, locale, dialect);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/stammtisch/exchange", { cache: "no-store" });
      // `error` here is a dictionary code (see errorOf), never a sentence to show.
      const parsed = (await response.json().catch(() => null)) as (Home & Partial<Record<"error", string>>) | null;
      if (response.ok && parsed) {
        setHome(parsed);
        setError(null);
      } else setError(errorOf(t, parsed?.error ?? "network"));
    } catch {
      setError(t.errors.network);
    }
  }, [t]);

  useEffect(() => {
    const first = async () => {
      await load();
    };
    void first();
  }, [load]);

  async function visible(on: boolean) {
    setBusy(true);
    await fetch("/api/stammtisch/exchange/profile", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ visible: on }) }).catch(() => null);
    setBusy(false);
    void load();
  }

  async function erase() {
    if (!window.confirm(t.removeConfirm)) return;
    setBusy(true);
    await fetch("/api/stammtisch/exchange/profile", { method: "DELETE" }).catch(() => null);
    setBusy(false);
    void load();
  }

  async function write(to: string) {
    setBusy(true);
    setError(null);
    const got = await send<{ id: string }>("/api/stammtisch/exchange/conversations", { to });
    setBusy(false);
    if (got.ok) router.push(href(locale, `stammtisch/exchange/${got.body.id}`));
    else setError(errorOf(t, got.code));
  }

  if (!home) return <p role={error ? "alert" : "status"} className={error ? "font-medium text-danger" : "text-fg-secondary"}>{error ?? "…"}</p>;
  if (home.suspendedMs > 0) return <p className="max-w-measure text-base text-fg-primary">{t.errors.suspended}</p>;
  if (!home.profile || editing) {
    return (
      <ProfileForm
        t={t}
        name={name}
        initial={home.profile}
        onSaved={() => {
          setEditing(false);
          void load();
        }}
        onCancel={home.profile ? () => setEditing(false) : undefined}
      />
    );
  }

  const p = home.profile;
  return (
    <div className="flex min-w-0 max-w-2xl flex-col gap-8" data-exchange-home>
      <section className="flex min-w-0 flex-col gap-3 rounded-control border border-border-subtle bg-surface-raised p-5" data-exchange-me>
        <p className="mb-0 flex min-w-0 items-center gap-3 font-heading text-xl font-semibold text-fg-primary">
          <span aria-hidden="true" className="text-3xl">{p.avatar}</span>
          <span className="min-w-0 wrap-anywhere">{p.handle}</span>
        </p>
        <p className="mb-0 text-sm text-fg-secondary">{p.visible ? t.shown : t.hidden}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={QUIET} onClick={() => setEditing(true)}>{t.edit}</button>
          <button type="button" className={QUIET} disabled={busy} onClick={() => visible(!p.visible)}>{p.visible ? t.hide : t.show}</button>
          <button type="button" className={`${QUIET} text-danger`} disabled={busy} onClick={erase}>{t.erase}</button>
        </div>
      </section>

      {error && <p role="alert" className="mb-0 font-medium text-danger">{error}</p>}
      {reported && <p role="status" className="mb-0 text-fg-secondary">{t.reported}</p>}
      {reporting && (
        <ReportBox
          t={t}
          name={reporting.name}
          profile={reporting.profile}
          onCancel={() => setReporting(null)}
          onDone={() => {
            setReporting(null);
            setReported(true);
            void load();
          }}
        />
      )}

      {p.visible && (
        <section aria-labelledby="ex-partners" className="flex min-w-0 flex-col gap-3">
          <h2 id="ex-partners" className="mb-0 font-heading text-xl font-semibold text-fg-primary">{t.partnersTitle}</h2>
          <p className="mb-0 text-sm text-fg-secondary">{fill(t.left, { n: String(home.left) })}</p>
          {home.partners.length === 0 ? (
            <p className="mb-0 text-fg-secondary">{t.partnersNone}</p>
          ) : (
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-exchange-partners>
              {home.partners.map((m) => (
                <li key={m.publicId} className="flex min-w-0 flex-col gap-2 py-4">
                  <p className="mb-0 flex min-w-0 items-center gap-3 font-medium text-fg-primary">
                    <span aria-hidden="true" className="text-2xl">{m.avatar}</span>
                    <span className="min-w-0 wrap-anywhere">{m.handle}{m.city ? ` · ${m.city}` : ""}</span>
                  </p>
                  {m.mutual && <p className="mb-0 text-sm font-medium text-accent">{t.mutual}</p>}
                  <p className="mb-0 text-sm text-fg-secondary">{fill(t.speaksLine, { langs: m.speaks.map((s) => name(s.lang)).join(", ") })}</p>
                  <p className="mb-0 text-sm text-fg-secondary">{fill(t.learnsLine, { langs: m.learns.map((l) => name(l.lang)).join(", ") })}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <button type="button" className={QUIET} disabled={busy} onClick={() => write(m.publicId)}>{t.write}</button>
                    <button type="button" className={LINK} onClick={() => { setReported(false); setReporting({ name: m.handle, profile: m.publicId }); }}>{fill(t.report, { name: m.handle })}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section aria-labelledby="ex-conversations" className="flex min-w-0 flex-col gap-3">
        <h2 id="ex-conversations" className="mb-0 font-heading text-xl font-semibold text-fg-primary">{t.conversationsTitle}</h2>
        {home.conversations.length === 0 ? (
          <p className="mb-0 text-fg-secondary">{t.conversationsNone}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-1 p-0" data-exchange-conversations>
            {home.conversations.map((c) => (
              <li key={c.id} className="min-w-0">
                <Link href={href(locale, `stammtisch/exchange/${c.id}`)} className={`${LINK} min-w-0 gap-2`}>
                  <span aria-hidden="true">{c.other.avatar}</span>
                  <span className="min-w-0 wrap-anywhere">{c.other.handle}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {tutors && <Link href={href(locale, "stammtisch/tutors")} className={LINK}>{t.tutorsLink}</Link>}
    </div>
  );
}

/** The opt-in, and later the same form to change it. The date of birth and the statement come first. */
function ProfileForm({
  t,
  name,
  initial,
  onSaved,
  onCancel,
}: {
  t: Words;
  name: (code: string) => string;
  initial: Home["profile"];
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const [born, setBorn] = useState("");
  const [adult, setAdult] = useState(false);
  const [handle, setHandle] = useState(initial?.handle ?? "");
  const [avatar, setAvatar] = useState<Avatar>(initial?.avatar ?? AVATARS[0]);
  const [city, setCity] = useState(initial?.city ?? "");
  const [speaks, setSpeaks] = useState<Spoken[]>(initial?.speaks ?? [{ lang: "de", level: "fluent" }]);
  const [learns, setLearns] = useState<Learned[]>(initial?.learns ?? [{ lang: LANGS[0], level: 1 }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const got = await send("/api/stammtisch/exchange/profile", { born, adult, handle, avatar, city: city.trim() || null, speaks, learns });
    setBusy(false);
    if (got.ok) onSaved();
    else setError(errorOf(t, got.code));
  }

  const unused = (taken: readonly { lang: Lang }[]) => LANGS.find((l) => !taken.some((x) => x.lang === l));

  return (
    <form onSubmit={save} className="flex min-w-0 max-w-2xl flex-col gap-6" data-exchange-form>
      <div>
        <h2 className="mb-2 font-heading text-xl font-semibold text-fg-primary">{t.joinTitle}</h2>
        <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.joinLead}</p>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
        {t.born}
        <input type="date" required className={FIELD} value={born} onChange={(e) => setBorn(e.target.value)} />
        <span className="font-normal text-fg-secondary">{t.bornHint}</span>
      </label>
      <label className="flex min-h-11 items-start gap-3 text-base text-fg-primary">
        <input type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
        <span className="min-w-0">{t.adult}</span>
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
        {t.handle}
        <input className={FIELD} required maxLength={40} value={handle} onChange={(e) => setHandle(e.target.value)} />
      </label>

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 p-0 text-sm font-medium text-fg-primary">{t.avatar}</legend>
        <p className="mb-2 mt-0 text-sm text-fg-secondary">{t.avatarHint}</p>
        <div className="flex flex-wrap gap-2">
          {AVATARS.map((a) => (
            <button key={a} type="button" aria-pressed={avatar === a} className={`inline-flex h-11 w-11 items-center justify-center rounded-control border text-2xl ${avatar === a ? "border-accent bg-accent-tint" : "border-border-subtle"}`} onClick={() => setAvatar(a)}>
              {a}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
        {t.city}
        <input className={FIELD} maxLength={CITY_MAX} value={city} onChange={(e) => setCity(e.target.value)} />
      </label>

      <LangList
        legend={t.speaks}
        items={speaks}
        name={name}
        levels={[["native", t.native], ["fluent", t.fluent]]}
        onChange={(i, item) => setSpeaks(speaks.map((s, j) => (j === i ? { lang: item.lang, level: item.level === "native" ? "native" : "fluent" } : s)))}
        onRemove={(i) => setSpeaks(speaks.filter((_, j) => j !== i))}
        onAdd={() => {
          const lang = unused(speaks);
          if (lang && speaks.length < MAX_LANGS) setSpeaks([...speaks, { lang, level: "fluent" }]);
        }}
        t={t}
      />
      <LangList
        legend={t.learns}
        items={learns}
        name={name}
        levels={[["1", t.learn1], ["2", t.learn2], ["3", t.learn3]]}
        onChange={(i, item) => setLearns(learns.map((s, j) => (j === i ? { lang: item.lang, level: (Number(item.level) || 1) as LearnLevel } : s)))}
        onRemove={(i) => setLearns(learns.filter((_, j) => j !== i))}
        onAdd={() => {
          const lang = unused(learns);
          if (lang && learns.length < MAX_LANGS) setLearns([...learns, { lang, level: 1 }]);
        }}
        t={t}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={PRIMARY} disabled={busy}>{initial ? t.update : t.save}</button>
        {onCancel && <button type="button" className={QUIET} onClick={onCancel}>{t.cancel}</button>}
      </div>
      {error && <p role="alert" className="mb-0 font-medium text-danger">{error}</p>}
    </form>
  );
}

function LangList({
  legend,
  items,
  name,
  levels,
  onChange,
  onRemove,
  onAdd,
  t,
}: {
  legend: string;
  items: readonly { lang: Lang; level: string | number }[];
  name: (code: string) => string;
  levels: readonly (readonly [string, string])[];
  onChange: (i: number, item: { lang: Lang; level: string }) => void;
  onRemove: (i: number) => void;
  onAdd: () => void;
  t: Words;
}) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-2 p-0 text-sm font-medium text-fg-primary">{legend}</legend>
      {items.map((item, i) => (
        <div key={i} className="grid-cols-safe grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <select aria-label={legend} className={FIELD} value={item.lang} onChange={(e) => onChange(i, { lang: e.target.value as Lang, level: String(item.level) })}>
            {LANGS.filter((l) => l === item.lang || !items.some((x) => x.lang === l)).map((l) => (
              <option key={l} value={l}>{name(l)}</option>
            ))}
          </select>
          <select aria-label={legend} className={FIELD} value={String(item.level)} onChange={(e) => onChange(i, { lang: item.lang, level: e.target.value })}>
            {levels.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <button type="button" className={QUIET} disabled={items.length <= 1} onClick={() => onRemove(i)}>{t.remove}</button>
        </div>
      ))}
      {items.length < MAX_LANGS && <button type="button" className={`${LINK} self-start`} onClick={onAdd}>{t.add}</button>}
    </fieldset>
  );
}
