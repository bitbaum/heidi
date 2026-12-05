"use client";

import { useEffect, useState } from "react";
import type { Plan } from "@/lib/domain/mastery/mastery";
import type { PanelText } from "@/lib/domain/mastery/panel";
import { fill } from "@/lib/i18n/fill";
import { useMastery } from "./mastery-panel";

/**
 * «Wo stehe ich?»: the whole course in one number, by the same measure as
 * every situation, topic and word group (`docs/mastery.md`). The course's
 * plan is too large to put in the page, so it comes from `/api/mastery/all`,
 * which serves pack data only and is cached; the learner's records stay here.
 */
export function CourseMastery({ t }: { t: PanelText }) {
  const [plan, setPlan] = useState<Plan | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/mastery/all")
      .then((r) => (r.ok ? (r.json() as Promise<Plan>) : null))
      .then((p) => live && setPlan(p))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  const m = useMastery(plan);
  if (!m) return <div className="min-h-10" aria-hidden="true" />;
  return (
    <div data-mastery={m.percent} data-mastery-key="all" className="mb-3 min-w-0">
      <p className="mb-1 text-base text-fg-secondary">{fill(t.overall, { n: String(m.percent) })}</p>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-subtle" aria-hidden="true">
        <div className="h-full bg-fg-primary" style={{ width: `${m.percent}%` }} />
      </div>
    </div>
  );
}
