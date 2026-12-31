import type { AdminLang } from "../../i18n/admin-lang.ts";
import type { Place } from "../../kits/promote/model.ts";
import { ASSISTANT_NAME as B } from "../site.ts";

const map = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
const groups = (query: string) => `https://www.facebook.com/search/groups/?q=${encodeURIComponent(query)}`;

/**
 * SWITZERLAND, first around Zurich: people who are new here and do not follow
 * what is said around them. Organisations are written to and called from
 * «Growth»; this is what one person can do on foot or with a phone.
 */
export const CH: Place<AdminLang> = {
  id: "ch",
  letters: true,
  name: { en: "Switzerland, Zurich area", de: "Schweiz, Raum Zürich", ru: "Швейцария, район Цюриха" },
  who: {
    en: "People who live in Switzerland and do not yet follow what is said at work, at the doctor’s or in the stairwell.",
    de: "Menschen, die in der Schweiz leben und noch nicht verstehen, was bei der Arbeit, beim Arzt oder im Treppenhaus geredet wird.",
    ru: "Люди, которые живут в Швейцарии и пока не понимают, что говорят на работе, у врача или в подъезде.",
  },
  answersIn: "de",
  steps: [
    {
      id: "try",
      minutes: 10,
      title: { en: "Try it yourself first", de: "Probier es zuerst selbst aus", ru: "Сначала попробуй на себе" },
      why: { en: "You can only tell others about something you know. One conversation is enough.", de: "Weitererzählen kann man nur, was man kennt. Ein Gespräch genügt.", ru: "Рассказать другим можно только о том, что знаешь. Хватит одного разговора." },
      how: [
        { en: "Open the conversation “At the doctor’s” on your phone.", de: "Öffne auf dem Handy das Gespräch «Beim Arzt».", ru: "Открой на телефоне разговор «У врача»." },
        { en: "Go through it to the end. It takes a few minutes.", de: "Mach es bis zum Schluss. Es dauert ein paar Minuten.", ru: "Пройди его до конца. Это несколько минут." },
        { en: "Was something unclear or annoying? Write it below. That helps us most.", de: "War etwas unklar oder mühsam? Schreib es unten auf. Das hilft uns am meisten.", ru: "Что-то было непонятно или раздражало? Напиши об этом внизу. Это нам поможет больше всего." },
      ],
      doors: [{ label: { en: "Open the conversation", de: "Gespräch öffnen", ru: "Открыть разговор" }, path: "situations/doctor?learn=gsw-zh" }],
    },
    {
      id: "friends",
      minutes: 10,
      title: { en: "Tell three people you know", de: "Erzähl es drei Menschen, die du kennst", ru: "Расскажи трём знакомым" },
      why: { en: "People believe somebody they know more than any advertisement. And they tell you honestly what is wrong.", de: "Bekannten glaubt man mehr als jeder Werbung. Und sie sagen dir ehrlich, was nicht stimmt.", ru: "Знакомым верят больше, чем любой рекламе. И они честно скажут, что не так." },
      how: [
        { en: "Think of three people who are new here, or who work with people who are.", de: "Überleg dir drei Menschen, die neu hier sind oder mit solchen Menschen arbeiten.", ru: "Вспомни троих, кто здесь недавно или работает с такими людьми." },
        { en: "Send each of them the message below. Add a word of your own.", de: "Schick jedem die Nachricht unten. Schreib ein eigenes Wort dazu.", ru: "Отправь каждому сообщение внизу. Добавь пару слов от себя." },
        { en: "Ask again after two days: did you try it?", de: "Frag nach zwei Tagen nach: Hast du es ausprobiert?", ru: "Через два дня спроси: получилось попробовать?" },
      ],
      texts: [
        {
          id: "friend-de",
          in: "de",
          to: { en: "In German", de: "Auf Deutsch", ru: "По-немецки" },
          path: "?learn=gsw-zh",
          text: {
            de: `Hoi! Ich helfe mit, ${B} bekannt zu machen. Damit lernt man verstehen, was hier geredet wird: bei der Arbeit, beim Arzt, im Klassenchat. Der Kurs ist gratis und braucht kein Konto. Probier es fünf Minuten auf dem Handy und sag mir ehrlich, was mühsam ist: {link}`,
            en: `Hi! I help spread the word about ${B}. It teaches you to follow what people say here: at work, at the doctor’s, in the school chat. The course is free and needs no account. Try it for five minutes on your phone and tell me honestly what is awkward: {link}`,
            ru: `Привет! Я помогаю рассказывать о ${B}. С ним учатся понимать, что здесь говорят: на работе, у врача, в школьном чате. Курс бесплатный, аккаунт не нужен. Попробуй пять минут на телефоне и честно скажи, что неудобно: {link}`,
          },
        },
        {
          id: "friend-ru",
          in: "ru",
          to: { en: "In Russian", de: "Auf Russisch", ru: "По-русски" },
          path: "?learn=de-ch",
          text: {
            ru: `Привет! Я помогаю рассказывать о ${B}. Это сайт, где тренируют разговоры, которые бывают в Швейцарии: у врача, в общине, на работе. Немецкий, французский, итальянский, романшский, цюрихский диалект и английский, с объяснениями на русском. Курс бесплатный, аккаунт не нужен: {link}`,
            en: `Hi! I help spread the word about ${B}. It is a website where you practice the conversations you have in Switzerland: at the doctor’s, at the town office, at work. German, French, Italian, Romansh, Zurich dialect and English, explained in Russian. The course is free and needs no account: {link}`,
            de: `Hallo! Ich helfe mit, ${B} bekannt zu machen. Das ist eine Website, auf der man die Gespräche übt, die es in der Schweiz gibt: beim Arzt, bei der Gemeinde, bei der Arbeit. Deutsch, Französisch, Italienisch, Rätoromanisch, Zürichdeutsch und Englisch, auf Russisch erklärt. Der Kurs ist gratis und braucht kein Konto: {link}`,
          },
        },
      ],
    },
    {
      id: "group",
      minutes: 15,
      again: 7,
      posts: true,
      title: { en: "Write in one group", de: "Schreib in eine Gruppe", ru: "Напиши в одну группу" },
      why: { en: "In a group for people who are new here, one post reaches many people at once.", de: "In einer Gruppe für Neuzugezogene erreicht ein Beitrag viele Menschen auf einmal.", ru: "В группе для недавно приехавших один пост увидят сразу многие." },
      how: [
        { en: "Choose one group, best one you are already in.", de: "Wähl eine Gruppe, am besten eine, in der du schon bist.", ru: "Выбери одну группу, лучше ту, где ты уже есть." },
        { en: "Read its rules. If posts about products need permission, ask the admin first.", de: "Lies die Regeln. Braucht es für solche Beiträge eine Erlaubnis, frag zuerst die Leitung.", ru: "Прочитай правила. Если на такие посты нужно разрешение, сначала спроси администратора." },
        { en: "Copy the ready post, paste it into the group, send it. Then come back and press “Done”.", de: "Kopier den fertigen Beitrag, füg ihn in der Gruppe ein, schick ihn ab. Komm dann zurück und drück «Erledigt».", ru: "Скопируй готовый пост, вставь его в группу и отправь. Потом вернись сюда и нажми «Готово»." },
      ],
      doors: [
        { label: { en: "Facebook: new in Zurich", de: "Facebook: neu in Zürich", ru: "Facebook: новые жители Цюриха" }, url: groups("expats zurich") },
        { label: { en: "Facebook: Russian speakers in Switzerland", de: "Facebook: Russischsprachige in der Schweiz", ru: "Facebook: русские в Швейцарии" }, url: groups("русские в швейцарии") },
        { label: { en: "LinkedIn", de: "LinkedIn", ru: "LinkedIn" }, url: "https://www.linkedin.com/feed/" },
      ],
    },
    {
      id: "visit",
      minutes: 45,
      again: 7,
      sheet: true,
      title: { en: "Take a sheet to one place", de: "Bring ein Blatt an einen Ort", ru: "Отнеси листок в одно место" },
      why: { en: "A sheet on a notice board works for weeks, also for people who are in no group.", de: "Ein Blatt am Anschlagbrett wirkt wochenlang, auch bei Menschen, die in keiner Gruppe sind.", ru: "Листок на доске объявлений работает неделями, в том числе для тех, кого нет ни в каких группах." },
      how: [
        { en: "Print the sheet, five copies. The code on it opens the website.", de: "Druck das Blatt fünfmal aus. Der Code darauf öffnet die Website.", ru: "Распечатай листок, пять штук. Код на нём открывает сайт." },
        { en: "Choose one place near you from the links below.", de: "Wähl über die Links unten einen Ort in deiner Nähe.", ru: "Выбери по ссылкам внизу одно место рядом с тобой." },
        { en: "Always ask before you put it up. The words are ready below.", de: "Frag immer, bevor du es aufhängst. Die Worte stehen unten bereit.", ru: "Всегда спрашивай, прежде чем повесить. Готовые слова внизу." },
      ],
      doors: [
        { label: { en: "Map: community centers", de: "Karte: Gemeinschaftszentren", ru: "Карта: районные центры" }, url: map("Gemeinschaftszentrum Zürich") },
        { label: { en: "Map: libraries", de: "Karte: Bibliotheken", ru: "Карта: библиотеки" }, url: map("PBZ Bibliothek Zürich") },
        { label: { en: "Map: language schools", de: "Karte: Sprachschulen", ru: "Карта: языковые школы" }, url: map("Sprachschule Zürich") },
      ],
      texts: [
        {
          id: "counter",
          in: "de",
          how: "say",
          to: { en: "At the counter", de: "An der Theke", ru: "У стойки" },
          text: {
            de: `Guten Tag! Ich heisse {name}. Ich helfe bei ${B} mit. Damit lernen Menschen, die neu hier sind, zu verstehen, was geredet wird. Der Kurs ist gratis. Darf ich dieses Blatt bei Ihnen aufhängen?`,
            en: `Hello! My name is {name}. I help with ${B}. It teaches people who are new here to follow what is said. The course is free. May I put up this sheet here?`,
            ru: `Здравствуйте! Меня зовут {name}. Я помогаю ${B}: это курс, где недавно приехавшие учатся понимать, что говорят вокруг. Он бесплатный. Можно повесить у вас этот листок?`,
          },
        },
      ],
    },
    {
      id: "listen",
      minutes: 15,
      again: 14,
      title: { en: "Ask one person how it went", de: "Frag jemanden, wie es war", ru: "Спроси одного человека, как всё прошло" },
      why: { en: "What people tell you decides what we build next. An honest “this is bad” is worth more than praise.", de: "Was die Leute dir sagen, entscheidet, was wir als Nächstes bauen. Ein ehrliches «das ist schlecht» ist mehr wert als Lob.", ru: "То, что тебе скажут люди, решает, что мы сделаем дальше. Честное «это плохо» ценнее похвалы." },
      how: [
        { en: "Choose somebody who has tried it. Ask the three questions below.", de: "Wähl jemanden, der es ausprobiert hat. Stell die drei Fragen unten.", ru: "Выбери того, кто уже попробовал. Задай три вопроса, которые внизу." },
        { en: "Only listen. Do not defend anything.", de: "Hör nur zu. Verteidige nichts.", ru: "Просто слушай. Ничего не защищай." },
        { en: "Write their words into the box below. Leave names out.", de: "Schreib ihre Worte in das Feld unten. Lass Namen weg.", ru: "Запиши их слова в поле внизу. Имена не нужны." },
      ],
      texts: [
        {
          id: "questions",
          in: "de",
          to: { en: "Three questions", de: "Drei Fragen", ru: "Три вопроса" },
          text: {
            de: "Darf ich drei kurze Fragen stellen? 1. Was war unklar oder mühsam? 2. Wo verstehst du die Leute hier am wenigsten? 3. Wem könnte das noch helfen?",
            en: "May I ask three short questions? 1. What was unclear or awkward? 2. Where do you follow people here the least? 3. Who else could use this?",
            ru: "Можно три коротких вопроса? 1. Что было непонятно или неудобно? 2. Где тебе труднее всего понимать людей здесь? 3. Кому ещё это могло бы пригодиться?",
          },
        },
      ],
    },
  ],
  answers: [
    {
      they: { de: "Was kostet das?", en: "What does it cost?", ru: "Сколько это стоит?" },
      you: { de: "Der ganze Kurs ist gratis. Du kannst sofort anfangen, ohne Konto.", en: "The whole course is free. You can start right away, without an account.", ru: "Весь курс бесплатный. Начать можно сразу, без аккаунта." },
    },
    {
      they: { de: "Muss ich etwas herunterladen?", en: "Do I have to download anything?", ru: "Надо что-то скачивать?" },
      you: { de: "Nein. Es öffnet sich direkt im Browser des Handys.", en: "No. It opens right in your phone’s browser.", ru: "Нет. Сайт открывается прямо в телефоне." },
    },
    {
      they: { de: "Ist das künstliche Intelligenz?", en: "Is this artificial intelligence?", ru: "Это искусственный интеллект?" },
      you: { de: "Im Chat antwortet eine KI, und sie kann sich irren. Die Lektionen und Gespräche des Kurses stehen im Voraus bereit.", en: "In the chat an AI answers, and it can be wrong. The course’s lessons and conversations are ready beforehand.", ru: "В чате отвечает ИИ, и он может ошибаться. Уроки и разговоры курса готовы заранее." },
    },
    {
      they: { de: "Nein, danke.", en: "No, thank you.", ru: "Нет, спасибо." },
      you: { de: "In Ordnung, danke für die Antwort.", en: "All right, thank you for telling me.", ru: "Хорошо, спасибо за ответ." },
    },
  ],
  rules: [
    { text: { en: "Always say that you help with it. Never pretend to have found it by chance.", de: "Sag immer, dass du mithilfst. Tu nie so, als hättest du es zufällig entdeckt.", ru: "Всегда говори, что ты в этом участвуешь. Никогда не делай вид, что это случайная находка." } },
    { text: { en: "Say only what is true today. Promise no results and no dates.", de: "Sag nur, was heute stimmt. Versprich keine Erfolge und keine Termine.", ru: "Говори только то, что есть сегодня. Не обещай результатов и сроков." } },
    { text: { en: "Write to somebody you do not know only once. If they say no or do not answer, leave it at that.", de: "Schreib Menschen, die du nicht kennst, nur einmal. Bei einem Nein oder ohne Antwort bleibt es dabei.", ru: "Незнакомому человеку пиши только один раз. Если он отказался или не ответил, на этом всё." } },
    { text: { en: "Pay for nothing. Everything here works without money.", de: "Bezahl nichts. Alles hier geht ohne Geld.", ru: "Ни за что не плати. Всё здесь делается без денег." } },
  ],
};
