import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { CONTACT_EMAIL } from "@/lib/config/site";
import {
  INVESTOR_COOKIE,
  investorPasswordConfigured,
  investorRoomUrl,
  isInvestorPassword,
} from "@/lib/config/investor-gate";
import { Shell } from "../_components/shell/page-shell";
import { pageMetadata } from "@/lib/config/seo";
import { Presentation } from "./presentation";
import { ROOM } from "./reader";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  // Never indexed. A gated room in a sitemap is a gated room with a sign on it.
  // The title in the reader's language: the German tab used to read «Investors».
  return pageMetadata(raw, "investors", { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).nav.investors, noindex: true });
}

export const dynamic = "force-dynamic";

/**
 * The presentation behind a password, for whoever was told it in person.
 * Somebody who gets a message gets a link of their own instead
 * (`/investors/<token>`, made on `/manage/investors`).
 *
 * IN ENGLISH, ON A SEVEN-LANGUAGE SITE, ON PURPOSE. The rest of the site is
 * translated because its readers are learners in Switzerland. This is one
 * document for one kind of conversation, and a pitch machine-translated seven
 * ways is seven documents nobody has checked. Only the chrome is localised,
 * and the door is chrome: its label and its button are in the reader's language.
 *
 * THE LOCK IS REAL BUT THE ROOM IS NOT A SAFE. The repository is public, so
 * everything below is readable by anyone who looks; the password stops the page
 * being wandered into, linked onward and indexed. `investors.ts` was written on
 * that assumption and contains nothing that would hurt if read by a stranger.
 */
export default async function InvestorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const jar = await cookies();
  const open = jar.get(INVESTOR_COOKIE)?.value === "1";

  // The presentation is shown here, where its figures are current. A room on
  // OrangeCat, when there is one, holds further documents and is linked below.
  const room = investorRoomUrl();

  if (!open) {
    return (
      <Shell>
        <div className="mx-auto max-w-md py-20">
          <h1 className="font-heading text-section font-semibold tracking-display text-fg-primary">
            {dict.nav.investors}
          </h1>

          {investorPasswordConfigured() ? (
            <form action={unlock} className="mt-6 flex flex-col gap-3">
              <input type="hidden" name="locale" value={locale} />
              <label htmlFor="investor-password" className="text-sm text-fg-secondary">
                {dict.investorsGate.password}
              </label>
              <input
                id="investor-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="min-h-11 rounded-control border border-border-strong bg-surface-raised px-3 text-base text-fg-primary focus:border-fg-primary focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 text-sm font-medium text-on-action transition-opacity hover:opacity-90"
              >
                {dict.investorsGate.open}
              </button>
            </form>
          ) : (
            /* No password set on this deployment. Closed, rather than open with
               a default — a default in a public repository is not a lock. */
            <p className="mt-6 text-base leading-relaxed text-fg-secondary">
              {dict.investorsGate.notConfigured}{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-link underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          )}
        </div>
      </Shell>
    );
  }

  const { investorTexts } = await import("@/lib/domain/owner/investor-texts");
  return (
    <Shell>
      <Presentation interest="invest" numbers={`/en/investors/${ROOM}/numbers`} {...await investorTexts()} />
      {room && (
        <p lang="en" className="m-0 border-t border-border-subtle py-8 text-base print:hidden">
          <a href={room} className="text-link underline underline-offset-4 hover:text-accent">
            Further documents →
          </a>
        </p>
      )}
    </Shell>
  );
}

/**
 * Check the password and let them in.
 *
 * A server action, so the password is compared on the server and never reaches
 * the client bundle. The cookie is `httpOnly` for the same reason — a room a
 * script can unlock itself is not gated.
 */
async function unlock(formData: FormData) {
  "use server";

  const locale = String(formData.get("locale") ?? DEFAULT_LOCALE);
  const target = isLocale(locale) ? locale : DEFAULT_LOCALE;

  if (!isInvestorPassword(formData.get("password"))) {
    redirect(href(target, "investors"));
  }

  const jar = await cookies();
  jar.set(INVESTOR_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // A week. Long enough for a conversation, short enough that a laptop left
    // at a conference does not stay open indefinitely.
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(href(target, "investors"));
}
