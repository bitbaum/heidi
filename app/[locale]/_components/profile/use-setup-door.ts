"use client";

import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { BACK_PARAM } from "@/lib/domain/practice/sitting";
import { setupDue } from "@/lib/domain/profile/profile";
import { profileStore } from "./profile-store";

/**
 * Where «Fertig» leads at the end of a sitting.
 *
 * THE SETUP OPENS BY ITSELF HERE, ONCE: after a newcomer's first finished
 * sitting or warm-up, the button that closes it opens «Dein Profil
 * einrichten» instead, with the place they were going as its way out. Nothing
 * is asked before that first success, the cross on the setup leaves it at
 * once, and it never opens this way again (`setupDue`).
 */
export function useSetupDoor(locale: string, closeHref: string): string {
  const ready = useStorageReady();
  const record = useBrowserStore(profileStore);
  if (!ready || !setupDue(record)) return closeHref;
  return `/${locale}/profile?${BACK_PARAM}=${encodeURIComponent(closeHref)}`;
}
