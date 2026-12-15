/**
 * A CHILD'S PROFILE AND THE ADULT SOCIAL SURFACES (X01).
 *
 * Heidi has places where a person meets strangers: the Stammtisch (tables,
 * suggestions of people by interest), the language exchange and tutors (both
 * under `/stammtisch`), groups and their invite links (`/groups`, `/join`), and
 * public rounds and challenge boards against other people (`/play`). On a
 * child's profile (`ProfileRecord.child`) none of them is offered and none
 * opens: the menu's «together» heading, the home page's section about them,
 * and every page under these paths.
 *
 * This is the screen's half. The server's half is the adult gate every one of
 * those surfaces already asks (`social/adult.ts`, `exchange/age.ts`): a
 * child cannot pass it, whatever their browser says.
 *
 * Pure, so a test holds the list against the menu.
 */
export const ADULT_SOCIAL_SEGMENTS = ["stammtisch", "groups", "join", "play"] as const;

/** The menu heading made only of adult social surfaces. */
export const ADULT_NAV_GROUP = "together";

export function isChildProfile(record: { child?: boolean } | null | undefined): boolean {
  return record?.child === true;
}

/** Is this path (below the locale, e.g. `stammtisch/exchange`) an adult social surface? */
export function isAdultSocialPath(path: string): boolean {
  const first = path.replace(/^\/+/, "").split(/[/?#]/)[0] ?? "";
  return (ADULT_SOCIAL_SEGMENTS as readonly string[]).includes(first);
}

/** May a profile open this path? A child's may not open any adult social surface. */
export function mayOpen(path: string, child: boolean): boolean {
  return !child || !isAdultSocialPath(path);
}

/** The menu for this profile: a child's has no adult social heading and no adult social route anywhere. */
export function menuFor<G extends { group: string; routes: readonly { segment: string }[] }>(groups: readonly G[], child: boolean): G[] {
  if (!child) return [...groups];
  return groups
    .filter((g) => g.group !== ADULT_NAV_GROUP)
    .map((g) => ({ ...g, routes: g.routes.filter((r) => !isAdultSocialPath(r.segment)) }) as G);
}
