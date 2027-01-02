"use client";

import { useSyncExternalStore } from "react";
import { createBrowserStore, useBrowserStore } from "@/lib/browser/store";
import { readIntent, type Intent } from "@/lib/domain/chat/intent";
import { focusStore } from "@/lib/browser/focus-store";
import { profileStore } from "../profile/profile-store";
import { bridgeLevelStore } from "../shared/use-meaning";
import { difficultyStore } from "@/lib/browser/practice-stores";
import { levelOfDifficulty } from "@/lib/domain/chat/level";
import type { CorrectionStyle } from "@/lib/domain/profile/preferences";
import { explainFor } from "@/lib/domain/chat/explain";
import type { Locale } from "@/lib/i18n/locales";

/**
 * Translate or talk, and which free model answers — the two choices the chat
 * now puts one tap away (`lib/domain/chat/intent.ts` for why).
 *
 * One small store rather than props threaded through every surface: the dock,
 * the full chat and the home card all send through `transports.ts`, which
 * reads it at the moment of sending, and every switch that shows it
 * subscribes here. Pick Translate in the dock and the full chat opens on
 * Translate too.
 *
 * Declared on the privacy page (`chatPrefs`).
 */
export type ChatPrefs = {
  intent: Intent;
  /** A free model id from `/api/model/free`, or "" for the deployment's own order. */
  model: string;
};

const DEFAULT: ChatPrefs = { intent: "talk", model: "" };

const store = createBrowserStore<ChatPrefs>("heidi.chat.prefs.v1", (raw) => {
  try {
    const parsed = JSON.parse(raw) as Partial<ChatPrefs> | null;
    return {
      intent: readIntent(parsed?.intent),
      model: typeof parsed?.model === "string" ? parsed.model.slice(0, 200) : "",
    };
  } catch {
    return null;
  }
});

/** What the next message is sent with. */
export function readChatPrefs(): ChatPrefs {
  return store.read() ?? DEFAULT;
}

export function setChatPrefs(next: Partial<ChatPrefs>): void {
  store.write({ ...readChatPrefs(), ...next });
}

export function useChatPrefs(): ChatPrefs {
  return useBrowserStore(store) ?? DEFAULT;
}

/** The fields every chat request carries. */
export function prefsPayload(): { intent: Intent; prefer?: string } {
  const prefs = readChatPrefs();
  return prefs.model ? { intent: prefs.intent, prefer: prefs.model } : { intent: prefs.intent };
}

/**
 * A few lines of the learner's profile, for a learner who switched «Im Chat»
 * on in the profile (`lib/domain/chat/learner.ts`): the reasons, the chosen
 * situations and the German level, read at the moment of sending. Nothing at
 * all while the switch is off, which is where it starts.
 */
export function learnerPayload(): { learner?: { reasons: string[]; situations: string[]; bridge: string | null } } {
  const record = profileStore.read();
  if (record?.chat !== true) return {};
  return { learner: { reasons: record.reasons ?? [], situations: focusStore.read()?.scenes ?? [], bridge: bridgeLevelStore.read() } };
}

/**
 * The learner's level for Heidi's sentences, from the practice «how hard»
 * setting. It is a style setting, not profile data, so it goes with every
 * message whether or not «Im Chat» is on. Nothing set yet: beginner.
 */
export function levelPayload(): { level: string; correctionStyle?: CorrectionStyle } {
  // How the learner wants to be corrected (L07, `profile/preferences.ts`), the same kind of
  // style setting: it goes with every message too. Absent: the default, corrections inline.
  const correctionStyle = profileStore.read()?.correctionStyle;
  return { level: levelOfDifficulty(difficultyStore.read()), ...(correctionStyle ? { correctionStyle } : {}) };
}

/**
 * The language Heidi explains in (`lib/domain/chat/explain.ts`): the page's,
 * for somebody whose profile says they follow little of the variety. Like
 * the level, a style setting sent with every message. Otherwise nothing is
 * sent, and Heidi explains in the variety.
 */
export function explainPayload(locale: Locale): { explain?: string } {
  const explain = explainFor(profileStore.read(), locale);
  return explain ? { explain } : {};
}

/**
 * The model that wrote the last answer on this page, so the chip can name
 * who actually answered even on Automatic. Memory only: it is a fact about
 * this page's last turn, not a preference, and is not stored.
 */
let lastServed = "";
const servedListeners = new Set<() => void>();

export function noteServed(model: string): void {
  // A local decision question did not call a provider or change the chosen model.
  if (!model || model === "unknown" || model === "clarification" || model === lastServed) return;
  lastServed = model;
  for (const l of servedListeners) l();
}

/**
 * Heidi asked the reader something although the switch stood on Translate (the
 * holiday card): their answer is for her, so the switch follows to Auto.
 */
export function followQuestion(answer: { task?: string } | null | undefined): void {
  if (answer?.task === "clarify-reply" && readChatPrefs().intent === "translate") setChatPrefs({ intent: "talk" });
}

export function useLastServed(): string {
  return useSyncExternalStore(
    (l) => {
      servedListeners.add(l);
      return () => servedListeners.delete(l);
    },
    () => lastServed,
    () => "",
  );
}

/** A model id as a person reads it: «meta-llama/llama-3.3-70b-instruct:free» → «llama-3.3-70b-instruct». */
export function shortModel(id: string): string {
  return id.split("/").pop()?.replace(/:free$/, "") ?? id;
}
