"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useBrowserStore } from "@/lib/browser/store";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { drillRedirect } from "@/lib/domain/meaning/meaning";
import { glossLocales } from "@/lib/variety/packs/glosses";
import { profileStore } from "../profile/profile-store";

/**
 * A drill is in ONE language besides Zurich German: the profile's.
 *
 * The page's words come from its route and the meanings from the glosses, so
 * a Russian reader on `/en/…` had English buttons beside Russian meanings
 * (DHE-21). When the profile names a language the course has glosses in and
 * it is not this route's, the drill moves to that language's route, same path
 * and query: buttons, help and meanings then come from one dictionary. The
 * profile is in the browser, so this runs after hydration; a reader whose
 * profile names no such language never moves.
 */
export function DrillLanguage({ locale, children }: { locale: string; children: React.ReactNode }) {
  const chosen = useBrowserStore(profileStore)?.explain;
  const router = useRouter();
  const path = usePathname();
  const query = useSearchParams().toString();
  const to = drillRedirect(locale, chosen, glossLocales(ACTIVE_COURSE.id));

  useEffect(() => {
    if (!to || !path) return;
    router.replace(`${path.replace(/^\/[^/]+/, `/${to}`)}${query ? `?${query}` : ""}`);
  }, [to, path, query, router]);

  // Nothing is drawn in the wrong language while the move happens.
  return to ? null : <>{children}</>;
}
