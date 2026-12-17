import type { Dictionary } from "./de.ts";
import type { Locale } from "../locales.ts";
import { FR_CH_TEXT, IT_CH_TEXT, RM_TEXT } from "./course-text-from-zero.ts";

/**
 * A COURSE'S OWN WORDS, WHERE ONLY IT CAN SAY THEM (A06).
 *
 * The dictionaries are written for every course: they name the course with
 * `{variety}` and its forms (`course-words.ts`) and make no claim that holds
 * for one course only. Some sentences can only be said about one: «Zurich
 * German has no official spelling … no forms from Bern, Basel or Valais» is
 * the Zurich reading gate, and on a Swiss French page it is false. Those live
 * here, by course and locale, over the shared sentence (`overlay`), so the
 * course they are true of keeps them word for word and every other course,
 * including one added tomorrow, reads the shared one.
 *
 * Interface-language data, kept with the dictionaries (`leak.test.ts`). A
 * key here must exist in the shared dictionaries (`course-text.test.ts`).
 */
export type CourseText = DeepPartial<Dictionary>;

type DeepPartial<T> = T extends string ? string : { [K in keyof T]?: DeepPartial<T[K]> };

export const COURSE_TEXT: Readonly<Record<string, Partial<Record<Locale, CourseText>>>> = {
  "gsw-zh": {
    de: {
      footer: {
        tagline: "Schweizerdeutsch verstehen, und dann mitreden.",
        place: "Kanton Zürich, Schweiz",
      },
      voice: {
        claim: {
          none: "Dieses Gerät hat gar keine deutsche Stimme. Heidi schweigt lieber, als Deutsch mit englischem Mund zu lesen.",
        },
      },
      grammar: {
        lead: "Was Zürichdeutsch für jemanden schwer verständlich macht, der Deutsch schon liest — zuerst das, woran ein Satz ganz scheitert, danach das, was du zwar verstehst, aber nie selbst sagen würdest.",
      },
      reading: {
        lead: "Kurze Texte, die nichts mischen. Kein Hochdeutsch, kein anderer Dialekt, eine Schreibweise.",
        title: "Züridütsch lesen",
        note: "Züridütsch hat keine amtliche Rechtschreibung, und im Netz steht vieles durcheinander. Darum prüft Heidi jeden Text Satz für Satz mit einer festen Regel: keine hochdeutschen Wortformen, keine Formen aus Bern, Basel oder dem Wallis, und eine einzige Schreibweise. Die Regel fängt nur, was sie kennt. Noch hat niemand, der Züridütsch spricht, die Texte für Heidi gelesen.",
        written: {
          lead: "Die Wörter des Kurses zu dem, was dich interessiert, und auf Wunsch ein kurzer Text auf Zürichdeutsch: zu deinem Thema oder zur Nachricht des Tages. Heidi schreibt ihn erst, wenn du drückst, und jeder Satz geht durch dieselbe Prüfung wie die Sätze des Kurses.",
        },
        provenance: {
          unreviewed: "Noch hat niemand, der Züridütsch spricht, diesen Text für Heidi gelesen.",
        },
        ending: {
          words: {
            one: "{n} Wort Züridütsch gelesen.",
            few: "{n} Wörter Züridütsch gelesen.",
            many: "{n} Wörter Züridütsch gelesen.",
            other: "{n} Wörter Züridütsch gelesen.",
          },
        },
      },
    },
    gsw: {
      footer: {
        tagline: "Schwiizerdütsch verstaa, und dänn mitrede.",
        place: "Kanton Züri, Schwiiz",
      },
      voice: {
        claim: {
          none: "Dä Apparat hät gar kei dütschi Stimm. D Heidi seit lieber nüt, als dass si Dütsch mit eme änglische Muul list.",
        },
      },
      grammar: {
        lead: "Was Züridütsch schwer verständlich macht für öpper, wo scho Dütsch liest — zerscht das, wo en Satz ganz dra scheiteret, dänn das, wo du zwar verstaasch, aber nie sälber sege würdisch.",
      },
      reading: {
        lead: "Churzi Text, wo nüt mischled. Kei Hochdütsch, kein andere Dialäkt, ei Schriibwiis.",
        title: "Züridütsch läse",
        note: "Züridütsch hät kei amtlichi Rächtschriibig, und im Netz staht vill durenand. Drum prüeft d Heidi jede Text Satz für Satz mit ere feschte Regle: kei hochdütschi Wortforme, kei Forme vo andere Dialäkt, und ei einzigi Schriibwiis. D Regle fangt nur, was si kännt. Bis jetzt hät niemer, wo Züridütsch redt, die Text für d Heidi gläse.",
        written: {
          lead: "D Wörter vom Kurs zu dem, wo dich interessiert, und wänn du wotsch en churze Täxt uf Züridütsch: zu dim Thema oder zu de Nachricht vom Tag. D Heidi schriibt en erscht, wänn du drucksch, und jede Satz gaht dur di gliich Prüefig wie d Sätz vom Kurs.",
        },
        provenance: {
          unreviewed: "Bis jetzt hät niemer, wo Züridütsch redt, de Text für d Heidi gläse.",
        },
        ending: {
          words: {
            one: "{n} Wort Züridütsch gläse.",
            few: "{n} Wörter Züridütsch gläse.",
            many: "{n} Wörter Züridütsch gläse.",
            other: "{n} Wörter Züridütsch gläse.",
          },
        },
      },
    },
    fr: {
      footer: {
        tagline: "Comprendre le suisse allemand, puis participer.",
        place: "Canton de Zurich, Suisse",
      },
      voice: {
        claim: {
          none: "Cet appareil n'a aucune voix allemande. Heidi préfère se taire plutôt que de lire de l'allemand avec une bouche anglaise.",
        },
      },
      grammar: {
        lead: "Ce qui rend le zurichois difficile à suivre pour quelqu'un qui lit déjà l'allemand — d'abord ce sur quoi une phrase échoue complètement, ensuite ce que tu comprendras sans jamais le dire toi-même.",
      },
      reading: {
        lead: "De courts textes qui ne mélangent rien. Pas d’allemand standard, pas d’autre dialecte, une seule orthographe.",
        title: "Lire le zurichois",
        note: "Le zurichois n’a pas d’orthographe officielle, et beaucoup de ce qu’on trouve en ligne est un mélange. Heidi vérifie donc chaque texte phrase par phrase selon une règle fixe : aucune forme de l’allemand standard, aucune forme de Berne, de Bâle ou du Valais, et une seule orthographe. La règle n’attrape que ce qu’elle connaît. Personne qui parle le zurichois n’a encore lu ces textes pour Heidi.",
        written: {
          lead: "Les mots du cours sur ce qui t’intéresse et, sur demande, un court texte en suisse allemand de Zurich : sur ton thème ou l’actualité du jour racontée à nouveau. Heidi ne l’écrit que quand tu appuies, et chaque phrase passe le même contrôle que celles du cours.",
        },
        provenance: {
          unreviewed: "Personne qui parle le zurichois n’a encore lu ce texte pour Heidi.",
        },
        ending: {
          words: {
            one: "{n} mot de zurichois lu.",
            few: "{n} mots de zurichois lus.",
            many: "{n} mots de zurichois lus.",
            other: "{n} mots de zurichois lus.",
          },
        },
      },
    },
    it: {
      footer: {
        tagline: "Capire lo svizzero tedesco, e poi partecipare.",
        place: "Canton Zurigo, Svizzera",
      },
      voice: {
        claim: {
          none: "Questo apparecchio non ha alcuna voce tedesca. Heidi preferisce tacere piuttosto che leggere il tedesco con una bocca inglese.",
        },
      },
      grammar: {
        lead: "Che cosa rende lo zurighese difficile da seguire per chi già legge il tedesco — prima ciò su cui una frase si blocca del tutto, poi ciò che capirai senza però dirlo mai tu.",
      },
      reading: {
        lead: "Testi brevi che non mescolano niente. Niente tedesco standard, nessun altro dialetto, una sola grafia.",
        title: "Leggere lo zurighese",
        note: "Lo zurighese non ha un’ortografia ufficiale, e molto di ciò che si trova in rete è un miscuglio. Per questo Heidi controlla ogni testo frase per frase con una regola fissa: nessuna forma del tedesco standard, nessuna forma di Berna, Basilea o del Vallese, e una sola grafia. La regola coglie solo ciò che conosce. Nessuno che parla lo zurighese ha ancora letto questi testi per Heidi.",
        written: {
          lead: "Le parole del corso su ciò che ti interessa e, se lo chiedi, un breve testo in svizzero tedesco di Zurigo: sul tuo tema o raccontando la notizia del giorno. Heidi lo scrive solo quando premi, e ogni frase passa lo stesso controllo di quelle del corso.",
        },
        provenance: {
          unreviewed: "Nessuno che parla lo zurighese ha ancora letto questo testo per Heidi.",
        },
        ending: {
          words: {
            one: "{n} parola di zurighese letta.",
            few: "{n} parole di zurighese lette.",
            many: "{n} parole di zurighese lette.",
            other: "{n} parole di zurighese lette.",
          },
        },
      },
    },
    rm: {
      footer: {
        tagline: "Chapir il tudestg svizzer, e lura far part.",
        place: "Chantun Turitg, Svizra",
      },
      voice: {
        claim: {
          none: "Quest apparat n'ha nagina vusch tudestga. Heidi taschai plitost che leger tudestg cun ina bucca englaisa.",
        },
      },
      grammar: {
        lead: "Quai che renda il turitgais difficil da suandar per insatgi che legia gia tudestg — l'emprim quai vi da quai ch'ina frasa faglia dal tut, lura quai che ti chapeschas ma na dissas mai.",
      },
      reading: {
        lead: "Texts curts che na maschaidan nagut. Nagin tudestg da standard, nagin auter dialect, ina suletta ortografia.",
        title: "Leger tudestg da Turitg",
        note: "Il tudestg da Turitg n’ha nagina ortografia uffiziala, ed en la rait è bler ina maschaida. Perquai controllescha Heidi mintga text frasa per frasa cun ina regla fixa: naginas furmas dal tudestg da standard, naginas furmas da Berna, Basilea u dal Vallais, ed ina suletta ortografia. La regla tschiffa mo quai ch’ella enconuscha. Nagin che discurra tudestg da Turitg n’ha anc legì quests texts per Heidi.",
        written: {
          lead: "Ils pleds dal curs davart quai che t’interessa e, sin dumonda, in curt text en tudestg svizzer da Turitg: davart tes tema u la novitad dal di raquintada danovamain. Heidi al scriva pir cura che ti smatgas, e mintga frasa passa la medema controlla sco quellas dal curs.",
        },
        provenance: {
          unreviewed: "Nagin che discurra tudestg da Turitg n’ha anc legì quest text per Heidi.",
        },
        ending: {
          words: {
            one: "{n} pled tudestg da Turitg legì.",
            few: "{n} pleds tudestg da Turitg legids.",
            many: "{n} pleds tudestg da Turitg legids.",
            other: "{n} pleds tudestg da Turitg legids.",
          },
        },
      },
    },
    en: {
      footer: {
        tagline: "Understand Swiss German, then take part.",
        place: "Canton of Zürich, Switzerland",
      },
      voice: {
        claim: {
          none: "This device has no German voice at all, so Heidi stays quiet rather than reading German with an English mouth.",
        },
      },
      grammar: {
        lead: "What makes Zurich German hard to follow for somebody who already reads German — first the things a sentence fails on outright, then the things you will understand but would never say yourself.",
      },
      reading: {
        lead: "Short texts that mix nothing. No Standard German, no other dialect, one spelling.",
        title: "Read Zurich German",
        note: "Zurich German has no official spelling, and much of what is online is a mixture. So Heidi checks every text sentence by sentence against a fixed rule: no Standard German word forms, no forms from Bern, Basel or Valais, and a single spelling. The rule only catches what it knows. Nobody who speaks Zurich German has read these texts for Heidi yet.",
        written: {
          lead: "The course's words for what interests you, and on request a short text in Zurich German: on your topic or retelling the news of the day. Heidi writes it only when you press, and every sentence goes through the same check as the course's own.",
        },
        provenance: {
          unreviewed: "Nobody who speaks Zurich German has read this text for Heidi yet.",
        },
        ending: {
          words: {
            one: "{n} word of Zurich German read.",
            few: "{n} words of Zurich German read.",
            many: "{n} words of Zurich German read.",
            other: "{n} words of Zurich German read.",
          },
        },
      },
    },
    ru: {
      footer: {
        tagline: "Понять швейцарский немецкий — и начать участвовать.",
        place: "Кантон Цюрих, Швейцария",
      },
      voice: {
        claim: {
          none: "На этом устройстве вообще нет немецкого голоса. Хайди лучше промолчит, чем будет читать немецкий английским ртом.",
        },
      },
      grammar: {
        lead: "Из-за чего цюрихский трудно понять тому, кто уже читает по-немецки, — сначала то, на чём фраза рассыпается совсем, потом то, что ты поймёшь, но никогда не произнесёшь.",
      },
      reading: {
        lead: "Короткие тексты, в которых ничего не смешано. Ни литературного немецкого, ни другого диалекта, одно написание.",
        title: "Читать по-цюрихски",
        note: "У цюрихского немецкого нет официальной орфографии, и многое в сети написано вперемешку. Поэтому Heidi проверяет каждый текст по предложениям по твёрдому правилу: никаких форм литературного немецкого, никаких форм из Берна, Базеля или Вале и одно написание. Правило ловит только то, что знает. Никто из говорящих по-цюрихски пока не читал эти тексты для Heidi.",
        written: {
          lead: "Слова курса о том, что тебе интересно, и по запросу короткий текст на цюрихском немецком: на твою тему или пересказ новости дня. Heidi пишет его, только когда ты нажмёшь, и каждое предложение проходит ту же проверку, что и предложения курса.",
        },
        provenance: {
          unreviewed: "Никто из говорящих по-цюрихски пока не читал этот текст для Heidi.",
        },
        ending: {
          words: {
            one: "Прочитано {n} слово по-цюрихски.",
            few: "Прочитано {n} слова по-цюрихски.",
            many: "Прочитано {n} слов по-цюрихски.",
            other: "Прочитано слов по-цюрихски: {n}.",
          },
        },
      },
    },
  },
  // The courses entered from zero (`course-text-from-zero.ts`).
  "fr-ch": FR_CH_TEXT,
  "it-ch": IT_CH_TEXT,
  rm: RM_TEXT,
};
