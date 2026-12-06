"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { AVATARS, CITY_MAX, LANGS, MAX_LANGS, type Avatar, type Lang, type Learned, type LearnLevel, type Spoken } from "@/lib/domain/exchange/languages";
import type { Home } from "@/lib/domain/exchange/service";
import { Shell } from "../../shell/page-shell";
import { send } from "../api";
import { ExchangeMessenger } from "./messenger";
import { langName } from "./names";

type Words = Dictionary["stammtisch"]["exchange"];

const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
const FIELD = "min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary";

const errorOf = (t: Words, code: string) => (t.errors as Record<string, string>)[code] ?? t.errors.network;

/**
 * Language exchange. Without a profile: the opt-in form (off until switched
 * on). With one: the messenger (`messenger.tsx`), which is the list of
 * conversations, the open conversation, the partners and the profile.
 * Everything shown of another person is what they chose to show: a handle,
 * an emoji, a city, their languages.
 */
export function Exchange({
  t,
  chatT,
  locale,
  dialect,
  tutors,
  conversationId = null,
  header,
  legal,
}: {
  t: Dictionary["stammtisch"];
  chatT: Dictionary["chat"];
  locale: Locale;
  dialect: string;
  tutors: boolean;
  /** The conversation the address names, if it names one. */
  conversationId?: string | null;
  /** The page's heading: drawn above the form, not above the messenger (which is the whole screen). */
  header: ReactNode;
  /** The legal adviser's lines and links: under the form, and in the profile sheet of the messenger. */
  legal: ReactNode;
}) {
  const x = t.exchange;
  const [home, setHome] = useState<Home | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const name = (code: string) => langName(code, locale, dialect);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/stammtisch/exchange", { cache: "no-store" });
      // `error` here is a dictionary code (see errorOf), never a sentence to show.
      const parsed = (await response.json().catch(() => null)) as (Home & Partial<Record<"error", string>>) | null;
      if (response.ok && parsed) {
        setHome(parsed);
        setError(null);
      } else setError(errorOf(x, parsed?.error ?? "network"));
    } catch {
      setError(x.errors.network);
    }
  }, [x]);

  useEffect(() => {
    const first = async () => {
      await load();
    };
    void first();
  }, [load]);

  const page = (body: ReactNode) => (
    <Shell>
      {header}
      <div className="pb-12">
        {body}
        {legal}
      </div>
    </Shell>
  );

  if (!home) return page(<p role={error ? "alert" : "status"} className={error ? "font-medium text-danger" : "text-fg-secondary"}>{error ?? "…"}</p>);
  if (home.suspendedMs > 0) return page(<p className="max-w-measure text-base text-fg-primary">{x.errors.suspended}</p>);
  const profile = home.profile;
  if (!profile || editing) {
    return page(
      <ProfileForm
        t={x}
        name={name}
        initial={profile}
        onSaved={() => {
          setEditing(false);
          void load();
        }}
        onCancel={profile ? () => setEditing(false) : undefined}
      />,
    );
  }

  return (
    <ExchangeMessenger
      t={t}
      chatT={chatT}
      locale={locale}
      dialect={dialect}
      tutors={tutors}
      home={{ ...home, profile }}
      name={name}
      conversationId={conversationId}
      legal={legal}
      onReload={load}
      onEdit={() => setEditing(true)}
    />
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
