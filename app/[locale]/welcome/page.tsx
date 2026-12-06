import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Home from "../page";

/**
 * The public home page at its own address, for somebody signed in.
 *
 * `/` shows a signed-in person their dashboard, so the page a visitor sees
 * could not be reached once you had an account (G, 2026-12-06: "there is no
 * way for me to go to the homepage if I'm logged in … maybe I want to see
 * the homepage somehow"). The logo keeps leading to the dashboard; this path
 * is linked from the menu and the footer (`WELCOME` in `routes.ts`).
 *
 * It is the same component with `tour` set, never a second copy of the page.
 * Not indexed, and canonical to `/`: it is the home page, said once.
 */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ via?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "", { noindex: true });
}

export default function WelcomePage(props: Props) {
  return <Home {...props} tour />;
}
