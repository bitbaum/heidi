import { run } from "@/lib/db/run";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { allRecordings } from "@/lib/domain/review/recordings";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { sceneById } from "@/lib/situations/display";
import { DISPLAY } from "@/lib/variety/display";
import { DecideRecording } from "./decide-recording";

/**
 * Recordings native speakers sent: listen, then approve or decline.
 *
 * WHY A PERSON LISTENS. A recording is played to learners as "this is how it
 * is said". Nothing checks that by machine (§8: no recogniser writes this
 * variety), so the check is an ear: is it the line, is it audible, is it one
 * voice and no room. Until somebody has pressed «approve» the recording is
 * served to nobody else (`recordingAudio`).
 *
 * A take of a wording corrected since is marked: it says another sentence
 * than the line now reads, and approving it would not put it on the page
 * (`voicesOf`).
 */
export async function Recordings({ locale }: { locale: string }) {
  const w = operatorWords(locale).quality.recordings;
  const all = await allRecordings(run, ACTIVE_COURSE.id).catch(() => null);

  return (
    <div className="mb-8 max-w-measure" data-owner-recordings>
      <h2 className="kicker">{w.title}</h2>
      {!all ? (
        <p className="mb-0 mt-2 text-sm text-fg-muted">{w.failed}</p>
      ) : all.recordings.length === 0 ? (
        <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary">{w.none}</p>
      ) : (
        <>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-primary">{w.progress(all.speakers, all.recordings.length, all.waiting)}</p>
          <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.how}</p>
          <ul className="mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
            {all.recordings.map((r) => {
              const moved = sceneById(r.scene)?.phrases[r.line]?.target !== r.shown;
              return (
                <li key={r.id} className="min-w-0 py-4" data-recording-status={r.status}>
                  <p lang={DISPLAY.tag} dir={DISPLAY.dir} className="mb-0 wrap-anywhere font-heading text-base font-semibold leading-snug text-dialect">
                    {r.shown}
                  </p>
                  <p className="mb-0 mt-1 font-mono text-caption uppercase tracking-caps text-fg-muted">
                    {w.status[r.status]}
                    {r.origin ? ` · ${r.origin}` : ""} · {(r.durationMs / 1000).toFixed(1)} s
                  </p>
                  {moved && <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.moved}</p>}
                  <audio controls preload="none" src={`/api/review/recording/${r.id}`} className="mt-2 w-full max-w-sm" />
                  <DecideRecording id={r.id} status={r.status} approve={w.approve} reject={w.reject} />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
