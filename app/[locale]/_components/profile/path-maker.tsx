"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useBrowserStore } from "@/lib/browser/store";
import { cleanPathTitle, moved, newOwnPathId, OWN_LESSONS_MAX, OWN_TITLE_MAX, type OwnPath } from "@/lib/domain/paths/own-path";
import { cleanNeed, draftByRules } from "@/lib/domain/paths/draft";
import { decodeMade, isMadeId, type MadeScene } from "@/lib/domain/made/made";
import { cleanSource, hostOf, linksIn, SOURCE_MAX } from "@/lib/domain/made/source";
import { wordsOf } from "@/lib/domain/prepare/prepare";
import { startLevelOf } from "@/lib/domain/profile/profile";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { useByok } from "../byok/use-byok";
import { shortModel } from "../chat/chat-prefs";
import { TextField } from "../shared/text-field";
import { profileStore } from "./profile-store";
import type { MakerCatalog } from "./path-chooser";

const FIELD = "w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-4 text-base text-fg-primary placeholder:text-fg-muted";
const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90 disabled:opacity-60";
const QUIET = "inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4";
const ICON = "inline-flex size-11 shrink-0 items-center justify-center rounded-control text-fg-secondary hover:bg-surface-raised hover:text-fg-primary disabled:opacity-30";

/**
 * MAKING A PATH, IN TWO SCREENS. First one box for whatever somebody has: a
 * sentence, a job advertisement, a link to where they work. A model plans the
 * path (`made/plan.ts`): situations the course has, and ones only this
 * learner needs, written when they are opened. Without a model the words
 * themselves pick from the course. Then the list, which is theirs to change:
 * up, down, out, and anything else in. Nothing is kept before «save».
 */
export function PathMaker({ locale, t, madeT, micT, made: kept, handed, catalog, path, onSave, onCancel, onDelete }: {
  locale: Locale;
  t: Dictionary["learningPath"]["own"];
  madeT: Dictionary["learningPath"]["made"];
  micT: Dictionary["chat"];
  /** The conversations already written for this learner. */
  made: readonly MadeScene[];
  /** Text pasted elsewhere (the chat), to make the path from at once. */
  handed?: string;
  catalog: MakerCatalog;
  /** The path to change; absent for a new one. */
  path?: OwnPath;
  onSave: (path: Omit<OwnPath, "at">, made: readonly MadeScene[]) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}) {
  const fieldId = useId();
  const start = startLevelOf(useBrowserStore(profileStore));
  const byok = useByok();
  const [need, setNeed] = useState(handed ?? "");
  const [made, setMade] = useState<readonly MadeScene[]>(kept);
  const [title, setTitle] = useState(path?.title ?? "");
  const [lessons, setLessons] = useState<string[] | null>(path ? path.lessons.filter((id) => [...catalog.scenes, ...kept].some((s) => s.id === id)) : null);
  const [by, setBy] = useState<"ai" | "rules" | "none" | null>(null);
  const [model, setModel] = useState("");
  /** The site whose page could not be read. */
  const [unread, setUnread] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const scenes = new Map<string, { title: string; about: string; level?: 1 | 2 | 3 }>([...catalog.scenes, ...made].map((s) => [s.id, s]));

  const suggest = async () => {
    const wanted = cleanSource(need);
    if (!wanted || busy) return;
    setBusy(true);
    setUnread("");
    const words = cleanNeed(wanted) ?? "";
    let found: { lessons: string[]; by: "ai" | "rules" } = { lessons: draftByRules(words, catalog.scenes, start), by: "rules" };
    let name = cleanPathTitle(linksIn(wanted).map(hostOf)[0] ?? words);
    try {
      const res = await fetch("/api/paths/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ need: wanted, locale, start, byok: byok.config }),
      });
      if (res.ok) {
        const reply = (await res.json()) as { lessons?: unknown; made?: unknown; name?: unknown; model?: unknown; by?: unknown; unread?: unknown };
        const missed = Array.isArray(reply.unread) ? String(reply.unread[0] ?? "") : "";
        setUnread(missed);
        // A link alone that could not be read: the box stays, and says to paste the text.
        if (reply.by === "unread") {
          setBusy(false);
          return;
        }
        const fresh = decodeMade(reply.made) ?? [];
        const known = Array.isArray(reply.lessons) ? reply.lessons.filter((id): id is string => typeof id === "string" && (scenes.has(id) || fresh.some((s) => s.id === id))) : [];
        if (known.length > 0) found = { lessons: known, by: reply.by === "ai" ? "ai" : "rules" };
        if (fresh.length > 0) setMade([...fresh, ...kept]);
        if (typeof reply.model === "string") setModel(reply.model);
        name = cleanPathTitle(reply.name) ?? name;
      }
    } catch {
      // Offline: the same list, matched here.
    }
    setLessons(found.lessons);
    setBy(found.lessons.length === 0 ? "none" : found.by);
    setTitle((now) => now || (name ?? ""));
    setBusy(false);
  };
  // Handed over with one press already: the plan starts by itself.
  const begun = useRef(false);
  useEffect(() => {
    if (!handed || begun.current) return;
    begun.current = true;
    void suggest();
    // Once, for the text it was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (lessons === null) {
    return (
      <form
        className="max-w-2xl scroll-mt-anchor rounded-card border border-border-subtle bg-surface-card p-5"
        id="choose"
        data-path-maker="ask"
        onSubmit={(event) => { event.preventDefault(); void suggest(); }}
      >
        <h2 className="m-0 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{t.ask}</h2>
        <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.hint}</p>
        <TextField micT={micT} locale={locale} label={t.what} placeholder={t.example} multiline rows={5} maxLength={SOURCE_MAX} value={need} onValueChange={setNeed} className="mt-4" />
        {unread && <p role="alert" className="mb-0 mt-3 text-sm leading-relaxed text-fg-primary" data-path-unread>{fill(madeT.unread, { site: unread })}</p>}
        {busy && <p role="status" className="mb-0 mt-3 text-sm leading-relaxed text-fg-secondary">{t.workingLong}</p>}
        <button type="submit" disabled={busy || cleanSource(need) === null} className={`${PRIMARY} mt-4 w-full sm:w-auto`} data-path-suggest>
          {busy ? t.working : t.suggest}
        </button>
        <p className="mb-0 mt-2 flex flex-wrap gap-x-5">
          <button type="button" onClick={() => setLessons([])} className={QUIET} data-path-myself>{t.myself}</button>
          <button type="button" onClick={onCancel} className={QUIET}>{t.cancel}</button>
        </p>
      </form>
    );
  }

  const wanted = wordsOf(search).length > 0 ? search.toLowerCase().split(/\s+/).filter(Boolean) : search.trim() ? [search.trim().toLowerCase()] : [];
  const open = catalog.scenes.filter((s) => !lessons.includes(s.id) && wanted.every((w) => s.words.toLowerCase().includes(w)));
  const name = cleanPathTitle(title);
  const full = lessons.length >= OWN_LESSONS_MAX;

  return (
    <section className="max-w-2xl scroll-mt-anchor" id="choose" aria-label={t.yours} data-path-maker="edit">
      <label htmlFor={fieldId} className="block text-sm font-medium text-fg-secondary">{t.name}</label>
      <input id={fieldId} value={title} maxLength={OWN_TITLE_MAX} onChange={(event) => setTitle(event.target.value)} placeholder={t.example} className={`${FIELD} mt-1 min-h-12 font-heading font-semibold`} />
      {by && (
        <p role="status" className="mb-0 mt-3 text-sm leading-relaxed text-fg-secondary" data-path-drafted={by}>
          {by === "none" ? t.nothing : by === "ai" ? fill(t.byAi, { model: shortModel(model) }) : t.byRules}
        </p>
      )}
      {unread && <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary" data-path-unread>{fill(madeT.unread, { site: unread })}</p>}

      {lessons.length > 0 && (
        <>
          <h3 className="mb-0 mt-6 text-sm font-medium text-fg-secondary">{t.order}</h3>
          <ol className="m-0 mt-2 list-none divide-y divide-border-subtle border-y border-border-subtle p-0">
            {lessons.map((id, index) => {
              const scene = scenes.get(id)!;
              return (
                <li key={id} className="flex min-w-0 flex-wrap items-center gap-1 py-2" data-path-lesson={id}>
                  <span aria-hidden="true" className="w-6 shrink-0 text-sm tabular-nums text-fg-muted">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium leading-snug text-fg-primary">{scene.title}</span>
                    {scene.level && <span className="block text-sm text-fg-muted">{catalog.levels[scene.level]}</span>}
                  </span>
                  <button type="button" disabled={index === 0} aria-label={fill(t.up, { title: scene.title })} onClick={() => setLessons(moved(lessons, id, -1))} className={ICON}><Glyph d="m6 14 6-6 6 6" /></button>
                  <button type="button" disabled={index === lessons.length - 1} aria-label={fill(t.down, { title: scene.title })} onClick={() => setLessons(moved(lessons, id, 1))} className={ICON}><Glyph d="m6 10 6 6 6-6" /></button>
                  <button type="button" aria-label={fill(t.remove, { title: scene.title })} onClick={() => setLessons(lessons.filter((l) => l !== id))} className={ICON}><Glyph d="M7 7l10 10M17 7 7 17" /></button>
                  {/* Under the row, not beside the buttons: they left it half a phone's width. */}
                  {isMadeId(id) && (
                    <p className="m-0 w-full pb-1 ps-7 text-sm leading-snug text-fg-secondary" data-path-made>
                      <span className="font-medium text-fg-primary">{madeT.kicker}</span> · {scene.about}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}

      <details className="group mt-4" open={lessons.length === 0} data-path-add>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
          {t.add}
          <span aria-hidden="true" className="transition-transform group-open:rotate-180"><Glyph d="m6 9 6 6 6-6" /></span>
        </summary>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} aria-label={t.search} placeholder={t.search} className={`${FIELD} min-h-12`} />
        <div className="mt-2 max-h-96 overflow-y-auto overscroll-contain rounded-control border border-border-subtle px-4 pb-2">
          {open.length === 0 && <p className="mb-0 py-3 text-sm text-fg-secondary">{t.noMatch}</p>}
          {catalog.domains.map((domain) => {
            const rows = open.filter((s) => s.domain === domain.id);
            if (rows.length === 0) return null;
            return (
              <div key={domain.id}>
                <h4 className="mb-0 mt-4 text-sm font-medium text-fg-secondary">{domain.title}</h4>
                <ul className="m-0 list-none divide-y divide-border-subtle p-0">
                  {rows.map((scene) => (
                    <li key={scene.id}>
                      <button type="button" disabled={full} onClick={() => setLessons([...lessons, scene.id])} className="flex min-h-14 w-full min-w-0 items-center gap-3 py-2 text-left disabled:opacity-50" data-path-add-scene={scene.id}>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-medium leading-snug text-fg-primary">{scene.title}</span>
                          <span className="block text-sm leading-snug text-fg-secondary">{scene.about}</span>
                        </span>
                        <span aria-hidden="true" className="shrink-0 text-fg-secondary"><Glyph d="M12 6v12M6 12h12" /></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </details>

      <button type="button" disabled={!name || lessons.length === 0} onClick={() => onSave({ id: path?.id ?? newOwnPathId(), title: name!, lessons }, made.filter((s) => lessons.includes(s.id)))} className={`${PRIMARY} mt-6 w-full sm:w-auto`} data-path-save>
        {t.save}
      </button>
      <p className="mb-0 mt-2 flex flex-wrap gap-x-5">
        <button type="button" onClick={onCancel} className={QUIET}>{t.cancel}</button>
        {path && <button type="button" onClick={() => onDelete(path.id)} className={QUIET} data-path-delete>{t.delete}</button>}
      </p>
    </section>
  );
}

function Glyph({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
