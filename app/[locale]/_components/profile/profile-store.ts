import { createCourseStore } from "@/lib/browser/course-store";
import { decodeProfile } from "@/lib/domain/profile/profile";

/**
 * The profile's own record, created ONCE (see `practice-stores.ts`): the
 * reason for learning and where the setup stands. Everything else a profile
 * shows is read from the store that already held it. On the privacy page;
 * synced with the rest once the learner has an account.
 */
export const profileStore = createCourseStore("profile", decodeProfile);
