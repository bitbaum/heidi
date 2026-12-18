import { defineBrand } from "@bitbaum/design-tokens/brand";

/**
 * Heidi's name, written once (the design-tokens brand contract). Everything
 * that shows it reads it from here: the header and footer, the assistant's
 * name in a group thread (`ASSISTANT_NAME`), and the contact address
 * (`CONTACT_EMAIL`), which `site.ts` passes on.
 *
 * Every value is what the live site says today: the domain is the one the
 * canonical links name, the promise is the English footer line, the contact
 * is the one address the site already shows. The deployed origin is still
 * `SITE_URL` (site.ts) while the move from heidi.orangecat.ch finishes.
 *
 * `design-tokens-brand-check` counts the name typed anywhere else against
 * the baseline in package.json; the count may only fall.
 */
export const brand = defineBrand({
  name: "Heidi",
  slug: "heidi",
  domain: "fragheidi.ch",
  promise: "Understand Swiss German, then take part.",
  contactEmail: "cato@orangecat.ch",
});
