"use client";

import { useEffect } from "react";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { COURSE_HEADER, decodeOthers, newestSaved, newerRecord, type SyncKey } from "@/lib/domain/progress/sync";
import { decodeModel } from "@/lib/domain/practice/model";
import { decodeHistory } from "@/lib/domain/practice/history";
import { decodeMemory } from "@/lib/domain/practice/memory";
import { decodeStreak } from "@/lib/domain/progress/streak";
import { decode as decodeSaved } from "@/lib/domain/saved/collection";
import { historyStore, memoryStore, modelStore } from "./practice-stores";
import { streakStore } from "./streak-store";
import { savedStore } from "./use-saved";
import { othersStore, syncSettingStore } from "./sync-stores";
import { focusStore } from "./focus-store";
import { decodeFocus } from "@/lib/domain/practice/focus";
import { decodeDifficulty } from "@/lib/domain/practice/difficulty";
import { decodeBridgeLevel } from "@/lib/domain/meaning/meaning";
import { decodeProfile, type ProfileRecord } from "@/lib/domain/profile/profile";
import { difficultyStore } from "./practice-stores";
import { bridgeLevelStore } from "./use-meaning";
import { profileStore } from "./profile/profile-store";
import { turnSyncOnByDefault } from "./sync-switch";

/** What `/api/progress` returns for each OTHER device of the signed-in learner. */
type Device = {
  device: string;
  values: Partial<Record<SyncKey, unknown>>;
  updatedAt: Partial<Record<SyncKey, string>>;
};

const PUSH_AFTER_MS = 3000;
const PULL_EVERY_MS = 5 * 60_000;

/**
 * Keeps this browser's progress and the learner's other devices in step —
 * only when the learner has turned sync on (settings, signed in).
 *
 * Mounted on every page and does nothing otherwise: no request, no timer.
 * Signed out (401) it stops for the page view rather than retrying; turning
 * sync back on after signing in resumes it.
 *
 * PUSH: this device's OWN records, a few seconds after any of them changes.
 * PULL: the other devices' records into `othersStore`, on load, every few
 * minutes, and when the tab comes back into view. The saved-word list is the
 * one exception to "never merge": a newer list from another device is adopted
 * as this one's (see `newestSaved`), so a word removed there stays removed.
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
    fetch("/api/progress", { headers: { "x-heidi-device": device, [COURSE_HEADER]: ACTIVE_COURSE.id } })
      .then((res) => {
        if (live && res.ok) turnSyncOnByDefault();
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [pending, device]);

  useEffect(() => {
    if (!on || !device) return;
    let stopped = false;
    let adopting = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const headers = { "content-type": "application/json", "x-heidi-device": device, [COURSE_HEADER]: ACTIVE_COURSE.id };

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
      };
      try {
        const res = await fetch("/api/progress", { method: "PUT", headers, body: JSON.stringify({ device, values }) });
        if (res.status === 401 || res.status === 403) stopped = true;
      } catch {
        // Offline: the next change or the next pull tries again.
      }
    };
    const schedulePush = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void push(), PUSH_AFTER_MS);
    };

    const pull = async () => {
      if (stopped) return;
      try {
        const res = await fetch("/api/progress", { headers });
        if (res.status === 401 || res.status === 403) {
          stopped = true;
          return;
        }
        if (!res.ok) return;
        const { devices } = (await res.json()) as { devices: Device[] };
        // Through the same decoders as local storage: what comes back from the
        // server is data another browser wrote, and is trusted no further.
        const others = decodeOthers(
          JSON.stringify({
            model: devices.flatMap((d) => (d.values.model ? [d.values.model] : [])),
            history: devices.flatMap((d) => (d.values.history ? [d.values.history] : [])),
            memory: devices.flatMap((d) => (d.values.memory ? [d.values.memory] : [])),
            streak: devices.flatMap((d) => (d.values.streak ? [d.values.streak] : [])),
          }),
          { model: decodeModel, history: decodeHistory, memory: decodeMemory, streak: decodeStreak },
        );
        if (others) othersStore.write(others);

        const current = syncSettingStore.read();
        const adopt = newestSaved(
          current?.savedChangedAt ?? null,
          devices.flatMap((d) =>
            d.values.saved && d.updatedAt.saved ? [{ value: d.values.saved, updatedAt: d.updatedAt.saved }] : [],
          ),
        );
        const list = adopt ? decodeSaved(JSON.stringify(adopt)) : null;
        if (list && current) {
          adopting = true;
          savedStore.write(list);
          adopting = false;
          syncSettingStore.write({ ...current, savedChangedAt: new Date().toISOString() });
        }

        // «Meine Situationen» chosen on another device, adopted only where
        // nothing is chosen here: a second phone is not asked again, and a
        // choice made here is never overridden from elsewhere.
        if (!focusStore.read()) {
          const chosen = devices
            .flatMap((d) => (d.values.focus && d.updatedAt.focus ? [{ value: d.values.focus, at: d.updatedAt.focus }] : []))
            .sort((a, b) => b.at.localeCompare(a.at))[0];
          const focus = chosen ? decodeFocus(JSON.stringify(chosen.value)) : null;
          if (focus) focusStore.write(focus);
        }

        // The same rule for the two other answers that are a choice: how good
        // their German is, and how hard practice should be.
        const newest = (key: "bridge" | "difficulty") =>
          devices
            .flatMap((d) => (d.values[key] !== undefined && d.updatedAt[key] ? [{ value: d.values[key], at: d.updatedAt[key] }] : []))
            .sort((a, b) => b.at.localeCompare(a.at))[0]?.value;
        if (bridgeLevelStore.read() === null) {
          const level = decodeBridgeLevel(JSON.stringify(newest("bridge") ?? null));
          if (level) bridgeLevelStore.write(level);
        }
        if (difficultyStore.read() === null) {
          const difficulty = decodeDifficulty(JSON.stringify(newest("difficulty") ?? null));
          if (difficulty) difficultyStore.write(difficulty);
        }

        // The profile carries when it was answered, so the NEWER one is kept:
        // a reason changed on the phone reaches the laptop.
        const profiles = devices
          .map((d) => (d.values.profile ? decodeProfile(JSON.stringify(d.values.profile)) : null))
          .filter((p): p is ProfileRecord => p !== null);
        const profile = newerRecord(profileStore.read(), profiles);
        if (profile) profileStore.write(profile);
      } catch {
        // Offline: keep showing the last fetched view.
      }
    };

    const onSavedChange = () => {
      if (adopting) return;
      const current = syncSettingStore.read();
      if (current) syncSettingStore.write({ ...current, savedChangedAt: new Date().toISOString() });
      schedulePush();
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

    void pull().then(push);

    return () => {
      stopped = true;
      clearTimeout(timer);
      clearInterval(every);
      document.removeEventListener("visibilitychange", onVisible);
      unsubscribe.forEach((u) => u());
    };
  }, [on, device]);

  return null;
}
