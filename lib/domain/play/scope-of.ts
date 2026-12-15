import { ALL, type Scope } from "../practice/scope.ts";

/**
 * A challenge's stored subject (`all`, `area:care`, `scene:apero`) as a
 * practice scope, without the packs: what the browser needs for «keep
 * practising on your own». The same mapping as `scopeOf` in `subject.ts`,
 * which validates against the packs on the server; an unknown id here only
 * makes a sitting that says it is empty.
 */
export function parseSubjectScope(key: string | undefined): Scope {
  const [kind, id] = (key ?? "").split(":", 2);
  if (kind === "scene" && id) return { kind: "scene", id };
  if (kind === "area" && id) return { kind: "module", id };
  return ALL;
}
