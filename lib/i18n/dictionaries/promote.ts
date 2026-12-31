import type { AdminLang } from "../admin-lang.ts";
import { ASSISTANT_NAME as B } from "../../config/site.ts";

/** The words of `/manage/promote` (`lib/kits/promote`), and of the message an invitation travels in. */
export type PromoteWords = {
  where: string;
  whereLead: string;
  change: string;
  next: string;
  minutes: string;
  open: string;
  /** On the front page, before a place is chosen. */
  choose: string;
  rest: string;
  restUntil: string;
  restNever: string;
  saved: string;
  why: string;
  texts: string;
  means: string;
  send: string;
  copy: string;
  copied: string;
  or: string;
  sms: string;
  mail: string;
  subject: string;
  post: string;
  otherPost: string;
  noPost: string;
  sheet: string;
  sheetLead: string;
  print: string;
  back: string;
  doors: string;
  after: string;
  note: string;
  noteHint: string;
  done: string;
  all: string;
  states: { new: string; due: string; done: string };
  answers: string;
  answersLead: string;
  rules: string;
  source: string;
  log: string;
  logNone: string;
  stuck: string;
  stuckLink: string;
  inviteIn: string;
  inviteMessage: string;
  readIn: string;
  /** The button in the phone's tab bar: one short word, never cut off. */
  tab: string;
  /** The walkthrough (`lib/config/manage-guide`). `length` may carry {n}, the number of steps. */
  tour: { name: string; start: string; length: string; try: string; doneTitle: string; doneLead: string; first: string; again: string };
};

export const PROMOTE_WORDS: Readonly<Record<AdminLang, PromoteWords>> = {
  en: {
    where: "Where do you want to spread the word?",
    whereLead: "You get steps that fit the place. You can change it any time.",
    change: "Change place",
    next: "Your next step",
    minutes: "about {n} minutes",
    open: "Open the step",
    choose: "Choose a place",
    rest: "Nothing to do right now",
    restUntil: "The next step is due on {date}. If you feel like doing more, choose one below.",
    restNever: "If you feel like doing more, choose one below.",
    saved: "Saved. Thank you!",
    why: "Why",
    texts: "The words are ready",
    means: "What it says",
    send: "Send",
    copy: "Copy",
    copied: "Copied",
    or: "Or open it straight in",
    sms: "Messages",
    mail: "Mail",
    subject: "Something for you",
    post: "The ready post",
    otherPost: "Show another post",
    noPost: "Every ready post has been used. New ones come with every new conversation.",
    sheet: "Open the sheet to print",
    sheetLead: "One page. No printer? A copy shop prints it from your phone.",
    print: "Print",
    back: "Back",
    doors: "Pages you need",
    after: "When you are done",
    note: "What happened? What did people say?",
    noteHint: "Optional. Leave names out.",
    done: "Done",
    all: "All steps",
    states: { new: "not done yet", due: "due again", done: "done on {date}" },
    answers: "What people say, and what you can answer",
    answersLead: "Tap a sentence.",
    rules: "Good to know",
    source: "Source",
    log: "What has been done",
    logNone: "Nothing yet. The first step is waiting above.",
    stuck: "Stuck, or something is unclear?",
    stuckLink: "Write to us",
    inviteIn: "Language of the invitation",
    inviteMessage: `Hi! I would like you to help me with ${B}. Open this link, sign in or create an account, and press “Accept the invitation”. It works for one week and for one person: {link}`,
    readIn: "Read this in",
    tab: "Share",
    tour: { name: "First steps", start: "Show me around", length: "{n} short steps, about two minutes. Touch the page at any time to use it yourself.", try: "Try it:", doneTitle: "That was all of it.", doneLead: "Your first step is waiting. It takes about ten minutes.", first: "To my first step", again: "Watch again" },
  },
  de: {
    where: "Wo möchtest du davon erzählen?",
    whereLead: "Du bekommst Schritte, die zum Ort passen. Ändern kannst du das jederzeit.",
    change: "Ort ändern",
    next: "Dein nächster Schritt",
    minutes: "etwa {n} Minuten",
    open: "Schritt öffnen",
    choose: "Ort wählen",
    rest: "Im Moment ist nichts zu tun",
    restUntil: "Der nächste Schritt ist am {date} dran. Wenn du mehr machen magst, wähl unten einen aus.",
    restNever: "Wenn du mehr machen magst, wähl unten einen aus.",
    saved: "Gespeichert. Danke!",
    why: "Warum",
    texts: "Die Worte stehen bereit",
    means: "Was da steht",
    send: "Senden",
    copy: "Kopieren",
    copied: "Kopiert",
    or: "Oder gleich öffnen in",
    sms: "SMS",
    mail: "E-Mail",
    subject: "Etwas für dich",
    post: "Der fertige Beitrag",
    otherPost: "Anderen Beitrag zeigen",
    noPost: "Alle fertigen Beiträge sind gebraucht. Mit jedem neuen Gespräch kommen neue dazu.",
    sheet: "Blatt zum Drucken öffnen",
    sheetLead: "Eine Seite. Kein Drucker? Ein Copyshop druckt es ab deinem Handy.",
    print: "Drucken",
    back: "Zurück",
    doors: "Seiten, die du brauchst",
    after: "Wenn du fertig bist",
    note: "Was ist passiert? Was haben die Leute gesagt?",
    noteHint: "Freiwillig. Lass Namen weg.",
    done: "Erledigt",
    all: "Alle Schritte",
    states: { new: "noch nicht gemacht", due: "wieder dran", done: "gemacht am {date}" },
    answers: "Was die Leute sagen und was du antworten kannst",
    answersLead: "Tipp auf einen Satz.",
    rules: "Gut zu wissen",
    source: "Quelle",
    log: "Was schon gemacht wurde",
    logNone: "Noch nichts. Der erste Schritt wartet oben.",
    stuck: "Kommst du nicht weiter, oder ist etwas unklar?",
    stuckLink: "Schreib uns",
    inviteIn: "Sprache der Einladung",
    inviteMessage: `Hallo! Ich möchte, dass du mir bei ${B} hilfst. Öffne diesen Link, melde dich an oder leg ein Konto an, und drück auf «Einladung annehmen». Er gilt eine Woche und für eine Person: {link}`,
    readIn: "Diese Seite lesen auf",
    tab: "Weitersagen",
    tour: { name: "Erste Schritte", start: "Zeig mir alles", length: "{n} kurze Schritte, etwa zwei Minuten. Tipp jederzeit auf die Seite, um sie selbst zu benutzen.", try: "Probier es aus:", doneTitle: "Das war schon alles.", doneLead: "Dein erster Schritt wartet. Er dauert etwa zehn Minuten.", first: "Zu meinem ersten Schritt", again: "Noch einmal ansehen" },
  },
  ru: {
    where: "Где ты хочешь об этом рассказывать?",
    whereLead: "Шаги будут подходить к этому месту. Поменять можно в любой момент.",
    change: "Поменять место",
    next: "Твой следующий шаг",
    minutes: "около {n} минут",
    open: "Открыть шаг",
    choose: "Выбрать место",
    rest: "Сейчас делать ничего не нужно",
    restUntil: "Следующий шаг будет {date}. Если хочется сделать больше, выбери любой внизу.",
    restNever: "Если хочется сделать больше, выбери любой шаг внизу.",
    saved: "Сохранено. Спасибо!",
    why: "Зачем",
    texts: "Слова уже готовы",
    means: "Что здесь написано",
    send: "Отправить",
    copy: "Скопировать",
    copied: "Скопировано",
    or: "Или сразу открыть в",
    sms: "СМС",
    mail: "Почта",
    subject: "Кое-что для тебя",
    post: "Готовый пост",
    otherPost: "Показать другой пост",
    noPost: "Все готовые посты уже использованы. Новые появятся вместе с новыми разговорами.",
    sheet: "Открыть листок для печати",
    sheetLead: "Одна страница. Нет принтера? В копировальном центре распечатают прямо с телефона.",
    print: "Напечатать",
    back: "Назад",
    doors: "Нужные страницы",
    after: "Когда всё сделано",
    note: "Как всё прошло? Что сказали люди?",
    noteHint: "Можно не заполнять. Имена не пиши.",
    done: "Готово",
    all: "Все шаги",
    states: { new: "ещё впереди", due: "пора повторить", done: "сделано {date}" },
    answers: "Что говорят люди и что можно ответить",
    answersLead: "Нажми на фразу.",
    rules: "Важно знать",
    source: "Источник",
    log: "Что уже сделано",
    logNone: "Пока ничего. Первый шаг ждёт наверху.",
    stuck: "Не получается или что-то непонятно?",
    stuckLink: "Напиши нам",
    inviteIn: "Язык приглашения",
    inviteMessage: `Привет! Мне нужна твоя помощь с ${B}. Открой эту ссылку, войди или создай аккаунт и нажми «Принять приглашение». Ссылка работает одну неделю и для одного человека: {link}`,
    readIn: "Читать на языке",
    tab: "Рассказать",
    tour: { name: "Первые шаги", start: "Показать, как всё устроено", length: "{n} коротких шагов, примерно две минуты. Коснись страницы в любой момент, чтобы пользоваться ею.", try: "Попробуй:", doneTitle: "Вот и всё.", doneLead: "Твой первый шаг уже ждёт. Он займёт около десяти минут.", first: "К моему первому шагу", again: "Посмотреть ещё раз" },
  },
};
export const promoteWords = (lang: AdminLang): PromoteWords => PROMOTE_WORDS[lang];
