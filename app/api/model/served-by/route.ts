import { servedBy } from "../../../../lib/domain/model/served-by.ts";

export const dynamic = "force-dynamic";

/**
 * GET ?model=<id>: the vendor that served a turn this deployment answered
 * (AI02), for the model picker's advanced view. Only the vendor's name: no
 * key, no base URL, and nothing about a model this deployment does not run.
 */
export function GET(request: Request) {
  const model = new URL(request.url).searchParams.get("model");
  return Response.json({ provider: servedBy(model) }, { headers: { "cache-control": "public, max-age=300" } });
}
