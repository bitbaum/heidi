import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "citizenship-interview",
  [
    hear("B1", "Schön, sind Sie da. Worum möchted Sie sich iibürgere lah?", "Schön, dass Sie da sind. Warum möchten Sie sich einbürgern lassen?"),
    say("B1", "Ich läbe sit zwölf Jahr da, und mini Chind gönd da i d Schuel. Ich wett mitbestimme, nöd nur zueluege.", "Ich lebe seit zwölf Jahren hier, und meine Kinder gehen hier in die Schule. Ich möchte mitbestimmen, nicht nur zuschauen."),
    hear("B1", "Was mached Sie i de Gmeind, wänn Sie nöd schaffed?", "Was machen Sie in der Gemeinde, wenn Sie nicht arbeiten?"),
    say("B1", "Am Mittwuch sing ich im Chor, und am Dorffescht hilf ich jedes Jahr am Grill.", "Am Mittwoch singe ich im Chor, und am Dorffest helfe ich jedes Jahr am Grill."),
    hear("B1", "Und wie chömed Sie mit Ihrne Nachbere us?", "Und wie kommen Sie mit Ihren Nachbarn aus?"),
    say("B1", "Guet. Eimal händ mir Striit gha wäge de Waschchuchi. Mir händ zäme gredt, und sithär git s en Plan.", "Gut. Einmal hatten wir Streit wegen der Waschküche. Wir haben zusammen geredet, und seither gibt es einen Plan."),
    hear("B1", "Wie erfahred Sie, was i de Gmeind laufft?", "Wie erfahren Sie, was in der Gemeinde läuft?"),
    say("B1", "Ich läse s Gmeindsblatt. Und letscht Jahr bin ich a de Gmeindsversammlig gsi, eifach zum Zuelose.", "Ich lese das Gemeindeblatt. Und letztes Jahr war ich an der Gemeindeversammlung, einfach zum Zuhören."),
    hear("B1", "Und um was isch es dört gange?", "Und worum ging es dort?"),
    say("B1", "Um es nöis Schuelhuus. Am Schluss hät d Versammlig Ja gseit. Mitstimme han ich no nöd dörfe.", "Um ein neues Schulhaus. Am Schluss hat die Versammlung Ja gesagt. Mitstimmen durfte ich noch nicht."),
    hear("B1", "Wer leitet d Gmeind zwüsche dene Versammlige?", "Wer leitet die Gemeinde zwischen diesen Versammlungen?"),
    say("B1", "De Gmeindrat. D Präsidäntin kenn ich vom Dorffescht, di andere Näme weiss ich ehrlich gseit nöd alli.", "Der Gemeinderat. Die Präsidentin kenne ich vom Dorffest, die anderen Namen weiss ich ehrlich gesagt nicht alle."),
    hear("B1", "Das macht nüt. Über was würded Sie gärn emal abstimme?", "Das macht nichts. Worüber würden Sie gern einmal abstimmen?"),
    say("B1", "Über en sichere Schuelwäg. Bi eus fahred d Auto z schnäll, und vill Eltere händ Angscht.", "Über einen sicheren Schulweg. Bei uns fahren die Autos zu schnell, und viele Eltern haben Angst."),
    hear("B1", "Merci, das isch es schöns Gspröch gsi. Sie ghöred im Mai vo eus.", "Danke, das war ein schönes Gespräch. Sie hören im Mai von uns."),
  ],
  [
    { id: "why-citizen", heard: 0, right: 1, wrong: [5, 11, 9], lesson: "question-word", listen: { word: "iibürgere", means: "einbürgern" } },
    { id: "spare-time", heard: 2, right: 3, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "nöd schaffed", means: "nicht arbeiten" } },
    { id: "neighbours", heard: 4, right: 5, wrong: [11, 9, 13], lesson: "question-word", listen: { word: "Nachbere", means: "Nachbarn" } },
    { id: "who-leads", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "leitet", means: "leitet" } },
  ],
);
