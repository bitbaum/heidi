"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { currentCourse } from "@/lib/course/current";
import { profileOf, type Profile, type Reminders } from "@/lib/domain/profile/profile";
import { focusStore } from "@/lib/browser/focus-store";
import type { SituationDomain } from "../situations/my-situations";
import { difficultyStore } from "@/lib/browser/practice-stores";
import { syncSettingStore, useStreakView } from "../sync/sync-stores";
import { bridgeLevelStore, useBridgeLevel } from "../shared/use-meaning";
import { warmupStore } from "@/lib/browser/warmup-store";
import { profileStore } from "./profile-store";
import type { WarmupLadder } from "@/lib/domain/warmup/ladder";

/**
 * Everything the profile's screens need from the server pass, as one value:
 * the words, the situations a sitting can be opened on, and what the session
 * allows. Built once per page (`profile-kit.ts`) and handed down.
 */
export type ProfileKit = {
  locale: Locale;
  t: Dictionary["profile"];
  /** The placement questions' words (L02): what they already say, what is coming up. */
  placementT: Dictionary["placement"];
  meaningT: Dictionary["meaning"];
  streakT: Dictionary["streak"];
  situationsT: Dictionary["mySituations"];
  freshT: Dictionary["practice"]["fresh"];
  levels: Dictionary["progressBy"]["levels"];
  /** The names of the languages a learner may say they know, by tag. */
  knownT: Dictionary["vocabulary"]["known"];
  /** The languages the course has kin words of (`DISPLAY.kinLanguages`): the options of «Weitere Sprachen». */
  kinLanguages: readonly string[];
  /** The languages the course has meanings in (`glossLocales`): the options of «Bedeutungen auf». */
  glossLanguages: readonly string[];
  /** The languages the course offers to pick up along the way (`sideLocales`): the options of «Nebenbei». */
  sideLanguages: readonly string[];
  domains: SituationDomain[];
  /** Every scene's title, including those no sitting opens on: a warm-up may name one. */
  sceneTitles: Readonly<Record<string, string>>;
  /** Which scene each warm-up line comes from. */
  sceneOfItem: Readonly<Record<string, string>>;
  /** The course's warm-up ladder (`PackContent.warmup`): how the warm-up's portrait reads. */
  warmupLadder: WarmupLadder;
  signedIn: boolean;
  /** Whether a reminder mail could reach this account. */
  canMail: boolean;
  /** Where an account is made; null where there are no accounts. */
  signUpHref: string | null;
  /** The microphone's words, for the one field the setup has (the Stammtisch name). */
  micT: Dictionary["chat"];
  /** The dialect areas a learner may say they hear around them (`DISPLAY.areas`), by name and town. */
  dialectAreas: readonly { id: string; endonym: string; town: string; lang: string }[];
  /** Where the end of the setup sends the learner: their reading feed and the Stammtisch. */
  readingHref: string;
  stammtischHref: string;
};

// The reminder switch lives on the server (`mail_preferences`). One fetch per
// page, shared by every component that shows it.
let reminders: boolean | null = null;
let asked = false;
const listeners = new Set<() => void>();
const announce = () => listeners.forEach((l) => l());
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
};

/** The reminder setting: null while it is being read. `set` resolves false when the server refused. */
export function useReminders(canMail: boolean): { on: boolean | null; set: (next: boolean) => Promise<boolean> } {
  const on = useSyncExternalStore(
    subscribe,
    () => reminders,
    () => null,
  );

  useEffect(() => {
    if (!canMail || asked) return;
    asked = true;
    fetch("/api/mail/preferences")
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { reminders?: boolean } | null) => {
        reminders = body?.reminders === true;
      })
      .catch(() => {
        reminders = false;
      })
      .finally(announce);
  }, [canMail]);

  const set = useCallback(async (next: boolean) => {
    const before = reminders;
    reminders = next;
    announce();
    try {
      const res = await fetch("/api/mail/preferences", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // The browser's own zone, so the mail arrives in their evening.
        body: JSON.stringify({ reminders: next, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }),
      });
      if (!res.ok) throw new Error(String(res.status));
      return true;
    } catch {
      reminders = before;
      announce();
      return false;
    }
  }, []);

  return { on, set };
}

/** The profile, read from where each answer lives. `ready` is false until the browser's stores are readable. */
export function useProfile(kit: Pick<ProfileKit, "locale" | "sceneOfItem" | "warmupLadder" | "canMail">): { profile: Profile; ready: boolean; bridgeOffered: boolean } {
  const ready = useStorageReady();
  const record = useBrowserStore(profileStore);
  const bridge = useBrowserStore(bridgeLevelStore);
  const focus = useBrowserStore(focusStore);
  const difficulty = useBrowserStore(difficultyStore);
  const warmup = useBrowserStore(warmupStore);
  const syncOn = useBrowserStore(syncSettingStore)?.on === true;
  const streak = useStreakView();
  const { offered } = useBridgeLevel();
  const { on } = useReminders(kit.canMail);

  const profile = useMemo(() => {
    // A reminder needs the server to know what is due: without sync there is none to switch on.
    const state: Reminders = !kit.canMail ? { state: "unavailable" } : { state: on && syncOn ? "on" : "off", channel: "email" };
    return profileOf({
      course: currentCourse().id,
      locale: kit.locale,
      record,
      bridge,
      streak,
      focus,
      difficulty,
      warmup,
      sceneOf: (id) => kit.sceneOfItem[id],
      ladder: kit.warmupLadder,
      reminders: state,
    });
  }, [kit.canMail, kit.locale, kit.sceneOfItem, kit.warmupLadder, record, bridge, streak, focus, difficulty, warmup, on, syncOn]);

  return { profile, ready, bridgeOffered: offered };
}
