"use client";

import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import { Chevron } from "../shell/app-rows";
import { sceneFormHref, sceneHref } from "../situations/scene-flow";

/** A situation talked through in the chat: opened with `/chat?lesson=<scene>` (`chat/scene-talk.ts` builds it on the server). */
export type SceneTalk = {
  scene: string;
  title: string;
  /** The role play in one or two sentences, and the language it is written in. */
  task: { text: string; lang: string };
  /** The learner's own first message: what «Begin» sends, visible in the thread. */
  opening: string;
  words: { begin: string; practise: string };
};

/** Which situation this conversation is about: the way back to it, and to its exercises. */
export function SceneTalkBar({ talk, locale }: { talk: SceneTalk; locale: Locale }) {
  return (
    <div data-scene-talk={talk.scene} className="flex min-w-0 shrink-0 items-center justify-between gap-3 border-b border-border-subtle px-3 sm:px-6">
      <Link href={sceneHref(locale, talk.scene)} className="inline-flex min-h-12 min-w-0 items-center gap-1.5 text-base font-medium text-fg-primary">
        <span aria-hidden="true" className="rotate-180">
          <Chevron />
        </span>
        <span className="truncate">{talk.title}</span>
      </Link>
      <Link href={sceneFormHref(locale, talk.scene, "practise")} prefetch={false} className="inline-flex min-h-12 shrink-0 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
        {talk.words.practise}
      </Link>
    </div>
  );
}

/** Before the first message: what is about to be played, and one button. */
export function SceneTalkStart({ talk, onBegin }: { talk: SceneTalk; onBegin: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4 text-left">
      <h1 className="font-heading text-2xl font-semibold tracking-display text-fg-primary">{talk.title}</h1>
      <p lang={talk.task.lang} className="mb-0 max-w-measure text-lead leading-relaxed text-fg-secondary">
        {talk.task.text}
      </p>
      <button type="button" onClick={onBegin} data-scene-talk-begin className="inline-flex min-h-14 w-full items-center justify-center rounded-control bg-action px-6 text-lg font-semibold text-on-action hover:opacity-90 sm:w-auto sm:min-w-64">
        {talk.words.begin}
      </button>
    </div>
  );
}
