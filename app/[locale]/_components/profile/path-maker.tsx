"use client";

import { useId, useState } from "react";
import { useBrowserStore } from "@/lib/browser/store";
import { cleanPathTitle, moved, newOwnPathId, OWN_LESSONS_MAX, OWN_TITLE_MAX, type OwnPath } from "@/lib/domain/paths/own-path";
import { cleanNeed, draftByRules, NEED_MAX } from "@/lib/domain/paths/draft";
import { wordsOf } from "@/lib/domain/prepare/prepare";
import { startLevelOf } from "@/lib/domain/profile/profile";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { useByok } from "../byok/use-byok";
import { profileStore } from "./profile-store";
import type { MakerCatalog } from "./path-chooser";

const FIELD = "w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-4 text-base text-fg-primary placeholder:text-fg-muted";
const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90 disabled:opacity-60";
const QUIET = "inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4";
const ICON = "inline-flex size-11 shrink-0 items-center justify-center rounded-control text-fg-secondary hover:bg-surface-raised hover:text-fg-primary disabled:opacity-30";

/**
 * MAKING A PATH, IN TWO SCREENS. First one question in the learner's own
 * words; a free model (or, without one, the words themselves) picks from the
 * situations the course has. Then the list, which is theirs to change: up,
 * down, out, and anything else in. Nothing is kept before «save».
 */
export function PathMaker({ locale, t, catalog, path, onSave, onCancel, onDelete }: {
  locale: Locale;
  t: Dictionary["learningPath"]["own"];
  catalog: MakerCatalog;
  /** The path to change; absent for a new one. */
  path?: OwnPath;
  onSave: (path: Omit<OwnPath, "at">) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}) {
  const fieldId = useId();
  const start = startLevelOf(useBrowserStore(profileStore));
  const byok = useByok();
  const [need, setNeed] = useState("");
  const [title, setTitle] = useState(path?.title ?? "");
  const [lessons, setLessons] = useState<string[] | null>(path ? path.lessons.filter((id) => catalog.scenes.some((s) => s.id === id)) : null);
  const [by, setBy] = useState<"ai" | "rules" | "none" | null>(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const scenes = new Map(catalog.scenes.map((s) => [s.id, s]));

  const suggest = async () => {
    const wanted = cleanNeed(need);
    if (!wanted || busy) return;
    setBusy(true);
    let found: { lessons: string[]; by: "ai" | "rules" } = { lessons: draftByRules(wanted, catalog.scenes, start), by: "rules" };
    try {
      const res = await fetch("/api/paths/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ need: wanted, locale, start, byok: byok.config }),
      });
      if (res.ok) {
        const reply = (await res.json()) as { lessons?: unknown; by?: unknown };
        const known = Array.isArray(reply.lessons) ? reply.lessons.filter((id): id is string => typeof id === "string" && scenes.has(id)) : [];
        if (known.length > 0) found = { lessons: known, by: reply.by === "ai" ? "ai" : "rules" };
      }
    } catch {
      // Offline: the same list, matched here.
    }
    setLessons(found.lessons);
    setBy(found.lessons.length === 0 ? "none" : found.by);
    setTitle((now) => now || (cleanPathTitle(wanted) ?? ""));
    setBusy(false);
  };

  if (lessons === null) {
    return (
      <form
        className="max-w-2xl scroll-mt-anchor rounded-card border border-border-subtle bg-surface-card p-5"
        id="choose"
        data-path-maker="ask"
        onSubmit={(event) => { event.preventDefault(); void suggest(); }}
      >
        <label htmlFor={fieldId} className="block font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{t.ask}</label>
        <textarea id={fieldId} rows={3} maxLength={NEED_MAX} value={need} onChange={(event) => setNeed(event.target.value)} placeholder={t.example} className={`${FIELD} mt-4 py-3 leading-relaxed`} />
        <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary">{t.hint}</p>
        <button type="submit" disabled={busy || cleanNeed(need) === null} className={`${PRIMARY} mt-4 w-full sm:w-auto`} data-path-suggest>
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
          {by === "none" ? t.nothing : by === "ai" ? t.byAi : t.byRules}
        </p>
      )}

      {lessons.length > 0 && (
        <>
          <h3 className="mb-0 mt-6 text-sm font-medium text-fg-secondary">{t.order}</h3>
          <ol className="m-0 mt-2 list-none divide-y divide-border-subtle border-y border-border-subtle p-0">
            {lessons.map((id, index) => {
              const scene = scenes.get(id)!;
              return (
                <li key={id} className="flex min-w-0 items-center gap-1 py-2" data-path-lesson={id}>
                  <span aria-hidden="true" className="w-6 shrink-0 text-sm tabular-nums text-fg-muted">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium leading-snug text-fg-primary">{scene.title}</span>
                    {scene.level && <span className="block text-sm text-fg-muted">{catalog.levels[scene.level]}</span>}
                  </span>
                  <button type="button" disabled={index === 0} aria-label={fill(t.up, { title: scene.title })} onClick={() => setLessons(moved(lessons, id, -1))} className={ICON}><Glyph d="m6 14 6-6 6 6" /></button>
                  <button type="button" disabled={index === lessons.length - 1} aria-label={fill(t.down, { title: scene.title })} onClick={() => setLessons(moved(lessons, id, 1))} className={ICON}><Glyph d="m6 10 6 6 6-6" /></button>
                  <button type="button" aria-label={fill(t.remove, { title: scene.title })} onClick={() => setLessons(lessons.filter((l) => l !== id))} className={ICON}><Glyph d="M7 7l10 10M17 7 7 17" /></button>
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

      <button type="button" disabled={!name || lessons.length === 0} onClick={() => onSave({ id: path?.id ?? newOwnPathId(), title: name!, lessons })} className={`${PRIMARY} mt-6 w-full sm:w-auto`} data-path-save>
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
