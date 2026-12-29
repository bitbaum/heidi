"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { prepareStore } from "@/lib/browser/prepare-store";
import { focusStore } from "@/lib/browser/focus-store";
import { focusOf } from "@/lib/domain/practice/focus";
import type { LearningPath } from "@/lib/domain/paths/path";
import { IMMEDIATE_GOALS, type ImmediateGoal } from "@/lib/domain/paths/placement";
import {
  TEXT_MAX,
  goalsFrom,
  prepareEvent,
  reflectionDue,
  replaceNote,
  withNote,
  withReflection,
  withoutNote,
  type Activity,
  type PrepareNote,
  type SceneWords,
} from "@/lib/domain/prepare/prepare";
import { TextField } from "../shared/text-field";
import { SessionLink } from "../session/links";
import { SCENE_ACTION } from "../shared/scene";

const LINK = "inline-flex min-h-11 items-center underline";

/**
 * Prepare for something coming up, and say afterwards how it went (L09).
 *
 * Everything here runs in the browser: the match, the activity, the notes.
 * A note is written only when «keep» is ticked; untick it and the same help
 * appears and nothing is stored. The chat is one link away and is the only
 * place a model answers, on the learner's own message.
 */
export function PreparePanel({ locale, t, kinds, micT, scenes, titles, paths, rolePlays }: {
  locale: Locale;
  t: Dictionary["prepare"];
  kinds: Dictionary["placement"]["goal"]["options"];
  micT: Dictionary["chat"];
  scenes: readonly SceneWords[];
  titles: Readonly<Record<string, string>>;
  paths: readonly LearningPath[];
  rolePlays: readonly string[];
}) {
  const ready = useStorageReady();
  const record = useBrowserStore(prepareStore);
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [kind, setKind] = useState<ImmediateGoal | null>(null);
  const [keep, setKeep] = useState(true);
  const [result, setResult] = useState<{ activity: Activity; kept: boolean } | null>(null);
  const [now] = useState(() => new Date());
  const index = { scenes, paths, rolePlays: new Set(rolePlays) };

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!text.trim() && !kind) return;
    const { activity, note } = prepareEvent({ text, date, kind }, index, { keep });
    if (note) prepareStore.write(withNote(prepareStore.read(), note));
    setResult({ activity, kept: note !== null });
  };

  return (
    <div className="grid grid-cols-safe gap-10">
      <form onSubmit={submit} className="min-w-0 max-w-measure">
        <TextField
          micT={micT}
          locale={locale}
          label={t.describe}
          placeholder={t.describeHint}
          multiline
          rows={3}
          maxLength={TEXT_MAX}
          value={text}
          onValueChange={setText}
        />
        <fieldset className="mt-5 min-w-0">
          <legend className="text-base font-medium">{t.kind}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {IMMEDIATE_GOALS.map((goal) => (
              <button key={goal} type="button" aria-pressed={kind === goal} onClick={() => setKind(kind === goal ? null : goal)} className="choice min-h-11 px-3 text-base">
                {kinds[goal]}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="mt-5 flex min-w-0 flex-col gap-1 text-base font-medium">
          {t.date}
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="min-h-11 max-w-full rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal" />
        </label>
        <label className="mt-5 flex min-w-0 items-start gap-3 text-base">
          <input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} className="mt-1 size-5 shrink-0" />
          <span className="min-w-0">
            <span className="font-medium">{t.keep}</span>
            <span className="block text-sm text-fg-secondary">{t.keepHelp}</span>
          </span>
        </label>
        <button type="submit" className={`${SCENE_ACTION} mt-6`}>{t.submit}</button>
      </form>

      {result && (
        <section aria-labelledby="prepare-activity" aria-live="polite" className="min-w-0 border-t border-border-subtle pt-6">
          <h2 id="prepare-activity" className="font-heading text-xl font-semibold">{t.activityTitle}</h2>
          <p className="mt-1 text-sm text-fg-secondary">{result.kept ? t.kept : t.notKept}</p>
          <ActivityView activity={result.activity} t={t} locale={locale} titles={titles} />
        </section>
      )}

      {ready && record && record.notes.length > 0 && (
        <section aria-labelledby="prepare-notes" className="min-w-0 border-t border-border-subtle pt-6">
          <h2 id="prepare-notes" className="font-heading text-xl font-semibold">{t.savedTitle}</h2>
          <ul className="mt-3 divide-y divide-border-subtle">
            {record.notes.map((note) => (
              <NoteView key={note.id} note={note} now={now} t={t} locale={locale} micT={micT} titles={titles} scenes={scenes} paths={paths} kinds={kinds} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ActivityView({ activity, t, locale, titles }: { activity: Activity; t: Dictionary["prepare"]; locale: Locale; titles: Readonly<Record<string, string>> }) {
  return (
    <>
      {activity.letter && (
        <p className="mt-3 text-base">{t.letter} <Link href={href(locale, "chat")} prefetch={false} className="underline">{t.talk}</Link></p>
      )}
      {activity.steps.length === 0 ? (
        <p className="mt-3 text-base">
          {t.none}{" "}
          <Link href={href(locale, "situations")} className="underline">{t.allSituations}</Link>
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-border-subtle">
          {activity.steps.map(({ scene, rolePlay }, index) => (
            <li key={scene} className="min-w-0 py-3">
              <h3 className="font-medium">{index + 1} · {titles[scene] ?? scene}</h3>
              <div className="flex flex-wrap gap-x-4">
                <Link href={href(locale, "situations/" + scene)} className={LINK}>{t.study}</Link>
                <SessionLink scope={{ kind: "scene", id: scene }} locale={locale} className={LINK}>{t.practise}</SessionLink>
                {rolePlay ? (
                  <Link href={href(locale, "chat") + "?lesson=" + encodeURIComponent(scene)} prefetch={false} className={LINK}>{t.rolePlay}</Link>
                ) : (
                  <Link href={href(locale, "situations/" + scene + "/run")} className={LINK}>{t.run}</Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-3 text-sm text-fg-secondary">
        <Link href={href(locale, "chat")} prefetch={false} className="underline">{t.talk}</Link> {t.talkNote}
      </p>
    </>
  );
}

function NoteView({ note, now, t, locale, micT, titles, scenes, paths, kinds }: {
  note: PrepareNote;
  now: Date;
  t: Dictionary["prepare"];
  locale: Locale;
  micT: Dictionary["chat"];
  titles: Readonly<Record<string, string>>;
  scenes: readonly SceneWords[];
  paths: readonly LearningPath[];
  kinds: Dictionary["placement"]["goal"]["options"];
}) {
  const [understood, setUnderstood] = useState("");
  const [needed, setNeeded] = useState("");
  const due = reflectionDue(note, now);
  const names = (ids: readonly string[]) => ids.map((id) => titles[id] ?? id).join(", ");

  const makeGoals = () => {
    const { note: next, goals } = goalsFrom(note, scenes, paths);
    prepareStore.write(replaceNote(prepareStore.read(), next));
    if (goals.length === 0) return;
    const chosen = focusStore.read()?.scenes ?? [];
    focusStore.write(focusOf([...chosen, ...goals.filter((id) => !chosen.includes(id))]));
  };

  return (
    <li className="min-w-0 py-4">
      <p className="text-sm text-fg-secondary">
        {[note.date ? fill(t.on, { date: note.date }) : null, note.kind ? kinds[note.kind] : null].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-1 wrap-anywhere text-base">{note.text}</p>
      {note.scenes.length > 0 && <p className="mt-1 text-sm text-fg-secondary">{names(note.scenes)}</p>}

      {due && (
        <form
          className="mt-4 grid grid-cols-safe gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!understood.trim() && !needed.trim()) return;
            prepareStore.write(replaceNote(prepareStore.read(), withReflection(note, understood, needed)));
          }}
        >
          <h3 className="font-medium">{t.reflectTitle}</h3>
          <TextField micT={micT} locale={locale} label={t.understood} multiline rows={2} maxLength={TEXT_MAX} value={understood} onValueChange={setUnderstood} />
          <TextField micT={micT} locale={locale} label={t.needed} multiline rows={2} maxLength={TEXT_MAX} value={needed} onValueChange={setNeeded} />
          <button type="submit" className="inline-flex min-h-11 w-fit items-center rounded-control border border-border-strong px-4">{t.saveReflection}</button>
        </form>
      )}

      {note.reflection && (
        <div className="mt-3">
          <p className="text-sm text-fg-secondary">{t.reflected}</p>
          {note.reflection.understood && <p className="mt-1 wrap-anywhere text-base"><span className="font-medium">{t.understood}</span> {note.reflection.understood}</p>}
          {note.reflection.needed && <p className="mt-1 wrap-anywhere text-base"><span className="font-medium">{t.needed}</span> {note.reflection.needed}</p>}
          {note.goals === undefined ? (
            note.reflection.needed && (
              <div className="mt-2">
                <button type="button" onClick={makeGoals} className={LINK}>{t.makeGoals}</button>
                <p className="text-sm text-fg-secondary">{t.makeGoalsHelp}</p>
              </div>
            )
          ) : (
            <p className="mt-2 text-sm">{note.goals.length > 0 ? fill(t.goalsAdded, { scenes: names(note.goals) }) : t.goalsNone}</p>
          )}
        </div>
      )}

      <button type="button" onClick={() => prepareStore.write(withoutNote(prepareStore.read(), note.id))} className={`${LINK} text-sm`}>
        {t.delete}
      </button>
    </li>
  );
}
