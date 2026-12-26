import type { Lesson } from "./types";

const INTERVIEW_DE = `Wir legen in unserer Firma fest, was eine Zahl bedeutet, damit alle dieselbe Antwort bekommen. Frag mich aus, immer nur eine Frage auf einmal.

Frag zuerst, um welche Zahl es geht und welche Entscheidung daran hängt.

Geh dann die Zweifelsfälle durch: Welcher Tag zählt? Mit oder ohne Umsatzsteuer? Was ist mit Rabatten, Fracht, Rückgaben, Stornos und offenen Bestellungen?

Nenn mir zum Schluss drei echte Fälle, bei denen man streiten könnte, und lass mich entscheiden.

Schreib danach höchstens fünf Zeilen: Name der Zahl, was zählt, was nicht zählt, wo sie herkommt, wer sie verantwortet. Übernimm nur, was ich entschieden habe. Schlag selbst keine Definition vor.`;

const INTERVIEW_EN = `We are agreeing on what a figure means in our company, so that everybody gets the same answer. Interview me, always one question at a time.

First ask which figure it is about and which decision depends on it.

Then go through the doubtful cases: Which day counts? With or without VAT? What about discounts, freight, returns, cancellations and open orders?

At the end, name three real cases people could argue about and let me decide.

Then write at most five lines: name of the figure, what counts, what does not count, where it comes from, who is responsible for it. Only use what I decided. Do not suggest a definition yourself.`;

export const lesson: Lesson = {
  slug: "zahlen-in-bigquery",
  lead: {
    de: "Speichenhof hat alle Zahlen, die es braucht. Sie liegen nur nie nebeneinander.",
    en: "Speichenhof has all the figures it needs. They are just never side by side.",
  },
  story: {
    scene: "daten",
    steps: [
      {
        frame: 0,
        title: { de: "Jedes System kennt nur seinen Teil", en: "Every system knows only its part" },
        text: {
          de: "Was Werbung kostet, steht bei Google. Was sie bringt, steht in der Warenwirtschaft.",
          en: "Google Ads knows what ads cost. The stock system knows what they bring in.",
        },
        alt: {
          de: "Die ganze Firma von oben: Läden, Postfach, Claude, Slack, Warenwirtschaft, Notion und Werbung. Zwischen Werbung und Warenwirtschaft gibt es keinen Weg.",
          en: "The whole company from above: shops, inbox, Claude, Slack, stock system, Notion and ads. There is no path between ads and the stock system.",
        },
      },
      {
        frame: 1,
        title: { de: "Jede Nacht eine Kopie an einen Ort", en: "Every night, a copy to one place" },
        text: {
          de: "BigQuery ist eine Datenbank bei Google Cloud. Diese hier steht in Frankfurt.",
          en: "BigQuery is a database on Google Cloud. This one is in Frankfurt.",
        },
        alt: {
          de: "Neu dazu kommt BigQuery. Wege führen von der Warenwirtschaft und von der Werbung dorthin.",
          en: "BigQuery is added. Paths lead to it from the stock system and from the ads.",
        },
      },
      {
        frame: 2,
        title: { de: "Aus jeder Bestellung wird eine Zeile", en: "Every order becomes a row" },
        text: {
          de: "In einer Tabelle lassen sie sich nach allem sortieren. Hier nach Laden.",
          en: "In a table you can sort them by anything. Here by shop.",
        },
        alt: {
          de: "Alle Zettel stehen in 40 Säulen, eine je Laden, von 14 Bestellungen bis 4.",
          en: "All slips stand in 40 columns, one per shop, from 14 orders down to 4.",
        },
      },
      {
        frame: 3,
        title: { de: "Daraus wächst ein eigener Bericht", en: "A report of your own grows out of it" },
        text: {
          de: "Eine Seite mit den Zahlen, die montags alle brauchen. Mehr nicht.",
          en: "One page with the figures everybody needs on Monday. No more.",
        },
        alt: {
          de: "Neben BigQuery wachsen die Balken einer Auswertung. Janas rote Spielfigur steht davor.",
          en: "Next to BigQuery the bars of a report grow. Jana’s red game piece stands in front of it.",
        },
      },
      {
        frame: 4,
        title: { de: "Den Rest fragst du Claude", en: "Ask Claude for the rest" },
        text: {
          de: "In normalem Deutsch. Claude schreibt die Abfrage, und du kannst sie nachlesen.",
          en: "In plain English. Claude writes the query, and you can read it.",
        },
        alt: {
          de: "Ein Weg führt von BigQuery zu Claude und weiter zu Slack.",
          en: "A path leads from BigQuery to Claude and on to Slack.",
        },
      },
    ],
  },
  exercise: {
    id: "eine-frage",
    heading: { de: "Wie viel haben wir am Montag verkauft?", en: "How much did we sell on Monday?" },
    intro: { de: "Drei Leute bei Speichenhof, drei richtige Antworten. Wähl eine, die ab jetzt für alle gilt.", en: "Three people at Speichenhof, three right answers. Pick the one that counts for everybody from now on." },
  },
  own: {
    heading: { de: "Erst die Bedeutung, dann die Datenbank", en: "First the meaning, then the database" },
    steps: [
      {
        title: { de: "Schreib zu jeder Zahl einen Satz", en: "Write one sentence per figure" },
        text: {
          de: "In einem Test lag KI bei jeder zweiten Frage falsch, mit einer Seite Definitionen nur bei jeder dritten.",
          en: "In one test, AI got every second question wrong. With one page of definitions it was every third.",
        },
      },
      {
        title: { de: "Leg den Datensatz in Frankfurt an", en: "Create the dataset in Frankfurt" },
        text: { de: "Die Region heißt `europe-west3` und lässt sich später nicht mehr ändern.", en: "The region is called `europe-west3` and cannot be changed later." },
      },
      {
        title: { de: "Claude darf nur lesen", en: "Claude may only read" },
        text: {
          de: "`BigQuery Data Viewer` auf diesen einen Datensatz, dazu `BigQuery Job User` und `MCP Tool User`.",
          en: "`BigQuery Data Viewer` on this one dataset, plus `BigQuery Job User` and `MCP Tool User`.",
        },
      },
      {
        title: { de: "Setz ein Limit pro Tag", en: "Set a limit per day" },
        text: {
          de: "Voreingestellt sind 200 TiB. An so einem Tag wären über 1.000 Dollar fällig.",
          en: "The default is 200 TiB. A day like that would cost more than 1,000 dollars.",
        },
      },
    ],
    prompt: { label: { de: "Interview für eine Zahl kopieren", en: "Copy the interview for one figure" }, text: { de: INTERVIEW_DE, en: INTERVIEW_EN } },
  },
  plan: [
    {
      id: "zahl",
      kind: "text",
      label: { de: "Welche Zahl braucht ihr jede Woche?", en: "Which figure do you need every week?" },
      example: { de: "Verkauf pro Tag", en: "Sales per day" },
    },
    {
      id: "definition",
      kind: "long",
      label: { de: "Was genau zählt?", en: "What exactly counts?" },
      example: {
        de: "Verkauft ist eine Bestellung an dem Tag, an dem sie eingeht.",
        en: "An order is sold on the day it arrives.",
      },
    },
    {
      id: "zahl-person",
      kind: "text",
      label: { de: "Wer entscheidet im Zweifel?", en: "Who decides in doubt?" },
      example: { de: "Ines Vogt", en: "Ines Vogt" },
    },
  ],
  notes: [
    {
      de: "Die drei Zahlen der Übung rechnet die Seite aus den 312 erfundenen Mails aus: Wert zum Listenpreis, ohne Umsatzsteuer. Mails, bei denen eine Angabe fehlt oder die keine Bestellung sind, zählen nicht mit. Angenommen ist, dass Kofi am selben Tag verschickt, was bis 15 Uhr im System steht.",
      en: "The page works out the three figures of the exercise from the 312 invented emails: value at list price, without VAT. Emails with a missing detail and emails that are no order do not count. It is assumed that Kofi ships on the same day what is in the system by 3 pm.",
    },
    {
      de: "Google betreibt die Verbindung zwischen Claude und BigQuery selbst. Claude sieht dort, was dein Google-Konto sieht. Eine Antwort hat höchstens 3.000 Zeilen, nach drei Minuten bricht die Abfrage ab. Sperr in Claude zusätzlich das Werkzeug `execute_sql`, dann bleibt nur das Lesen.",
      en: "Google itself runs the connection between Claude and BigQuery. Claude sees what your Google account sees there. An answer has at most 3,000 rows, and a query stops after three minutes. Also block the tool `execute_sql` in Claude, then only reading is left.",
    },
    {
      de: "Der Datensatz liegt in Frankfurt, deine Unterhaltung mit Claude im Team-Abo aber in den USA. Lass Namen aus den Tabellen, die Claude lesen darf, oder kläre das vorher mit dem Datenschutz.",
      en: "The dataset is in Frankfurt, but your conversation with Claude on the Team plan is stored in the US. Keep names out of the tables Claude may read, or settle this with data protection first.",
    },
    {
      de: "Das erste TiB im Monat ist bei BigQuery frei. Das Limit pro Tag steht unter **Quotas & System Limits** und heißt „Query usage per day“.",
      en: "The first TiB per month is free in BigQuery. The limit per day is under **Quotas & System Limits** and is called “Query usage per day”.",
    },
  ],
  sources: [
    {
      title: "Use the BigQuery MCP server",
      publisher: "Google Cloud",
      href: "https://docs.cloud.google.com/bigquery/docs/use-bigquery-mcp",
      note: { de: "Die drei Rollen, 3.000 Zeilen, drei Minuten und das Werkzeug, das nur liest.", en: "The three roles, 3,000 rows, three minutes and the tool that only reads." },
    },
    {
      title: "Introduction to datasets",
      publisher: "Google Cloud",
      href: "https://docs.cloud.google.com/bigquery/docs/datasets",
      note: { de: "Der Standort steht nach dem Anlegen fest.", en: "The location is fixed once the dataset exists." },
    },
    {
      title: "Create custom query quotas",
      publisher: "Google Cloud",
      href: "https://docs.cloud.google.com/bigquery/docs/custom-quotas",
      note: { de: "Voreingestellt sind 200 TiB je Projekt und Tag.", en: "The default is 200 TiB per project and day." },
    },
    {
      title: "BigQuery pricing",
      publisher: "Google Cloud",
      href: "https://cloud.google.com/bigquery/pricing",
      note: { de: "Abfragen kosten in Frankfurt 8,125 Dollar je TiB. 200 TiB wären 1.625 Dollar.", en: "In Frankfurt queries cost 8.125 dollars per TiB. 200 TiB would be 1,625 dollars." },
    },
    {
      title: "Semantic Layers for Reliable LLM-Powered Data Analytics",
      publisher: "Cube, arXiv",
      href: "https://arxiv.org/abs/2604.25149",
      note: {
        de: "100 Fragen, drei Modelle: 46 bis 51 Prozent richtig ohne Definitionen, 68 bis 69 Prozent mit einer Seite. Cube verkauft Software dafür.",
        en: "100 questions, three models: 46 to 51 percent right without definitions, 68 to 69 percent with one page. Cube sells software for this.",
      },
    },
    {
      title: "Where are your servers located?",
      publisher: "Anthropic",
      href: "https://privacy.claude.com/en/articles/7996890-where-are-your-servers-located-do-you-host-your-models-on-eu-servers",
      note: { de: "Claude speichert Unterhaltungen in den USA.", en: "Claude stores conversations in the US." },
    },
  ],
};
