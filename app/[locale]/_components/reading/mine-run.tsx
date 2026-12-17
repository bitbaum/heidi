"use client";

import { useSearchParams } from "next/navigation";
import { mineStore } from "@/lib/browser/reading-store";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import type { ExerciseWords } from "../exercises/words";
import { SessionFrame } from "../session/frame";
import { CloseLink } from "../session/links";
import { mineShown } from "./mine-kit";
import { useDisplay } from "../course/use-display";
import type { ShelfRow } from "./reading-kit";
import { ReadingRun } from "./reading-run";

/** The text `?id=` names, from this browser's kept texts, read as any text is read. */
export function MineRun(props: {
  shelf: readonly ShelfRow[];
  t: Dictionary["reading"];
  sessionT: Dictionary["session"];
  words: ExerciseWords;
  locale: Locale;
  listHref: string;
  situationsHref: string;
}) {
  const id = useSearchParams().get("id");
  const ready = useStorageReady();
  const mine = useBrowserStore(mineStore);
  const text = mine?.find((m) => m.id === id);
  const display = useDisplay();

  if (!ready) return <SessionFrame t={props.sessionT} closeHref={props.listHref} />;
  if (!text) {
    return (
      <SessionFrame t={props.sessionT} closeHref={props.listHref} scrollKey="gone">
        <p className="mb-0 max-w-measure text-lead leading-relaxed text-fg-secondary">{props.t.forYou.gone}</p>
        <CloseLink href={props.listHref} className="mt-6 inline-flex min-h-11 items-center font-medium text-link underline underline-offset-4">
          {props.t.ending.toList}
        </CloseLink>
      </SessionFrame>
    );
  }
  return <ReadingRun key={text.id} text={mineShown(text, props.t, props.locale, display.tag)} {...props} />;
}
