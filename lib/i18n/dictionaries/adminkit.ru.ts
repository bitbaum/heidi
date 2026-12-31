import type { GrowthWords } from "@bitbaum/adminkit/growth";
import type { LabelOverrides } from "@bitbaum/adminkit";
import type { AdminLang } from "../admin-lang.ts";

/**
 * Russian for the screens `@bitbaum/adminkit` draws itself (the phone guide,
 * the customer's path, what AI may cost). The package ships German and
 * English; when it ships Russian, this file goes.
 */
const GROWTH: GrowthWords = {
  goal: "Цель",
  before: "Перед звонком",
  call: "Позвонить: {phone}",
  step: "Шаг {n} из {of}",
  listen: "Прислушайся",
  theySay: "Что отвечают?",
  youSay: "Ты говоришь",
  next: "Дальше",
  back: "Назад",
  objections: "Если говорят что-то другое",
  never: "Никогда не говори",
  voicemail: "Никто не берёт трубку: на автоответчик",
  after: "Чем закончилось?",
  outcomes: {
    meeting: "Договорились о встрече",
    interested: "Интересно",
    info: "Просят письмо",
    later: "Позже",
    referral: "Решает кто-то другой",
    no: "Не интересно",
    unreached: "Не дозвонились",
  },
  note: "Заметка (необязательно)",
  until: "Позвонить снова",
  save: "Сохранить",
  saved: "Сохранено.",
  again: "Начать сначала",
  who: { you: "Ты", them: "Они", auto: "Само" },
  mail: "Прочитать письмо",
};

const AI_MONEY: LabelOverrides = {
  aiMoney: {
    noLoss: "{product} не может потерять деньги на ИИ. Платные модели работают только на то, что кто-то уже заплатил.",
    canLose: "{product} может потерять на ИИ не больше {amount} за тридцать дней, до {date}.",
    month: "Последние тридцать дней",
    paidIn: "Заплатили клиенты",
    paidAi: "ИИ для тех, кто платит",
    lossAi: "ИИ для всех остальных, за наш счёт",
    left: "Остаётся {amount}, до комиссий и налогов.",
    unreadable: "Сейчас не удалось прочитать цифры.",
    who: "Кто что получает",
    key: { name: "Со своим ключом для ИИ", gets: "Всё, что даёт этот ключ. Счёт приходит им, а не нам." },
    paying: { name: "С подпиской", gets: "Платные модели не больше чем на {share}% от того, что платит человек. Потом бесплатные модели." },
    others: {
      name: "Все остальные",
      gets: "Бесплатные модели и предложение оформить подписку или подключить свой ключ.",
      subsidised: "Платные модели не больше чем на {amount} на человека за тридцать дней и предложение оформить подписку.",
    },
    plans: "Что это значит для каждого тарифа",
    plan: "Из {price} на модели идёт не больше {models}, а остаётся не меньше {kept}.",
    set: "Настроить",
    fields: {
      keep: { label: "Сколько мы оставляем от каждого платежа (%)", hint: "На комиссии, налоги и прибыль. От {floor} до 100. Если меньше, каждая подписка приносила бы убыток." },
      loss: { label: "Сколько можно потерять за тридцать дней ({currency})", hint: "Сколько мы тратим на тех, кто не платит. 0 значит ничего." },
      person: { label: "Из них не больше на человека ({currency})", hint: "Больше 0, если потери разрешены, и никогда не больше этой суммы." },
      until: { label: "Разрешено до", hint: "День в будущем. После него сумма сама снова станет 0." },
    },
    save: "Сохранить",
    saved: "Сохранено. Действует с этого момента.",
  },
};

/** What to hand the package's growth screens: nothing where it has its own words. */
export const growthKitWords = (lang: AdminLang): Partial<GrowthWords> => (lang === "ru" ? GROWTH : {});
export const aiMoneyWords = (lang: AdminLang): LabelOverrides => (lang === "ru" ? AI_MONEY : {});
