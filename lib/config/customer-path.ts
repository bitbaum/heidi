import type { AdminLang } from "../i18n/admin-lang.ts";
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

export function customerPath(segment: string, lang: AdminLang, who: { from: string }): PathStep[] {
  const t = (de: string, en: string, ru: string) => ({ de, en, ru })[lang];
  const page = positioningOf(segment).proof;
  const demo = `${SITE_URL}${href(lang, "organisations/demo")}`;
  // As somebody out of a list, so the mail is the one an organisation from a list gets.
  const unit = { key: "example", name: EXAMPLE.organisation, sites: [{ id: "example", name: EXAMPLE.organisation, segment, place: { town: "Musterdorf" } }], inFocus: 0, status: "working" } as unknown as MarketUnit;
  const them = prospectFromUnit(unit, [], 0);
  const lead = { locale: "de" as const, name: EXAMPLE.person, organisation: EXAMPLE.organisation, orgId: TOKEN, joinToken: TOKEN };
  const day = (n: number) => t(`Tag ${n}`, `Day ${n}`, `День ${n}`);
  const mails: PathStep[] = CADENCE.slice(1).map((n, i) => ({
    id: `mail-${i + 2}`,
    who: "you",
    when: t(`${day(n)}, nur ohne Antwort`, `${day(n)}, only without an answer`, `${day(n)}, только если нет ответа`),
    title: i === CADENCE.length - 2 ? t("Du verabschiedest dich", "You say goodbye", "Ты прощаешься") : t("Du schreibst noch einmal", "You write again", "Ты пишешь ещё раз"),
    mail: draftFor(them, i + 1, { ...who, name: EXAMPLE.person }),
  }));
  return [
    { id: "mail-1", who: "you", when: day(0), title: t("Du schreibst die erste E-Mail", "You write the first e-mail", "Ты пишешь первое письмо"), text: t("Unter «Wachstum» liegt sie bereit. Du liest sie, änderst sie und sendest sie.", "It is ready under “Growth”. You read it, change it and send it.", "Готовое письмо лежит в разделе «Продажи». Ты читаешь его, меняешь и отправляешь."), mail: draftFor(them, 0, { ...who, name: EXAMPLE.person }) },
    { id: "page", who: "them", when: t("Wenn sie auf den Link tippen", "When they tap the link", "Когда они нажмут на ссылку"), title: t("Sie sehen die Seite für ihre Branche und probieren eine Situation", "They see the page for their sector and try a situation", "Они видят страницу для своей отрасли и пробуют одну ситуацию"), text: t("Auf dem Handy, ohne Konto. Am Ende steht, wie sie einen Pilot starten.", "On their phone, without an account. The end says how to start a pilot.", "На телефоне, без аккаунта. В конце написано, как начать пробный период."), link: { label: t("Diese Seite öffnen", "Open this page", "Открыть эту страницу"), href: page } },
    { id: "call", who: "you", when: t("Statt der E-Mail oder danach", "Instead of the e-mail, or after it", "Вместо письма или после него"), title: t("Du rufst an und schickst danach den Link", "You call, and send the link afterwards", "Ты звонишь, а потом присылаешь ссылку"), text: t("Der Leitfaden steht oben. Diese E-Mail liegt nach dem Anruf bereit.", "The guide is above. This e-mail is ready after the call.", "Подсказки для разговора наверху. Это письмо готово сразу после звонка."), mail: afterCallMail("info", { name: EXAMPLE.person, link: page, from: who.from }) },
    ...mails,
    { id: "example", who: "them", when: t("Bevor sie sich entscheiden", "Before they decide", "Прежде чем они решат"), title: t("Sie sehen an einem erfundenen Team, was Leitung und Mitarbeitende bekommen", "They see with an invented team what the lead and the staff get", "На примере выдуманной команды они видят, что получают руководитель и сотрудники"), link: { label: t("Beispiel öffnen", "Open the example", "Открыть пример"), href: demo } },
    { id: "request", who: "them", when: t("Wenn sie es ausprobieren wollen", "When they want to try it", "Когда они захотят попробовать"), title: t("Sie füllen ein kurzes Formular aus", "They fill in a short form", "Они заполняют короткую форму"), link: { label: t("Formular öffnen", "Open the form", "Открыть форму"), href: `${SITE_URL}${href(lang, "organisations")}#pilot` } },
    { id: "start", who: "auto", when: t("Sofort", "At once", "Сразу"), title: t(`${ASSISTANT_NAME} schickt den Link, der den Pilot öffnet`, `${ASSISTANT_NAME} sends the link that opens the pilot`, `${ASSISTANT_NAME} присылает ссылку, которая открывает пробный период`), text: t("Ein Knopf, und die Seite ihres Teams ist offen. Du bekommst eine E-Mail.", "One button, and their team's page is open. You get an e-mail.", "Одна кнопка, и страница их команды открыта. Тебе придёт письмо."), mail: plain(requestMail({ locale: "de", organisation: EXAMPLE.organisation, startToken: TOKEN })) },
    { id: "remind", who: "auto", when: t("Nach zwei Tagen, nur wenn der Link unbenutzt ist", "After two days, only if the link is unused", "Через два дня, только если ссылку не открыли"), title: t("Eine Erinnerung, einmal", "One reminder, once", "Одно напоминание, один раз"), mail: plain(remindMail({ locale: "de", organisation: EXAMPLE.organisation, startToken: TOKEN })) },
    { id: "welcome", who: "auto", when: t("Wenn die Seite offen ist", "When the page is open", "Когда страница открыта"), title: t("Die Leitung bekommt die fertige Nachricht an ihr Team", "The lead gets the ready message for their team", "Руководитель получает готовое сообщение для своей команды"), mail: plain(leadMail("welcome", lead)) },
    { id: "team", who: "them", when: t("In den nächsten Tagen", "In the next days", "В следующие дни"), title: t("Das Team tritt bei und übt, jede Person auf ihrem Handy", "The team joins and practices, each on their own phone", "Команда присоединяется и занимается, каждый на своём телефоне"), text: t("Jede Person sieht ihren Kurs und den nächsten Schritt. Das Beispiel zeigt beides.", "Each person sees their course and the next step. The example shows both.", "Каждый видит свой курс и следующий шаг. В примере показано и то, и другое."), link: { label: t("Beispiel öffnen", "Open the example", "Открыть пример"), href: demo } },
    { id: "result", who: "auto", when: t("Wenn das Team fertig ist", "When the team is done", "Когда команда закончит"), title: t("Die Leitung bekommt das Ergebnis und kann eine Offerte verlangen", "The lead gets the result and can ask for an offer", "Руководитель получает результат и может запросить предложение"), mail: plain(leadMail("result", lead)) },
    { id: "offer", who: "you", when: t("Wenn sie weitermachen wollen", "When they want to go on", "Когда они захотят продолжить"), title: t("Du machst die Offerte", "You make the offer", "Ты делаешь предложение"), text: t("Der Wunsch kommt per E-Mail und steht unter «Organisationen». Dort antwortest du.", "Their wish comes by e-mail and is under “Organizations”. You answer there.", "Запрос придёт письмом и появится в разделе «Организации». Там ты и отвечаешь.") },
  ];
}
