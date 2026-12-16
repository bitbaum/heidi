"use client";

import { useEffect } from "react";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { authClient } from "@/lib/auth/client";
import { currentCourse } from "@/lib/course/current";
import { COURSE_HEADER } from "@/lib/domain/progress/sync";
import { decodeDevices, planMerge } from "@/lib/domain/progress/merge";
import { difficultyStore, historyStore, memoryStore, modelStore, statsStore } from "@/lib/browser/practice-stores";
import { streakStore } from "@/lib/browser/streak-store";
import { savedStore } from "../vocabulary/use-saved";
import { othersStore, syncSettingStore } from "./sync-stores";
import { focusStore } from "@/lib/browser/focus-store";
import { bridgeLevelStore } from "../shared/use-meaning";
import { profileStore } from "../profile/profile-store";
import { adoptAccountDefault, hasStoredSyncChoice, turnSyncOnByDefault } from "./sync-switch";
import { noteSyncExchange, onSyncRequested, resetSyncStatus } from "./sync-status";

const PUSH_AFTER_MS = 3000;
const PULL_EVERY_MS = 5 * 60_000;

/**
 * Keeps this browser's progress and the learner's other devices in step —
 * while the learner is signed in and has not chosen «device only».
 *
 * Mounted on every page and does nothing otherwise: no request, no timer.
 * Signed out (401) it stops for the page view rather than retrying, and says
 * so through `sync-status` (the personal page shows it); turning sync back on
 * after signing in resumes it. A request that fails is reported the same way
 * and tried again on the next change, the next pull, or a tap on "try again".
 *
 * PUSH: this device's OWN records, a few seconds after any of them changes.
 * PULL: the other devices' records into `othersStore`, on load, every few
 * minutes, and when the tab comes back into view. The saved-word list is the
 * one exception to "never merge": a newer list from another device is adopted
 * as this one's (see `newestSaved`), so a word removed there stays removed.
 *
 * WHAT a pull changes is decided by `planMerge` (lib/domain/progress/merge.ts,
 * tested there); this component only fetches and writes what it is told.
 */
export function SyncRunner() {
  const setting = useBrowserStore(syncSettingStore);
  const ready = useStorageReady();
  const on = ready && setting?.on === true;
  const device = setting?.device;
  const pending = ready && setting?.informed === true && !setting.on;

  // The sign-in screen said what an account stores (`SyncSetting`). Whether
  // this browser is signed in NOW is the server's to say: one request per
  // page view while that is open, and nothing at all once it is answered.
  useEffect(() => {
    if (!pending || !device) return;
    let live = true;
    // Asked of the session first: signed out, `/api/progress` answers 401 and
    // the browser logs it as an error on the sign-in page itself (QA,
    // 2026-12-02). `getSession` answers 200 with no user, so a signed-out
    // visitor makes no request that fails.
    authClient
      .getSession()
      .then(({ data }) => {
        if (!live || !data?.user) return undefined;
        return fetch("/api/progress", { headers: { "x-heidi-device": device, [COURSE_HEADER]: currentCourse().id } }).then((res) => {
          if (live && res.ok) turnSyncOnByDefault();
        });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [pending, device]);

  // No stored choice at all: the default is saved with the account, for a
  // browser that is signed in. A signed-out one stays as it is, and a stored
  // `on: false` (the learner's own «device only») never gets here.
  const unchosen = ready && setting === null && !hasStoredSyncChoice();
  useEffect(() => {
    if (!unchosen) return;
    let live = true;
    authClient
      .getSession()
      .then(({ data }) => {
        if (live && data?.user) adoptAccountDefault();
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [unchosen]);

  useEffect(() => {
    if (!on || !device) return;
    let stopped = false;
    let adopting = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const headers = { "content-type": "application/json", "x-heidi-device": device, [COURSE_HEADER]: currentCourse().id };

    /** Every exchange is reported; a refusal ends syncing for this page view. */
    const exchange = async (init: RequestInit): Promise<Response | null> => {
      try {
        const res = await fetch("/api/progress", { ...init, headers });
        if (stopped) return null;
        noteSyncExchange(res.status);
        if (res.status === 401 || res.status === 403) stopped = true;
        return res.ok ? res : null;
      } catch {
        // Offline. Said on the personal page; the next change or pull tries again.
        if (!stopped) noteSyncExchange(null);
        return null;
      }
    };

    const push = async () => {
      if (stopped) return;
      const values = {
        model: modelStore.read(),
        history: historyStore.read(),
        memory: memoryStore.read(),
        streak: streakStore.read(),
        saved: savedStore.read(),
        focus: focusStore.read(),
        profile: profileStore.read(),
        bridge: bridgeLevelStore.read(),
        difficulty: difficultyStore.read(),
        stats: statsStore.read(),
      };
      await exchange({ method: "PUT", body: JSON.stringify({ device, values }) });
    };
    const schedulePush = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void push(), PUSH_AFTER_MS);
    };

    const pull = async () => {
      if (stopped) return;
      const res = await exchange({});
      if (!res) return;
      let devices;
      try {
        devices = decodeDevices(await res.json());
      } catch {
        devices = null;
      }
      if (!devices || stopped) return;

      const current = syncSettingStore.read();
      const plan = planMerge(devices, {
        savedChangedAt: current?.savedChangedAt ?? null,
        focus: focusStore.read(),
        bridge: bridgeLevelStore.read(),
        difficulty: difficultyStore.read(),
        profile: profileStore.read(),
      });
      if (plan.others) othersStore.write(plan.others);
      if (plan.saved && current) {
        adopting = true;
        savedStore.write(plan.saved);
        adopting = false;
        syncSettingStore.write({ ...current, savedChangedAt: new Date().toISOString() });
      }
      if (plan.focus) focusStore.write(plan.focus);
      if (plan.bridge) bridgeLevelStore.write(plan.bridge);
      if (plan.difficulty) difficultyStore.write(plan.difficulty);
      if (plan.profile) profileStore.write(plan.profile);
    };

    // A word ADDED (kept, or a mistake Heidi corrected) is pushed at once: the
    // few seconds' wait was lost whenever the learner went straight on to
    // their review, and the account's copy then lacked the word until some
    // later change. A grade or a removal keeps the wait.
    let kept = savedStore.read()?.words.length ?? 0;
    const onSavedChange = () => {
      const count = savedStore.read()?.words.length ?? 0;
      const added = count > kept;
      kept = count;
      if (adopting) return;
      const current = syncSettingStore.read();
      if (current) syncSettingStore.write({ ...current, savedChangedAt: new Date().toISOString() });
      if (added) {
        clearTimeout(timer);
        void push();
      } else schedulePush();
    };

    const unsubscribe = [
      modelStore.subscribe(schedulePush),
      historyStore.subscribe(schedulePush),
      memoryStore.subscribe(schedulePush),
      streakStore.subscribe(schedulePush),
      savedStore.subscribe(onSavedChange),
      focusStore.subscribe(schedulePush),
      profileStore.subscribe(schedulePush),
      bridgeLevelStore.subscribe(schedulePush),
      difficultyStore.subscribe(schedulePush),
    ];
    const onVisible = () => {
      if (document.visibilityState === "visible") void pull();
    };
    document.addEventListener("visibilitychange", onVisible);
    const every = setInterval(() => void pull(), PULL_EVERY_MS);

    const offRequest = onSyncRequested(() => {
      // "Try again" after signing in elsewhere in this tab is a fresh start.
      stopped = false;
      void pull().then(push);
    });

    void pull().then(push);

    return () => {
      stopped = true;
      offRequest();
      resetSyncStatus();
      clearTimeout(timer);
      clearInterval(every);
      document.removeEventListener("visibilitychange", onVisible);
      unsubscribe.forEach((u) => u());
    };
  }, [on, device]);

  return null;
}
