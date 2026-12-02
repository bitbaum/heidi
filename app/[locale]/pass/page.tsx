import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

/**
 * The old address of the pass page, which is now `/plans`.
 *
 * It stays because it is printed in places this repository cannot reach: the
 * mails and notes that go with a pass code, bookmarks, search results. The
 * code field is on `/plans` under «Have a code?» and a code link keeps working.
 * The checkout (`/pass/checkout/<id>`) still lives below this path: Stripe is
 * told that address as the way back, and open invoices hold it.
 */
export default async function PassPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  redirect(href(locale, "plans"));
}
