/**
 * The one place the deployed origin is written down: what a canonical link,
 * the sitemap, a share image and a link in a mail all say.
 *
 * fragheidi.ch since 2026-12-03. The site was born at heidi.orangecat.ch and
 * that host still serves the same app (`FORMER_SITE_URL`), so a link somebody
 * saved keeps working.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://fragheidi.ch";

/** The host the site started on. Still served; a request from it is trusted. */
export const FORMER_SITE_URL = "https://heidi.orangecat.ch";

/**
 * The origin accounts are anchored to: where a sign-in link in a mail lands,
 * what a passkey is bound to, and where «Continue with OrangeCat» returns.
 *
 * NOT `SITE_URL` YET, AND THAT IS DELIBERATE. OrangeCat only sends a person
 * back to an address registered for this client, and a passkey made on one
 * host does not exist on another. Until the new address is registered there,
 * accounts stay anchored where the box says (`AUTH_URL`), and both hosts pass
 * the origin check (`authSite.trustedOrigins` in `auth/mail.ts`). Moving it is
 * then one line in the box's env, with no build.
 */
export const AUTH_ORIGIN = (process.env.AUTH_URL || SITE_URL).replace(/\/$/, "");

/**
 * Where people write to — and it has to be an address that RECEIVES.
 *
 * THIS WAS `heidi@fleetcrown.orangecat.ch` AND IT WAS A BLACK HOLE.
 * `fleetcrown.orangecat.ch` is the fleet's verified SENDER domain: it has no
 * MX record at all, so nothing addressed to it is ever delivered. Check it
 * yourself — `dig MX fleetcrown.orangecat.ch` returns nothing, while
 * `dig MX orangecat.ch` returns Infomaniak.
 *
 * That address was published on the legal notice, the privacy page, the
 * contribute page and the data room. Every privacy request, every legal
 * enquiry and every offer to record a voice bounced silently, for months, on
 * the four pages where being reachable is the entire point.
 *
 * The apex is the only domain here that accepts mail, so the address is on
 * the apex. `site.test.ts` holds it there.
 *
 * Written here rather than in each locale's dictionary: an address is not a
 * translation, and five copies of it would drift — which is separately what
 * happened, `organisations` and `roles` having each written a different one
 * out by hand.
 */
export const CONTACT_EMAIL = "cato@orangecat.ch";

/**
 * Who operates the site, for the legal notice: the Heidi project, under
 * bitbaum. The owner decided that the notice names NO private person and NO
 * postal address, and neither is to be invented: there is no company and no
 * business address to give. What the notice owes a reader instead is a contact
 * that works, which is `CONTACT_EMAIL` above, held to a receiving domain by
 * `site.test.ts`.
 *
 * The words shown are each language's own (`impressum.operator` in the
 * dictionaries); this is the organisation they all name.
 */
export const OPERATOR_ORG = "bitbaum";

/**
 * The source, which is the strongest thing this notice can point at.
 *
 * The forge's public mirror, not GitHub: on 2026-11-28 github.com/bitbaum/heidi
 * answered 404 to anybody signed out (the org is restricted there), so the
 * link on the Impressum and in the investor room led nowhere. The mirror on
 * git.orangecat.ch is public and is the copy the forge merges and deploys from.
 */
export const SOURCE_URL = "https://git.orangecat.ch/bitbaum/heidi";

/**
 * What the assistant is called — the brand, not the language.
 *
 * Deliberately here and not in the variety pack: the pack describes what is
 * being taught, and a Lesya deployment would swap the pack while keeping a
 * name of its own. It is also not in the dictionaries, because a name is not
 * a translation and six copies of it would drift.
 *
 * Load-bearing in one specific place: in a group thread the assistant only
 * speaks when addressed, and people address it by this name.
 */
export const ASSISTANT_NAME = "Heidi";

/**
 * Where this deployment is: the time zone a speaking round is scheduled in
 * when its host's browser names none, and the one a time without a zone is
 * read in. A fact about the deployment, so it is config; the schedule engine
 * takes a zone as a parameter and names none itself.
 */
export const SITE_TIME_ZONE = "Europe/Zurich";
