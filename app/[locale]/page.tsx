import type { Metadata } from "next";
import { auth, authEnabled } from "@/lib/auth";
import { ASSISTANT_NAME } from "@/lib/config/site";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { Home, type HomeProps } from "./home-view";

/**
 * Dynamic, and EXPLICITLY so rather than by consequence.
 *
 * This page reads the session, which would normally opt it out of static
 * rendering on its own — except that `authEnabled` is false when no OIDC
 * secrets are present, so `auth()` is never called and Next sees no dynamic
 * API. The build output then depends on whether a secret happened to be set
 * when the build ran: static locally, dynamic on the box, or the reverse.
 *
 * A page that is static in one environment and dynamic in another is the same
 * shape of bug as the middleware rewrite that took production down — green
 * everywhere it was checked, wrong where it ran. So it is declared.
 */
export const dynamic = "force-dynamic";

/**
 * Signed in, this address is the personal page, and its tab says so. Signed
 * out it is the home page and keeps the site's own title (the layout's).
 * `auth()` is read once per request, so asking here costs no second query.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const session = authEnabled ? await auth() : null;
  if (!session?.actorId) return {};
  // `absolute`, with the brand written out: the layout's title template does
  // not reach a page in the layout's own segment, so the tab read «Mein
  // Bereich» with no site after it.
  return { title: { absolute: `${getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).auth.portalTitle} · ${ASSISTANT_NAME}` } };
}

export default function HomePage(props: HomeProps) {
  return <Home {...props} />;
}
