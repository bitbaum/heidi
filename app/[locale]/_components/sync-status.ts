import { useSyncExternalStore } from "react";
import { SYNC_IDLE, statusAfter, type SyncStatus } from "@/lib/domain/progress/merge";

/**
 * How the last sync attempt of this page view went, for whoever shows it.
 *
 * In memory on purpose, not in storage: it describes requests THIS page made,
 * and a reload makes new ones within a second. Nothing new is kept on the
 * device, so there is nothing to add to the privacy page.
 */

let status: SyncStatus = SYNC_IDLE;
const listeners = new Set<() => void>();
const retryListeners = new Set<() => void>();

function set(next: SyncStatus): void {
  status = next;
  for (const l of listeners) l();
}

/** Record one HTTP exchange with `/api/progress`; `null` when the request itself failed. */
export function noteSyncExchange(httpStatus: number | null): void {
  set(statusAfter(status, httpStatus, new Date().toISOString()));
}

/** Sync was switched off or the runner unmounted: nothing to report. */
export function resetSyncStatus(): void {
  set(SYNC_IDLE);
}

/** "Try again" on the personal page: the runner pulls and pushes now. */
export function requestSync(): void {
  for (const l of retryListeners) l();
}

export function onSyncRequested(run: () => void): () => void {
  retryListeners.add(run);
  return () => void retryListeners.delete(run);
}

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
};
const snapshot = () => status;
const serverSnapshot = () => SYNC_IDLE;

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
