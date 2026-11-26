import { othersStore, syncSettingStore } from "./sync-stores";
import { savedStore } from "../vocabulary/use-saved";

/**
 * Switching progress-on-every-device on, from wherever it is offered — the
 * settings switch and the one question on the signed-in home say the same
 * thing and must do the same thing.
 *
 * A browser that already keeps words treats its own list as the newest, so
 * switching sync on can never replace a list with an older one.
 */
export function turnSyncOn(): void {
  const setting = syncSettingStore.read();
  const device = setting?.device ?? crypto.randomUUID();
  const hasSaved = (savedStore.read()?.words.length ?? 0) > 0;
  syncSettingStore.write({ on: true, device, savedChangedAt: hasSaved ? new Date().toISOString() : null });
}

/** "Only in this browser": a decision, written down, so the question is not asked again. */
export function keepSyncOff(): void {
  const setting = syncSettingStore.read();
  syncSettingStore.write({ on: false, device: setting?.device ?? crypto.randomUUID(), savedChangedAt: setting?.savedChangedAt ?? null });
}

/**
 * The sign-in screen showed what an account stores. Written only where no
 * choice exists: a browser that already said yes or no keeps its answer.
 */
export function noteInformed(): void {
  if (syncSettingStore.read()) return;
  syncSettingStore.write({ on: false, device: crypto.randomUUID(), savedChangedAt: null, informed: true });
}

/** Signed in after seeing that line: on, because that is the default, and marked so the page says it once more. */
export function turnSyncOnByDefault(): void {
  const setting = syncSettingStore.read();
  if (!setting?.informed || setting.on) return;
  const hasSaved = (savedStore.read()?.words.length ?? 0) > 0;
  syncSettingStore.write({ on: true, device: setting.device, savedChangedAt: hasSaved ? new Date().toISOString() : null, by: "default" });
}

/** "In Ordnung": the default becomes their own choice and the notice goes. */
export function acceptSyncDefault(): void {
  const setting = syncSettingStore.read();
  if (setting?.on) syncSettingStore.write({ on: true, device: setting.device, savedChangedAt: setting.savedChangedAt });
}

/**
 * Stop syncing from this browser and remove its copy from the server — or,
 * with `all`, every device's. The local records stay exactly as they are.
 * Resolves false when the server could not be reached; nothing changes then,
 * so "off" is never shown while a copy is still there.
 */
export async function turnSyncOff(all = false): Promise<boolean> {
  const setting = syncSettingStore.read();
  try {
    const query = all || !setting ? "" : `?device=${encodeURIComponent(setting.device)}`;
    const res = await fetch(`/api/progress${query}`, { method: "DELETE" });
    if (!res.ok) return false;
  } catch {
    return false;
  }
  if (setting) syncSettingStore.write({ on: false, device: setting.device, savedChangedAt: setting.savedChangedAt });
  else keepSyncOff();
  othersStore.clear();
  return true;
}
