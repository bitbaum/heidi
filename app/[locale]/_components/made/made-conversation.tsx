"use client";

import Link from "next/link";
import { useState } from "react";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { withPassed } from "@/lib/domain/lessons/lesson";
import { decodeMadeScene, withMade, type MadeScene } from "@/lib/domain/made/made";
import type { Glossary } from "@/lib/domain/meaning/meaning";
import { startLevelOf } from "@/lib/domain/profile/profile";
import type { RunScene } from "@/lib/domain/situations/scene";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { useByok } from "../byok/use-byok";
import { shortModel } from "../chat/chat-prefs";
import { useDisplay } from "../course/use-display";
import type { ExerciseWords } from "../exercises/words";
import { profileStore } from "../profile/profile-store";
import { GlossSeed, MeaningGate } from "../shared/meaning";
import { Shell } from "../shell/page-shell";
import { SituationRun } from "../situations/run/situation-run";
import type { SituationKit } from "../situations/situation-kit";
import { CapNotice } from "../teaser/cap-notice";

type Step =
  | { kind: "open" }
  | { kind: "busy" }
  | { kind: "stopped"; why: "guest" | "plan" | "refused" | "failed" }
  | { kind: "run"; run: RunScene; glosses: Glossary | null };

const PRIMARY = "inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90 disabled:opacity-60 sm:w-auto";
const QUIET = "inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4";

const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

/**
 * ONE CONVERSATION OF THE LEARNER'S OWN PATH, from its opener to its run.
 *
 * Opened for the first time it is a title and what happens; one press writes
 * it, and it stays theirs. Then the opener shows the words of their work it
 * uses and WHICH AI WROTE IT, said plainly and before the first line: nobody
 * has checked these sentences. The run is the one every situation has
 * (`situation-run.tsx`); its end leads back to the path, where this lesson is
 * then done.
 */
export function MadeConversation({ id, locale, t, caps, meaningT, kit, words, sessionT, speakingT, freshT }: {
  id: string;
  locale: Locale;
  t: Dictionary["learningPath"]["made"];
  caps: Dictionary["teaser"];
  meaningT: Dictionary["meaning"];
  kit: SituationKit;
  words: ExerciseWords;
  sessionT: Dictionary["session"];
  speakingT: Dictionary["speaking"];
  freshT: Dictionary["learning"]["resume"];
}) {
  const ready = useStorageReady();
  const profile = useBrowserStore(profileStore);
  const byok = useByok();
  const display = useDisplay();
  const [step, setStep] = useState<Step>({ kind: "open" });
  const pathHref = href(locale, "practice/path");
  const scene = profile?.made?.find((s) => s.id === id);

  if (!ready) return <div className="min-h-dvh" aria-hidden="true" />;
  if (!scene) {
    return (
      <Shell>
        <div className="max-w-2xl py-10" data-made="missing">
          <p className="m-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.missing}</p>
          <Link href={pathHref} className={`${PRIMARY} mt-5`}>{t.toPath}</Link>
        </div>
      </Shell>
    );
  }

  const open = async (written: MadeScene) => {
    const reply = await post("/api/made/run", { scene: written });
    if (!reply.ok) throw new Error("run");
    const made = (await reply.json()) as { run: RunScene; glosses: Glossary | null };
    setStep({ kind: "run", ...made });
  };
  const start = async () => {
    setStep({ kind: "busy" });
    try {
      await open(scene);
    } catch {
      setStep({ kind: "stopped", why: "failed" });
    }
  };
  const write = async () => {
    setStep({ kind: "busy" });
    try {
      const reply = await post("/api/made/scene", { scene, start: startLevelOf(profile), byok: byok.config });
      const said = (await reply.json().catch(() => null)) as { ok?: boolean; scene?: unknown; reason?: string } | null;
      const written = said?.ok ? decodeMadeScene(said.scene) : null;
      if (written?.written && written.id === id) {
        profileStore.write(withMade(profileStore.read() ?? { at: new Date().toISOString() }, [written]));
        setStep({ kind: "open" });
        return;
      }
      const why = said?.reason;
      setStep({ kind: "stopped", why: why === "guest" || why === "plan" || why === "refused" ? why : "failed" });
    } catch {
      setStep({ kind: "stopped", why: "failed" });
    }
  };

  if (step.kind === "run") {
    return (
      <GlossSeed glosses={step.glosses}>
        <MeaningGate t={meaningT}>
          <SituationRun
            scene={step.run}
            kit={{ ...kit, titles: { ...kit.titles, [id]: scene.title } }}
            words={words}
            sessionT={sessionT}
            speakingT={speakingT}
            closeHref={pathHref}
            onEnded={() => {
              const record = profileStore.read();
              profileStore.write({ ...record, lessonsPassed: withPassed(record?.lessonsPassed, id, new Date()), at: new Date().toISOString() });
            }}
            lesson={{ href: pathHref, label: t.toPath }}
            freshT={freshT}
          />
        </MeaningGate>
      </GlossSeed>
    );
  }

  const { written } = scene;
  const busy = step.kind === "busy";
  // The title and the meanings are in the language they read when it was made.
  const lang = scene.locale === locale ? undefined : scene.locale;
  return (
    <Shell>
      <section className="max-w-2xl py-8" data-made={written ? "written" : "planned"}>
        <Link href={pathHref} className={QUIET}><span aria-hidden="true" className="me-1">←</span> {t.toPath}</Link>
        <p className="mb-0 mt-4 text-sm font-medium text-fg-secondary">{t.kicker}</p>
        <h1 className="headline mt-1 text-title" lang={lang}>{scene.title}</h1>
        <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary" lang={lang}>{scene.about}</p>

        {written && written.words.length > 0 && (
          <div className="mt-6" data-made-words>
            <h2 className="m-0 text-sm font-medium text-fg-secondary">{t.words}</h2>
            <dl className="m-0 mt-2 divide-y divide-border-subtle border-y border-border-subtle">
              {written.words.map((word) => (
                <div key={word.word} className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-0.5 py-2.5">
                  <dt lang={display.tag} dir={display.dir} className="min-w-0 wrap-anywhere font-heading text-base font-semibold text-dialect">{word.word}</dt>
                  <dd lang={lang} className="m-0 min-w-0 wrap-anywhere text-base text-fg-secondary">{word.means}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <button type="button" disabled={busy} onClick={() => void (written ? start() : write())} className={`${PRIMARY} mt-6`} data-made-go>
          {busy ? (written ? t.opening : t.writing) : written ? t.start : t.write}
        </button>
        {!written && <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary" role="status">{busy ? t.wait : t.writeHint}</p>}
        {step.kind === "stopped" && (step.why === "guest"
          ? <CapNotice kind="guest" t={caps} locale={locale} />
          : step.why === "plan"
            ? <CapNotice kind="daily" t={caps} locale={locale} body={t.planSpent} />
            : <p role="alert" className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-primary" data-made-stopped={step.why}>{step.why === "refused" ? t.refused : t.failed}</p>)}
        {written && (
          <p className="mb-0 mt-5 max-w-measure text-sm leading-relaxed text-fg-secondary" data-made-by>
            {fill(t.by, { model: shortModel(written.model) })} {t.check}{" "}
            <button type="button" disabled={busy} onClick={() => void write()} className="font-medium text-fg-primary underline underline-offset-4">{t.again}</button>
          </p>
        )}
      </section>
    </Shell>
  );
}
