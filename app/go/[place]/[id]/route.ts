import { NextResponse } from "next/server";
import { goTarget } from "@/lib/config/promote";
import { SITE_URL } from "@/lib/config/site";

/**
 * A short link from the back office's ready texts (`goLink`): `/go/us/friend`
 * opens the right page with the right course, and says where it was shared.
 * An unknown one still leads somewhere: whoever was sent it is a visitor.
 */
export async function GET(_: Request, { params }: { params: Promise<{ place: string; id: string }> }) {
  const { place, id } = await params;
  return NextResponse.redirect(goTarget(place, id) ?? SITE_URL, { status: 307, headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });
}
