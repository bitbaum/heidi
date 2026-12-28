import { CADENCE, type PathStep } from "@bitbaum/adminkit/growth";
import { leadMail, requestMail, remindMail, type Mail } from "../mail/pilot-mail.ts";
import { href } from "../i18n/routes.ts";
import { afterCallMail } from "./call-guide.ts";
import type { MarketUnit } from "../kits/crm/market.ts";
import { draftFor, positioningOf, prospectFromUnit } from "./growth.ts";
import { ASSISTANT_NAME, SITE_URL } from "./site.ts";

/**
 * WHAT A CUSTOMER GETS AND SEES, in order, for whoever sells
 * (`manage/growth/sell`). Every mail comes out of the function that writes
 * the real one, and every link opens the real page, so this cannot describe
 * something nobody gets. Only the organisation in it is invented.
 */
const EXAMPLE = { person: "Frau Beispiel", organisation: "Alterszentrum Beispiel" };
/** Stands where a real link has its secret: opens nothing. */
const TOKEN = "beispiel";

const plain = (m: Mail) => ({ subject: m.subject, body: m.text });

export function customerPath(segment: string, lang: "de" | "en", who: { from: string }): PathStep[] {
  const en = lang === "en";
  const t = (de: string, english: string) => (en ? english : de);
  const page = positioningOf(segment).proof;
  const demo = `${SITE_URL}${href(lang, "organisations/demo")}`;
  // As somebody out of a list, so the mail is the one an organisation from a list gets.
  const unit = { key: "example", name: EXAMPLE.organisation, sites: [{ id: "example", name: EXAMPLE.organisation, segment, place: { town: "Musterdorf" } }], inFocus: 0, status: "working" } as unknown as MarketUnit;
  const them = prospectFromUnit(unit, [], 0);
  const lead = { locale: "de" as const, name: EXAMPLE.person, organisation: EXAMPLE.organisation, orgId: TOKEN, joinToken: TOKEN };
  const day = (n: number) => t(`Tag ${n}`, `Day ${n}`);
  const mails: PathStep[] = CADENCE.slice(1).map((n, i) => ({
    id: `mail-${i + 2}`,
    who: "you",
    when: t(`${day(n)}, nur ohne Antwort`, `${day(n)}, only without an answer`),
    title: i === CADENCE.length - 2 ? t("Du verabschiedest dich", "You say goodbye") : t("Du schreibst noch einmal", "You write again"),
    mail: draftFor(them, i + 1, { ...who, name: EXAMPLE.person }),
  }));
  return [
    { id: "mail-1", who: "you", when: day(0), title: t("Du schreibst die erste E-Mail", "You write the first e-mail"), text: t("Unter «Wachstum» liegt sie bereit. Du liest sie, änderst sie und sendest sie.", "It is ready under “Growth”. You read it, change it and send it."), mail: draftFor(them, 0, { ...who, name: EXAMPLE.person }) },
    { id: "page", who: "them", when: t("Wenn sie auf den Link tippen", "When they tap the link"), title: t("Sie sehen die Seite für ihre Branche und probieren eine Situation", "They see the page for their sector and try a situation"), text: t("Auf dem Handy, ohne Konto. Am Ende steht, wie sie einen Pilot starten.", "On their phone, without an account. The end says how to start a pilot."), link: { label: t("Diese Seite öffnen", "Open this page"), href: page } },
    { id: "call", who: "you", when: t("Statt der E-Mail oder danach", "Instead of the e-mail, or after it"), title: t("Du rufst an und schickst danach den Link", "You call, and send the link afterwards"), text: t("Der Leitfaden steht oben. Diese E-Mail liegt nach dem Anruf bereit.", "The guide is above. This e-mail is ready after the call."), mail: afterCallMail("info", { name: EXAMPLE.person, link: page, from: who.from }) },
    ...mails,
    { id: "example", who: "them", when: t("Bevor sie sich entscheiden", "Before they decide"), title: t("Sie sehen an einem erfundenen Team, was Leitung und Mitarbeitende bekommen", "They see with an invented team what the lead and the staff get"), link: { label: t("Beispiel öffnen", "Open the example"), href: demo } },
    { id: "request", who: "them", when: t("Wenn sie es ausprobieren wollen", "When they want to try it"), title: t("Sie füllen ein kurzes Formular aus", "They fill in a short form"), link: { label: t("Formular öffnen", "Open the form"), href: `${SITE_URL}${href(lang, "organisations")}#pilot` } },
    { id: "start", who: "auto", when: t("Sofort", "At once"), title: t(`${ASSISTANT_NAME} schickt den Link, der den Pilot öffnet`, `${ASSISTANT_NAME} sends the link that opens the pilot`), text: t("Ein Knopf, und die Seite ihres Teams ist offen. Du bekommst eine E-Mail.", "One button, and their team's page is open. You get an e-mail."), mail: plain(requestMail({ locale: "de", organisation: EXAMPLE.organisation, startToken: TOKEN })) },
    { id: "remind", who: "auto", when: t("Nach zwei Tagen, nur wenn der Link unbenutzt ist", "After two days, only if the link is unused"), title: t("Eine Erinnerung, einmal", "One reminder, once"), mail: plain(remindMail({ locale: "de", organisation: EXAMPLE.organisation, startToken: TOKEN })) },
    { id: "welcome", who: "auto", when: t("Wenn die Seite offen ist", "When the page is open"), title: t("Die Leitung bekommt die fertige Nachricht an ihr Team", "The lead gets the ready message for their team"), mail: plain(leadMail("welcome", lead)) },
    { id: "team", who: "them", when: t("In den nächsten Tagen", "In the next days"), title: t("Das Team tritt bei und übt, jede Person auf ihrem Handy", "The team joins and practises, each on their own phone"), text: t("Jede Person sieht ihren Kurs und den nächsten Schritt. Das Beispiel zeigt beides.", "Each person sees their course and the next step. The example shows both."), link: { label: t("Beispiel öffnen", "Open the example"), href: demo } },
    { id: "result", who: "auto", when: t("Wenn das Team fertig ist", "When the team is done"), title: t("Die Leitung bekommt das Ergebnis und kann eine Offerte verlangen", "The lead gets the result and can ask for an offer"), mail: plain(leadMail("result", lead)) },
    { id: "offer", who: "you", when: t("Wenn sie weitermachen wollen", "When they want to go on"), title: t("Du machst die Offerte", "You make the offer"), text: t("Der Wunsch kommt per E-Mail und steht unter «Organisationen». Dort antwortest du.", "Their wish comes by e-mail and is under “Organisations”. You answer there.") },
  ];
}
