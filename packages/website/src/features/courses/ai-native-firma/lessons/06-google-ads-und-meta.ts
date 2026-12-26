import type { Lesson } from "./types";

export const lesson: Lesson = {
  slug: "google-ads-und-meta",
  lead: {
    de: "Google und Meta melden mehr, als wirklich bestellt wurde. Und keiner von beiden kennt eure Marge.",
    en: "Google and Meta report more than was really ordered. And neither of them knows your margin.",
  },
  story: {
    scene: "werbung",
    steps: [
      {
        frame: 0,
        title: { de: "120 € am Tag für neue Läden", en: "€120 a day for new shops" },
        text: {
          de: "Speichenhof wirbt nicht um Radfahrer, sondern um Radläden. In drei Monaten meldet Google 9 neue, Meta 7.",
          en: "Speichenhof does not advertise to cyclists but to bike shops. In three months Google reports 9 new ones, Meta 7.",
        },
        alt: {
          de: "Zwei Werbetafeln mit den Namen Google Ads und Meta. Ein Weg führt von ihnen zu den 40 Radläden und weiter ins Postfach.",
          en: "Two billboards named Google Ads and Meta. A road leads from them to the 40 bike shops and on to the inbox.",
        },
        guess: {
          id: "neue-laeden",
          question: { de: "Wie viele neue Läden stehen im System?", en: "How many new shops are in the system?" },
          min: 0,
          max: 20,
          step: 1,
          start: 16,
          unit: { de: "Läden", en: "shops" },
          one: { de: "Laden", en: "shop" },
          answer: 10,
        },
      },
      {
        frame: 4,
        recall: "neue-laeden",
        title: { de: "Sechs zählen doppelt", en: "Six are counted twice" },
        text: {
          de: "Sie haben beide Anzeigen gesehen. Google und Meta verbuchen jeden davon für sich.",
          en: "They saw both ads. Google and Meta each claim them.",
        },
        alt: {
          de: "Zehn Zettel in zwei Rahmen, die sich überschneiden. Google meldet 9, Meta meldet 7. Sechs Zettel liegen in beiden Rahmen.",
          en: "Ten slips in two frames that overlap. Google reports 9, Meta reports 7. Six slips lie in both frames.",
        },
      },
      {
        frame: 1,
        title: { de: "Eure Marge steht woanders", en: "Your margin is somewhere else" },
        text: {
          de: "Die Werbekosten kommen jeden Tag nach BigQuery. Dort liegen schon die Bestellungen und die Einkaufspreise.",
          en: "The cost of the ads goes to BigQuery every day. The orders and the purchase prices are already there.",
        },
        alt: {
          de: "Ein Weg führt von den Werbetafeln zu BigQuery, ein zweiter von der Warenwirtschaft.",
          en: "One road leads from the billboards to BigQuery, another one from the stock system.",
        },
      },
      {
        frame: 3,
        title: { de: "Claude schlägt vor, Jana stellt um", en: "Claude proposes, Jana makes the change" },
        text: {
          de: "Bei Google kann Claude kein Budget ändern. Bei Meta schon, deshalb sperrt Jana es dort.",
          en: "At Google, Claude cannot change a budget. At Meta it can, so Jana blocks it there.",
        },
        alt: {
          de: "Claude liest aus BigQuery. In Slack ist die Schranke zu, davor steht die rote Spielfigur von Jana.",
          en: "Claude reads from BigQuery. In Slack the barrier is down, and Jana’s red game piece stands in front of it.",
        },
      },
    ],
  },
  exercise: {
    id: "budget",
    heading: { de: "Verteil 120 € am Tag", en: "Split €120 a day" },
    intro: { de: "Erst nach dem, was Google und Meta melden. Dann nach dem, was übrig bleibt. Die Zahlen sind erfunden.", en: "First by what Google and Meta report. Then by what is left over. The numbers are invented." },
  },
  own: {
    heading: { de: "Rechnet mit euren Zahlen", en: "Use your own numbers" },
    steps: [
      {
        title: { de: "Fragt jeden neuen Kunden", en: "Ask every new customer" },
        text: { de: "„Wie habt ihr uns gefunden?“ Die Antwort kommt ins CRM.", en: "“How did you find us?” The answer goes into the CRM." },
      },
      {
        title: { de: "Holt die Kosten nach BigQuery", en: "Get the costs into BigQuery" },
        text: { de: "Google Ads und Meta lassen sich dort als Quelle eintragen, einmal am Tag.", en: "You can add Google Ads and Meta there as a source, once a day." },
      },
      {
        title: { de: "Claude darf nur lesen", en: "Claude may only read" },
        text: { de: "Sperr das Schreiben im Werbekonto selbst, nicht nur in Claude.", en: "Block writing in the ad account itself, not only in Claude." },
      },
      {
        title: { de: "Eine Person ändert das Budget", en: "One person changes the budget" },
        text: { de: "Einmal in der Woche, von Hand, mit Claudes Vorschlag daneben.", en: "Once a week, by hand, with Claude’s proposal next to it." },
      },
    ],
    prompt: {
      label: { de: "Auftrag für Claude kopieren", en: "Copy the prompt for Claude" },
      text: {
        de: "Vergleich unsere Werbung mit unseren Bestellungen. Nimm die letzten 90 Tage aus BigQuery.\n\nRechne für jede Kampagne:\n1. Kosten\n2. Neue Kunden, die laut CRM über diese Kampagne kamen. Jeder Kunde zählt nur einmal.\n3. Umsatz dieser Kunden laut Bestellungen, nicht laut Google oder Meta\n4. Was nach dem Einkauf der Ware und nach den Kosten übrig bleibt\n\nSortier nach Punkt 4. Zeig mir die Abfrage.\n\nSchlag dann eine Verteilung für dasselbe Budget vor und schreib zu jeder Änderung einen Satz Begründung. Hat eine Kampagne weniger als fünf neue Kunden, schreib „zu wenige Fälle“ und lass ihr Budget, wie es ist.\n\nÄnder nichts in den Werbekonten.",
        en: "Compare our ads with our orders. Take the last 90 days from BigQuery.\n\nFor each campaign work out:\n1. Cost\n2. New customers who came through this campaign according to the CRM. Each customer counts only once.\n3. Sales to these customers according to the orders, not according to Google or Meta\n4. What is left after buying the goods and after the cost\n\nSort by point 4. Show me the query.\n\nThen propose a split of the same budget and give one sentence of reason for each change. If a campaign has fewer than five new customers, write “too few cases” and leave its budget as it is.\n\nDo not change anything in the ad accounts.",
      },
    },
  },
  plan: [
    {
      id: "werbung-herkunft",
      kind: "long",
      label: { de: "Woher wisst ihr, was Werbung bringt?", en: "How do you know what your ads bring?" },
      example: { de: "Wir fragen jeden neuen Laden und tragen es ins CRM ein", en: "We ask every new shop and note it in the CRM" },
    },
    {
      id: "werbung-person",
      kind: "text",
      label: { de: "Wer ändert das Budget?", en: "Who changes the budget?" },
      example: { de: "Jana Reuter, jeden Montag", en: "Jana Reuter, every Monday" },
    },
  ],
  notes: [
    {
      de: "Kampagnen, Umsätze, Margen und die zehn neuen Läden sind erfunden. Echte Werbedaten sind darin nicht enthalten.",
      en: "The campaigns, sales, margins and the ten new shops are invented. They contain no real ad data.",
    },
    {
      de: "So rechnet die Übung: Doppeltes Budget bringt etwa 1,6-mal so viel Umsatz, nicht doppelt so viel. Deshalb lohnt es sich selten, alles auf eine Kampagne zu setzen. Euer Wert ist ein anderer, und ihr findet ihn nur durch Ausprobieren.",
      en: "How the exercise calculates: twice the budget brings about 1.6 times the sales, not twice. That is why it rarely pays to put everything on one campaign. Your value is different, and you only find it by trying.",
    },
    {
      de: "Bei zehn neuen Kunden in drei Monaten ist jede Verteilung eine Vermutung. Ändert wenig auf einmal und seht nach einem Vierteljahr nach.",
      en: "With ten new customers in three months, every split is a guess. Change little at a time and check after a quarter.",
    },
    {
      de: "Ihr könnt Google statt des Umsatzes auch melden, was übrig bleibt, und danach bieten lassen. Das braucht genug Bestellungen, und Google erfährt damit eure Kalkulation.",
      en: "You can also report to Google what is left over instead of the sales and let it bid by that. This needs enough orders, and it tells Google how you calculate.",
    },
    {
      de: "Für Werbe-Cookies auf eurer Website braucht ihr eine Einwilligung, auch wenn nur Firmen bei euch kaufen.",
      en: "You need consent for advertising cookies on your website, even if only companies buy from you.",
    },
  ],
  sources: [
    {
      title: "Google Ads MCP server",
      publisher: "Google",
      href: "https://developers.google.com/google-ads/api/docs/developer-toolkit/mcp-server",
      note: {
        de: "Die Verbindung liest das Konto, ändert aber weder Kampagnen noch Budgets oder Gebote. Ausschließende Suchwörter, Labels und Assets kann sie schreiben, wenn man es nicht abschaltet.",
        en: "The connection reads the account but changes no campaigns, budgets or bids. It can write negative keywords, labels and assets unless you switch that off.",
      },
    },
    {
      title: "Ads MCP Server: rules",
      publisher: "Meta",
      href: "https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-rules-best-practices",
      note: {
        de: "Hier kann Claude Kampagnen anlegen und Budgets ändern. Regeln im Werbekonto sperren das, einzeln oder ganz.",
        en: "Here Claude can create campaigns and change budgets. Rules in the ad account block that, one by one or completely.",
      },
    },
    {
      title: "About conversion windows",
      publisher: "Google Ads Help",
      href: "https://support.google.com/google-ads/answer/3123169",
      note: {
        de: "Google rechnet sich einen Kauf ohne andere Einstellung bis zu 30 Tage nach dem Klick zu, egal welche Anzeige der Kunde sonst noch gesehen hat.",
        en: "Unless you change it, Google claims a purchase up to 30 days after the click, whatever other ads the customer has seen.",
      },
    },
    {
      title: "Google Ads transfers",
      publisher: "Google Cloud",
      href: "https://docs.cloud.google.com/bigquery/docs/google-ads-transfer",
      note: { de: "So kommen die Kosten jeden Tag nach BigQuery. Für diese Quelle nimmt Google kein Geld.", en: "How the costs get into BigQuery every day. Google charges nothing for this source." },
    },
    {
      title: "Facebook Ads transfers",
      publisher: "Google Cloud",
      href: "https://docs.cloud.google.com/bigquery/docs/facebook-ads-transfer",
      note: { de: "Dasselbe für Facebook und Instagram. Diese Quelle kostet nach Laufzeit.", en: "The same for Facebook and Instagram. This source is billed by running time." },
    },
    {
      title: "TDDDG, § 25",
      publisher: "Gesetze im Internet",
      href: "https://www.gesetze-im-internet.de/ttdsg/__25.html",
      note: { de: "Die Regel zu Cookies. Eine Ausnahme für Geschäftskunden steht nicht darin.", en: "The rule on cookies. It has no exception for business customers." },
    },
  ],
};
