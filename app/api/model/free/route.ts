import { chainFor } from "../../../../lib/domain/model/chain.ts";

export const dynamic = "force-dynamic";

/**
 * GET: the models that answer somebody who brought no key, in the order they
 * are tried.
 *
 * WHY IT EXISTS. The sheet where a model is chosen said "free models" and
 * named none, so nobody could tell what they were choosing against. The
 * names are not a secret (they are the vendors' public model ids) and they
 * are not written anywhere in this repository: this reads the chain the
 * deployment actually runs, so the list is true the moment a model is
 * swapped.
 *
 * Model ids only: no vendor key, no base URL, nothing about limits. The pass
 * model is not in it; it answers pass holders, and the pass page says so.
 */
export function GET() {
  const models = [...new Set(chainFor(false).map((link) => link.model))];
  return Response.json({ models }, { headers: { "cache-control": "public, max-age=300" } });
}
