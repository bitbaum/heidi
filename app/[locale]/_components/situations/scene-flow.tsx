import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { sessionPath } from "@/lib/domain/practice/sitting";
import { isMadeId } from "@/lib/domain/made/made";
import { AppGroup, AppRow } from "../shell/app-rows";
import type { SituationKit } from "./situation-kit";

/**
 * ONE SITUATION, THREE WAYS: go through it, practise its lines, talk it
 * through with Heidi. Each one ended without naming the others: the run went
 * on to another situation, a round on its lines offered to challenge a
 * friend, and the role plays the course has written were linked from the
 * guided path alone. Every ending and the chat now read these addresses, and
 * each of them comes back to the situation's own page.
 */
export type SceneForm = "run" | "practise" | "talk";

export const sceneHref = (locale: Locale, scene: string) => `${href(locale, "situations")}/${scene}`;

export function sceneFormHref(locale: Locale, scene: string, form: SceneForm): string {
  if (form === "run") return `${sceneHref(locale, scene)}/run`;
  if (form === "talk") return `${href(locale, "chat")}?lesson=${encodeURIComponent(scene)}`;
  return sessionPath(locale, { scope: { kind: "scene", id: scene } }, sceneHref(locale, scene));
}

/**
 * Where «Start» on an ending goes: straight into the next situation. Its page
 * is one more «Start» in between, so only a scene whose page has a safety
 * note to read first still opens there.
 */
export function startHref(kit: SituationKit, scene: string): string {
  return kit.safety.includes(scene) ? sceneHref(kit.locale, scene) : sceneFormHref(kit.locale, scene, "run");
}

/** The other ways into the situation just finished, as rows. */
export function SceneFlow({ kit, scene, done }: { kit: SituationKit; scene: string; /** What the learner just did: not offered again. */ done: SceneForm }) {
  const { locale, t, forms } = kit;
  // A conversation written for one learner has no other forms: only its own page knows it.
  if (!(scene in kit.titles) || isMadeId(scene)) return null;
  const rows = [
    { form: "run" as const, icon: "situations", title: forms.run },
    { form: "practise" as const, icon: "practice", title: forms.practise },
    ...(kit.rolePlays.includes(scene) ? [{ form: "talk" as const, icon: "chat", title: forms.rolePlay }] : []),
  ].filter((row) => row.form !== done);
  return (
    <div data-scene-flow={scene}>
      <AppGroup title={t.flow.title}>
        {rows.map((row) => (
          <AppRow key={row.form} href={sceneFormHref(locale, scene, row.form)} icon={row.icon} title={row.title} />
        ))}
      </AppGroup>
    </div>
  );
}

/** «Rehearse it with Heidi», the quiet second in an ending's bar, or nothing where the course wrote no role play. */
export function RolePlayLink({ kit, scene, className }: { kit: SituationKit; scene: string; className: string }) {
  return (
    <Link href={sceneFormHref(kit.locale, scene, "talk")} className={className} data-ending-role-play>
      {kit.forms.rolePlay}
    </Link>
  );
}
