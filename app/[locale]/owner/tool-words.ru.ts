import type { Rail } from "../../../lib/pay/readiness.ts";
import { plural } from "../../../lib/i18n/plural-ru.ts";
import type { ToolWords } from "./tool-words.ts";

/** `tool-words.ts` in Russian: what a code, a way of paying and a model are, without the vocabulary of whoever set them up. */
const RAILS: Record<Rail["id"], string> = {
  plus: "Подписки Plus и Max во франках (через Stripe)",
  plans: "Plus и Max через OrangeCat: один платёж за 30 дней или за год",
  card: "Доступ во франках, один платёж: карта, TWINT, оплата телефоном (через Stripe)",
  bitcoin: "Биткоин (через OrangeCat)",
  codes: "Коды доступа (для организаций, оплата любым способом)",
  model: "Более сильная модель ИИ для тех, кто заплатил",
  voice: "Чтение вслух с сервера (голос Gemini)",
  caps: "Сколько можно пользоваться одному человеку (нужно до любых продаж)",
};

const days = (n: number) => `${n} ${plural(n, "день", "дня", "дней")}`;

export const toolRu: ToolWords = {
  confirmTitle: "Управление",
  codes: {
    title: "Коды доступа",
    lead: "Один код — для одного человека. Доступ начинается, когда человек введёт код на странице оплаты.",
    issuedTitle: "Уже созданы",
    none: "Кодов пока нет.",
    batch: (n, date) => `${days(n)} · создано ${date}`,
    used: (redeemed, issued) => `использовано ${redeemed} из ${issued}`,
    who: "Для кого они",
    count: "Сколько кодов",
    days: "На сколько дней каждый",
    issue: "Создать коды",
    errorFields: (count, max) => `Проверь три поля: имя или название, от 1 до ${count} кодов, от 1 до ${max} дней.`,
    errorFailed: "Коды создать не удалось. Ничего не создано.",
    errorConnection: "Коды создать не удалось. Проверь интернет и попробуй ещё раз.",
    made: (count, label, n) => `${count} ${plural(count, "код", "кода", "кодов")} для: ${label}, каждый на ${days(n)}`,
    once: "Скопируй их сейчас. Они нигде не сохраняются, и показать их снова нельзя. Каждый код вводят на странице {url}, войдя в аккаунт.",
    copy: "Скопировать ссылку и все коды",
    copied: "Скопировано",
  },
  payments: {
    title: "Оплата",
    lead: "Все способы заплатить: какой включён и чего ещё не хватает. Часть настроек задаётся на сервере, остальное — на сайте того, кто принимает платёж.",
    noDatabase: "Здесь нет базы данных, поэтому ничего нельзя ни продать, ни сохранить.",
    details: "Подробности ниже — на английском: это заметки для того, кто настраивает сервер.",
    railTitle: (id) => RAILS[id],
    on: "Включено",
    off: "Выключено",
    proposal: "Предложение (решать тебе, пока не применено):",
    set: "задано",
    optional: "по желанию",
    missing: "не хватает",
    issueCodes: "Создать коды доступа",
  },
  models: {
    title: "Модели ИИ",
    lead: "Ключ, с которым этот сервер обращается к OpenRouter (сервису, через который отвечают разные модели ИИ), в каком порядке модели спрашивают и почему каждую в последний раз пропустили.",
    key: "Ключ OpenRouter",
    noKey: "На этом сервере нет ключа OpenRouter (OPENROUTER_API_KEY).",
    label: "Название ключа в OpenRouter",
    freeTier: "Бесплатный уровень (деньги ни разу не вносили)",
    freeTierIs: { unknown: "не сообщается", yes: "да: 50 обращений к бесплатным моделям в день", no: "нет: деньги внесены" },
    usage: "Потрачено (доллары США)",
    limit: "Предел для ключа / сколько осталось",
    noLimit: "нет",
    order: "В каком порядке спрашивают",
    since: (time) => `С ${time} (время UTC)`,
    tally: (answered, skipped) => `ответов: ${answered} · пропусков: ${skipped}`,
    last: (reason) => `последняя причина: ${reason}`,
  },
};
