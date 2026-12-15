"use client";

import { useBrowserStore } from "@/lib/browser/store";
import { isChildProfile } from "@/lib/domain/social/child";
import { profileStore } from "../profile/profile-store";

/** Is this a child's profile (X01)? Read from the profile's own record; false until it is readable. */
export function useChildProfile(): boolean {
  return isChildProfile(useBrowserStore(profileStore));
}
