import type { CourseId } from "../../../course/registry.ts";
import type { CourseInterface } from "../../../i18n/course-interface.ts";
import { FR_CH_INTERFACE } from "./fr-ch.ts";
import { IT_CH_INTERFACE } from "./it-ch.ts";
import { RM_INTERFACE } from "./rm.ts";

/**
 * Which course says which interface entries in its own words
 * (`i18n/course-interface.ts`), by course id. Strings only: the dictionary
 * reads this on every request, and no pack data travels with it. A course
 * not listed says everything as the shared dictionary does.
 */
export const COURSE_INTERFACE: Readonly<Record<CourseId, CourseInterface>> = {
  "fr-ch": FR_CH_INTERFACE,
  "it-ch": IT_CH_INTERFACE,
  rm: RM_INTERFACE,
};
