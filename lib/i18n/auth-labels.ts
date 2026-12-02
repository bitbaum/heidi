import { authLabelsFor, type AuthLabels } from "@bitbaum/accountkit/auth";
import type { Locale } from "./locales.ts";

/**
 * The words of the account screens (sign in, create an account, your account)
 * come from @bitbaum/accountkit, the same in every fleet product. Heidi only
 * says what its roles are called: a customer here is a learner.
 *
 * Swiss German falls back to Standard German (the package does that): these
 * are forms, and a form is the one place a learner expects the written
 * standard.
 */
const ROLES: Partial<Record<Locale, AuthLabels["account"]["roles"]>> = {
  de: {
    customer: "Lernende",
    helper: "Helfende",
    professional: "Fachperson",
    staff: "Team",
    admin: "Administration",
  },
  fr: {
    customer: "Apprenant·e",
    helper: "Aide",
    professional: "Professionnel·le",
    staff: "Équipe",
    admin: "Administration",
  },
  it: {
    customer: "Chi impara",
    helper: "Aiuto",
    professional: "Professionista",
    staff: "Team",
    admin: "Amministrazione",
  },
  rm: {
    customer: "Emprendist",
    helper: "Agid",
    professional: "Persuna spezialisada",
    staff: "Team",
    admin: "Administraziun",
  },
  ru: {
    customer: "Учащийся",
    helper: "Помощник",
    professional: "Специалист",
    staff: "Команда",
    admin: "Администратор",
  },
};
ROLES.gsw = ROLES.de;

/**
 * The shared sign-in button names Google and GitHub, and a tap on it opens the
 * shared sign-in's own page, where the provider is chosen: two steps behind a
 * label that promised one (QA, 2026-12-02). The package cannot send a person
 * straight to one provider through that broker (`idp_hint` is OrangeCat's),
 * so the label says what happens instead of what it leads to.
 */
const CHOOSE_ON_NEXT: Record<Locale, string> = {
  en: "Continue, then choose {providers}",
  de: "Weiter, dann {providers} wählen",
  fr: "Continuer, puis choisir {providers}",
  // Forms are in the written standard in Swiss German too (see above).
  gsw: "Weiter, dann {providers} wählen",
  it: "Continua, poi scegli {providers}",
  rm: "Cuntinuar, lura tscherner {providers}",
  ru: "Продолжить, затем выбрать: {providers}",
};

export function authLabels(locale: Locale): AuthLabels {
  const labels = { ...authLabelsFor(locale), withSigninProviders: CHOOSE_ON_NEXT[locale] };
  const roles = ROLES[locale];
  return roles ? { ...labels, account: { ...labels.account, roles } } : labels;
}
