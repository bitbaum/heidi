import type { AdminLang } from "../../i18n/admin-lang.ts";
import type { Place } from "../../kits/promote/model.ts";
import { ASSISTANT_NAME as B } from "../site.ts";

const map = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
const groups = (query: string) => `https://www.facebook.com/search/groups/?q=${encodeURIComponent(query)}`;

/**
 * THE UNITED STATES, first around San Francisco. The people looked for are
 * Russian speakers who want better English: that course is written, spoken
 * with an American voice and explained in Russian, so nothing has to be
 * built before somebody is told about it. Everything below is something one
 * person can do on foot or with a phone, without money.
 *
 * NO MAILS TO ORGANISATIONS FROM HERE YET: United States law wants a postal
 * address in every business mail, also to companies (CAN-SPAM, FTC guide,
 * read 2026-12-31), and we have none to give.
 */
export const US: Place<AdminLang> = {
  id: "us",
  name: { en: "United States, San Francisco area", de: "USA, Raum San Francisco", ru: "США, район Сан-Франциско" },
  who: {
    en: "People who live in America, speak Russian and want to feel surer in English: at the doctor’s, at a job interview, with neighbors.",
    de: "Menschen, die in Amerika leben, Russisch sprechen und sich im Englischen sicherer fühlen möchten: beim Arzt, im Vorstellungsgespräch, mit den Nachbarn.",
    ru: "Люди, которые живут в Америке, говорят по-русски и хотят увереннее говорить по-английски: у врача, на собеседовании, с соседями.",
  },
  answersIn: "ru",
  steps: [
    {
      id: "try",
      minutes: 10,
      title: { en: "Try it yourself first", de: "Probier es zuerst selbst aus", ru: "Сначала попробуй на себе" },
      why: {
        en: "You can only tell others about something you know. One conversation is enough.",
        de: "Weitererzählen kann man nur, was man kennt. Ein Gespräch genügt.",
        ru: "Рассказать другим можно только о том, что знаешь. Хватит одного разговора.",
      },
      how: [
        { en: "Open the conversation “At the doctor’s” on your phone.", de: "Öffne auf dem Handy das Gespräch «Beim Arzt».", ru: "Открой на телефоне разговор «У врача»." },
        { en: "Go through it to the end. It takes a few minutes.", de: "Mach es bis zum Schluss. Es dauert ein paar Minuten.", ru: "Пройди его до конца. Это несколько минут." },
        { en: "Was something unclear or annoying? Write it below. That helps us most.", de: "War etwas unklar oder mühsam? Schreib es unten auf. Das hilft uns am meisten.", ru: "Что-то было непонятно или раздражало? Напиши об этом внизу. Это нам поможет больше всего." },
      ],
      doors: [{ label: { en: "Open the conversation", de: "Gespräch öffnen", ru: "Открыть разговор" }, path: "situations/doctor?learn=en" }],
    },
    {
      id: "friends",
      minutes: 10,
      title: { en: "Tell three people you know", de: "Erzähl es drei Menschen, die du kennst", ru: "Расскажи трём знакомым" },
      why: {
        en: "People believe somebody they know more than any advertisement. And they tell you honestly what is wrong.",
        de: "Bekannten glaubt man mehr als jeder Werbung. Und sie sagen dir ehrlich, was nicht stimmt.",
        ru: "Знакомым верят больше, чем любой рекламе. И они честно скажут, что не так.",
      },
      how: [
        { en: "Think of three people who would like better English, or who help somebody with it.", de: "Überleg dir drei Menschen, die besser Englisch können möchten oder jemandem dabei helfen.", ru: "Вспомни троих, кто хочет лучше говорить по-английски или кому-то с этим помогает." },
        { en: "Send each of them the message below. Add a word of your own.", de: "Schick jedem die Nachricht unten. Schreib ein eigenes Wort dazu.", ru: "Отправь каждому сообщение внизу. Добавь пару слов от себя." },
        { en: "Ask again after two days: did you try it?", de: "Frag nach zwei Tagen nach: Hast du es ausprobiert?", ru: "Через два дня спроси: получилось попробовать?" },
      ],
      texts: [
        {
          id: "friend",
          in: "ru",
          to: { en: "To somebody who speaks Russian", de: "An jemanden, der Russisch spricht", ru: "Тому, кто говорит по-русски" },
          path: "?learn=en",
          text: {
            ru: `Привет! Я помогаю рассказывать о ${B}. Это сайт, где тренируют английский на настоящих разговорах: у врача, на собеседовании, с соседями. Объяснения на русском, курс бесплатный, регистрация не нужна. Попробуй пять минут на телефоне и честно скажи, что неудобно: {link}`,
            en: `Hi! I help spread the word about ${B}. It is a website where you practice English with real conversations: at the doctor’s, at a job interview, with neighbors. Explanations in Russian, the course is free, no sign-up needed. Try it for five minutes on your phone and tell me honestly what is awkward: {link}`,
            de: `Hallo! Ich helfe mit, ${B} bekannt zu machen. Das ist eine Website, auf der man Englisch mit echten Gesprächen übt: beim Arzt, im Vorstellungsgespräch, mit Nachbarn. Erklärungen auf Russisch, der Kurs ist gratis, ohne Anmeldung. Probier es fünf Minuten auf dem Handy und sag mir ehrlich, was mühsam ist: {link}`,
          },
        },
        {
          id: "moving",
          in: "en",
          to: { en: "To somebody who is moving to Switzerland", de: "An jemanden, der in die Schweiz zieht", ru: "Тому, кто переезжает в Швейцарию" },
          path: "?learn=de-ch",
          text: {
            en: `Hi! You are moving to Switzerland, so this may help. I help spread the word about ${B}, a website where you practice the conversations you will have there, in German, French or Italian, explained in English. The course is free and you do not need an account: {link}`,
            de: `Hallo! Du ziehst in die Schweiz, da hilft dir das vielleicht. Ich helfe mit, ${B} bekannt zu machen: eine Website, auf der man die Gespräche übt, die man dort führt, auf Deutsch, Französisch oder Italienisch, auf Englisch erklärt. Der Kurs ist gratis und braucht kein Konto: {link}`,
            ru: `Привет! Ты переезжаешь в Швейцарию, и это может пригодиться. Я помогаю рассказывать о ${B}: это сайт, где тренируют разговоры, которые там предстоят, на немецком, французском или итальянском, с объяснениями на английском. Курс бесплатный, аккаунт не нужен: {link}`,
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
      why: {
        en: "In a group for Russian speakers, one post reaches many people at once.",
        de: "In einer Gruppe für Russischsprachige erreicht ein Beitrag viele Menschen auf einmal.",
        ru: "В группе для тех, кто говорит по-русски, один пост увидят сразу многие.",
      },
      how: [
        { en: "Choose one group, best one you are already in.", de: "Wähl eine Gruppe, am besten eine, in der du schon bist.", ru: "Выбери одну группу, лучше ту, где ты уже есть." },
        { en: "Read its rules. If posts about products need permission, send the admin the message below first.", de: "Lies die Regeln. Braucht es für solche Beiträge eine Erlaubnis, schick zuerst der Leitung die Nachricht unten.", ru: "Прочитай правила. Если на такие посты нужно разрешение, сначала отправь администратору сообщение внизу." },
        { en: "Copy the ready post, paste it into the group, send it. Then come back and press “Done”.", de: "Kopier den fertigen Beitrag, füg ihn in der Gruppe ein, schick ihn ab. Komm dann zurück und drück «Erledigt».", ru: "Скопируй готовый пост, вставь его в группу и отправь. Потом вернись сюда и нажми «Готово»." },
      ],
      doors: [
        { label: { en: "Facebook: Russian speakers in San Francisco", de: "Facebook: Russischsprachige in San Francisco", ru: "Facebook: русские в Сан-Франциско" }, url: groups("русские сан-франциско") },
        { label: { en: "Facebook: Russian speakers in California", de: "Facebook: Russischsprachige in Kalifornien", ru: "Facebook: русские в Калифорнии" }, url: groups("русские в калифорнии") },
        { label: { en: "Nextdoor: your neighborhood", de: "Nextdoor: deine Nachbarschaft", ru: "Nextdoor: твой район" }, url: "https://nextdoor.com/" },
      ],
      texts: [
        {
          id: "group-admin",
          in: "ru",
          to: { en: "To the group’s admin", de: "An die Leitung der Gruppe", ru: "Администратору группы" },
          path: "?learn=en",
          text: {
            ru: `Здравствуйте! Меня зовут {name}. Я помогаю рассказывать о ${B}: это сайт для тех, кто учит английский, с объяснениями на русском. Курс бесплатный. Можно ли опубликовать об этом один пост в вашей группе? Вот сайт: {link}`,
            en: `Hello! My name is {name}. I help spread the word about ${B}, a website for people learning English, explained in Russian. The course is free. May I publish one post about it in your group? This is the website: {link}`,
            de: `Guten Tag! Ich heisse {name}. Ich helfe mit, ${B} bekannt zu machen: eine Website für Menschen, die Englisch lernen, auf Russisch erklärt. Der Kurs ist gratis. Darf ich darüber einen Beitrag in Ihrer Gruppe veröffentlichen? Das ist die Website: {link}`,
          },
        },
      ],
    },
    {
      id: "visit",
      minutes: 45,
      again: 7,
      sheet: true,
      title: { en: "Take a sheet to one place", de: "Bring ein Blatt an einen Ort", ru: "Отнеси листок в одно место" },
      why: {
        en: "A sheet can hang on a notice board for weeks. It also reaches people who are in no group.",
        de: "Ein Blatt kann wochenlang am Anschlagbrett hängen. Es erreicht auch Menschen, die in keiner Gruppe sind.",
        ru: "Листок может висеть на доске объявлений неделями. Его увидят и те, кого нет ни в каких группах.",
      },
      how: [
        { en: "Print the sheet, five copies. The code on it opens the website.", de: "Druck das Blatt fünfmal aus. Der Code darauf öffnet die Website.", ru: "Распечатай листок, пять штук. Код на нём открывает сайт." },
        { en: "Choose one place near you from the links below.", de: "Wähl über die Links unten einen Ort in deiner Nähe.", ru: "Выбери по ссылкам внизу одно место рядом с тобой." },
        { en: "Always ask before you put it up. The words are ready below.", de: "Frag immer, bevor du es aufhängst. Die Worte stehen unten bereit.", ru: "Всегда спрашивай, прежде чем повесить. Готовые слова внизу." },
      ],
      doors: [
        { label: { en: "Map: Russian grocery stores", de: "Karte: russische Lebensmittelläden", ru: "Карта: русские продуктовые магазины" }, url: map("Russian grocery store San Francisco") },
        { label: { en: "Map: Russian community centers", de: "Karte: russischsprachige Zentren", ru: "Карта: русскоязычные центры" }, url: map("Russian community center San Francisco") },
        { label: { en: "Map: public libraries", de: "Karte: öffentliche Bibliotheken", ru: "Карта: публичные библиотеки" }, url: map("San Francisco Public Library branch") },
      ],
      texts: [
        {
          id: "counter",
          in: "en",
          how: "say",
          to: { en: "At the counter, in English", de: "An der Theke, auf Englisch", ru: "У стойки, по-английски" },
          text: {
            en: `Hi! My name is {name}. I help with ${B}, a free English course for people who speak Russian. May I leave this sheet on your notice board?`,
            de: `Guten Tag! Ich heisse {name}. Ich helfe bei ${B} mit, einem kostenlosen Englischkurs für Menschen, die Russisch sprechen. Darf ich dieses Blatt an Ihr Anschlagbrett hängen?`,
            ru: `Здравствуйте! Меня зовут {name}. Я помогаю ${B}: это бесплатный курс английского для тех, кто говорит по-русски. Можно оставить этот листок на вашей доске объявлений?`,
          },
        },
        {
          id: "counter-ru",
          in: "ru",
          how: "say",
          to: { en: "At the counter, in Russian", de: "An der Theke, auf Russisch", ru: "У стойки, по-русски" },
          text: {
            ru: `Здравствуйте! Меня зовут {name}. Я помогаю ${B}: это бесплатный курс английского с объяснениями на русском. Можно оставить у вас этот листок для покупателей?`,
            en: `Hello! My name is {name}. I help with ${B}, a free English course explained in Russian. May I leave this sheet here for your customers?`,
            de: `Guten Tag! Ich heisse {name}. Ich helfe bei ${B} mit, einem kostenlosen Englischkurs mit Erklärungen auf Russisch. Darf ich dieses Blatt für Ihre Kundschaft hierlassen?`,
          },
        },
      ],
    },
    {
      id: "teacher",
      minutes: 20,
      again: 14,
      title: { en: "Show it to one English teacher", de: "Zeig es einer Englischlehrperson", ru: "Покажи одному учителю английского" },
      why: {
        en: "A teacher has a whole class. If the teacher likes it, all of them hear about it.",
        de: "Eine Lehrperson hat eine ganze Klasse. Gefällt es ihr, erfahren alle davon.",
        ru: "У одного учителя целый класс. Если ему понравится, узнают все.",
      },
      how: [
        { en: "Find an English class for adults near you: at a library, a college, a church.", de: "Such einen Englischkurs für Erwachsene in deiner Nähe: in einer Bibliothek, einem College, einer Kirche.", ru: "Найди рядом курсы английского для взрослых: в библиотеке, колледже, церкви." },
        { en: "Go there before or after class, or call. Say the words below.", de: "Geh vor oder nach der Stunde hin, oder ruf an. Sag die Worte unten.", ru: "Зайди до или после урока или позвони. Скажи слова, которые внизу." },
        { en: "Show one conversation on your phone. Five minutes are enough.", de: "Zeig auf deinem Handy ein Gespräch. Fünf Minuten genügen.", ru: "Покажи на своём телефоне один разговор. Пяти минут хватит." },
      ],
      doors: [
        { label: { en: "Map: English classes for adults", de: "Karte: Englischkurse für Erwachsene", ru: "Карта: курсы английского для взрослых" }, url: map("adult ESL classes San Francisco") },
        { label: { en: "City College: free English classes", de: "City College: kostenlose Englischkurse", ru: "City College: бесплатные курсы английского" }, url: "https://www.ccsf.edu/ESL/" },
      ],
      texts: [
        {
          id: "teacher",
          in: "en",
          how: "say",
          to: { en: "To the teacher", de: "Zur Lehrperson", ru: "Учителю" },
          text: {
            en: `Hello! My name is {name}. I help with ${B}, a website where people practice everyday English conversations. For Russian speakers everything is explained in Russian, and the course is free. Could it help some of your students between classes? I can show you one conversation on my phone. It takes five minutes.`,
            de: `Guten Tag! Ich heisse {name}. Ich helfe bei ${B} mit, einer Website, auf der man englische Alltagsgespräche übt. Für Russischsprachige ist alles auf Russisch erklärt, und der Kurs ist gratis. Könnte das einigen Ihrer Lernenden zwischen den Stunden helfen? Ich kann Ihnen auf dem Handy ein Gespräch zeigen. Es dauert fünf Minuten.`,
            ru: `Здравствуйте! Меня зовут {name}. Я помогаю ${B}: это сайт, где тренируют повседневные разговоры на английском. Для тех, кто говорит по-русски, всё объясняется на русском, и курс бесплатный. Может быть, это поможет кому-то из ваших учеников между уроками? Я могу показать один разговор на телефоне. Это займёт пять минут.`,
          },
        },
      ],
    },
    {
      id: "listen",
      minutes: 15,
      again: 14,
      title: { en: "Ask one person how it went", de: "Frag jemanden, wie es war", ru: "Спроси одного человека, как всё прошло" },
      why: {
        en: "What people tell you decides what we build next. An honest “this is bad” is worth more than praise.",
        de: "Was die Leute dir sagen, entscheidet, was wir als Nächstes bauen. Ein ehrliches «das ist schlecht» ist mehr wert als Lob.",
        ru: "То, что тебе скажут люди, решает, что мы сделаем дальше. Честное «это плохо» ценнее похвалы.",
      },
      how: [
        { en: "Choose somebody who has tried it. Ask the three questions below.", de: "Wähl jemanden, der es ausprobiert hat. Stell die drei Fragen unten.", ru: "Выбери того, кто уже попробовал. Задай три вопроса, которые внизу." },
        { en: "Only listen. Do not defend anything.", de: "Hör nur zu. Verteidige nichts.", ru: "Просто слушай. Ничего не защищай." },
        { en: "Write their words into the box below. Leave names out.", de: "Schreib ihre Worte in das Feld unten. Lass Namen weg.", ru: "Запиши их слова в поле внизу. Имена не нужны." },
      ],
      texts: [
        {
          id: "questions",
          in: "ru",
          to: { en: "Three questions", de: "Drei Fragen", ru: "Три вопроса" },
          text: {
            ru: "Можно три коротких вопроса? 1. Что было непонятно или неудобно? 2. В какой ситуации английский нужен тебе чаще всего? 3. Кому ещё это могло бы пригодиться?",
            en: "May I ask three short questions? 1. What was unclear or awkward? 2. In what situation do you need English most often? 3. Who else could use this?",
            de: "Darf ich drei kurze Fragen stellen? 1. Was war unklar oder mühsam? 2. In welcher Situation brauchst du Englisch am häufigsten? 3. Wem könnte das noch helfen?",
          },
        },
      ],
    },
  ],
  answers: [
    {
      they: { ru: "Сколько это стоит?", en: "What does it cost?", de: "Was kostet das?" },
      you: { ru: "Весь курс бесплатный. Начать можно сразу, без аккаунта.", en: "The whole course is free. You can start right away, without an account.", de: "Der ganze Kurs ist gratis. Du kannst sofort anfangen, ohne Konto." },
    },
    {
      they: { ru: "Надо что-то скачивать?", en: "Do I have to download anything?", de: "Muss ich etwas herunterladen?" },
      you: { ru: "Нет. Сайт открывается прямо в телефоне.", en: "No. It opens right in your phone’s browser.", de: "Nein. Es öffnet sich direkt im Browser des Handys." },
    },
    {
      they: { ru: "Это искусственный интеллект?", en: "Is this artificial intelligence?", de: "Ist das künstliche Intelligenz?" },
      you: { ru: "В чате отвечает ИИ, и он может ошибаться. Уроки и разговоры курса готовы заранее.", en: "In the chat an AI answers, and it can be wrong. The course’s lessons and conversations are ready beforehand.", de: "Im Chat antwortet eine KI, und sie kann sich irren. Die Lektionen und Gespräche des Kurses stehen im Voraus bereit." },
    },
    {
      they: { ru: "Я уже неплохо говорю.", en: "My English is already quite good.", de: "Ich kann schon recht gut Englisch." },
      you: { ru: "Тогда попробуй рабочие разговоры: собеседование, совещание, трудный клиент. Можно вставить описание своей работы, и получится путь из разговоров именно для неё.", en: "Then try the work conversations: an interview, a meeting, a difficult client. You can paste your job description and get a path of conversations for exactly that job.", de: "Dann probier die Gespräche bei der Arbeit: Vorstellungsgespräch, Sitzung, schwierige Kundschaft. Du kannst deine Stellenbeschreibung einfügen und bekommst einen Weg aus Gesprächen für genau diese Arbeit." },
    },
    {
      they: { ru: "Кто это сделал?", en: "Who made it?", de: "Wer hat das gemacht?" },
      you: { ru: "Это проект из Швейцарии. Я помогаю о нём рассказывать.", en: "It is a project from Switzerland. I help spread the word.", de: "Es ist ein Projekt aus der Schweiz. Ich helfe, es bekannt zu machen." },
    },
    {
      they: { ru: "Нет, спасибо.", en: "No, thank you.", de: "Nein, danke." },
      you: { ru: "Хорошо, спасибо за ответ.", en: "All right, thank you for telling me.", de: "In Ordnung, danke für die Antwort." },
    },
  ],
  rules: [
    { text: { en: "Always say that you help with it. Never pretend to have found it by chance.", de: "Sag immer, dass du mithilfst. Tu nie so, als hättest du es zufällig entdeckt.", ru: "Всегда говори, что ты в этом участвуешь. Никогда не делай вид, что это случайная находка." } },
    { text: { en: "Say only what is true today. Promise no results and no dates.", de: "Sag nur, was heute stimmt. Versprich keine Erfolge und keine Termine.", ru: "Говори только то, что есть сегодня. Не обещай результатов и сроков." } },
    { text: { en: "Write to somebody you do not know only once. If they say no or do not answer, leave it at that.", de: "Schreib Menschen, die du nicht kennst, nur einmal. Bei einem Nein oder ohne Antwort bleibt es dabei.", ru: "Незнакомому человеку пиши только один раз. Если он отказался или не ответил, на этом всё." } },
    {
      text: { en: "No mails and no text messages to companies or strangers yet. American law wants a postal address in every business mail, and we do not have one yet. Visits, calls and groups are fine.", de: "Noch keine E-Mails und keine SMS an Firmen oder Fremde. Das amerikanische Gesetz verlangt in jeder geschäftlichen E-Mail eine Postadresse, und wir haben noch keine. Besuche, Anrufe und Gruppen sind in Ordnung.", ru: "Пока никаких писем и СМС компаниям и незнакомым людям. По американскому закону в каждом деловом письме должен быть почтовый адрес, а у нас его ещё нет. Заходить, звонить и писать в группы можно." },
      source: "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business",
    },
    { text: { en: "Pay for nothing. Everything here works without money.", de: "Bezahl nichts. Alles hier geht ohne Geld.", ru: "Ни за что не плати. Всё здесь делается без денег." } },
  ],
};
