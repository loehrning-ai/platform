import type { Lesson } from "./types";

export const lesson: Lesson = {
  slug: "eigenes-crm",
  lead: {
    de: "40 Läden, ein Telefon. Wen ruft Jana heute zuerst an?",
    en: "40 shops, one phone. Who does Jana call first today?",
  },
  story: {
    scene: "crm",
    steps: [
      {
        frame: 0,
        title: { de: "Kein System kennt die Gespräche", en: "No system knows the conversations" },
        text: {
          de: "Bestellungen liegen in BigQuery. Was Jana am Telefon verspricht, steht nirgends.",
          en: "Orders are in BigQuery. What Jana promises on the phone is written nowhere.",
        },
        alt: { de: "Läden, Postfach, Claude, Slack, Warenwirtschaft und BigQuery, verbunden durch Wege.", en: "Shops, inbox, Claude, Slack, stock system and BigQuery, connected by paths." },
        guess: {
          id: "bester-kunde",
          question: { de: "Der häufigste Laden schickt 14 Mails. Wie viele schickt der Laden, der am meisten kauft?", en: "The most frequent shop sends 14 emails. How many does the shop send that buys the most?" },
          min: 4,
          max: 14,
          step: 1,
          start: 12,
          unit: { de: "Mails", en: "emails" },
          answer: 8,
        },
      },
      {
        frame: 1,
        recall: "bester-kunde",
        title: { de: "Wer oft schreibt, kauft nicht am meisten", en: "The most emails, not the most sales" },
        text: { de: "Nach Mails sortiert geht der beste Kunde unter.", en: "Sorted by emails, the best customer gets lost in the crowd." },
        alt: {
          de: "Alle Zettel in 40 Säulen, eine je Laden. Zwei sind markiert: Nabe 36 mit 14 Mails und 1.706 Euro, Zahnkranz Laden mit 8 Mails und 2.743 Euro.",
          en: "All slips in 40 columns, one per shop. Two are marked: Nabe 36 with 14 emails and 1,706 euros, Zahnkranz Laden with 8 emails and 2,743 euros.",
        },
      },
      {
        frame: 2,
        title: { de: "Ein CRM ist eine Tabelle", en: "A CRM is a table" },
        text: { de: "Eine Zeile je Kunde. Mehr braucht es am Anfang nicht.", en: "One row per customer. That is all it takes at the start." },
        alt: { de: "Ein leeres Brett mit Fächern steht bereit, daneben BigQuery und die Warenwirtschaft.", en: "An empty board with slots stands ready, next to BigQuery and the stock system." },
      },
      {
        frame: 3,
        title: { de: "Sie beantwortet eine Frage", en: "It answers one question" },
        text: { de: "Bei Jana heißt sie: Wen rufe ich heute an?", en: "For Jana it is: who do I call today?" },
        alt: { de: "Das Brett füllt sich mit 40 Karten, eine je Laden. Janas rote Spielfigur steht daneben.", en: "The board fills with 40 cards, one per shop. Jana’s red game piece stands next to it." },
      },
    ],
  },
  exercise: {
    id: "crm-bauen",
    heading: { de: "Wen ruft Jana heute an?", en: "Who does Jana call today?" },
    intro: { de: "Gib ihr eine Regel. Dann hak ab, wen sie erreicht hat.", en: "Give her a rule. Then tick off who she has reached." },
  },
  tool: {
    href: "/werkzeuge/eigenes-crm",
    text: { de: "Hier baust du selbst eins, Wunsch für Wunsch.", en: "Here you build one yourself, wish by wish." },
    label: { de: "Eigenes CRM bauen", en: "Build your own CRM" },
  },
  own: {
    heading: { de: "Bauen oder mieten?", en: "Build or rent?" },
    steps: [
      {
        title: { de: "Miete, wenn eine Adressliste reicht", en: "Rent if an address list is enough" },
        text: { de: "Ein fertiges CRM für zehn Leute gibt es für 79 Euro im Monat.", en: "A ready-made CRM for ten people costs 79 euros a month." },
      },
      {
        title: { de: "Bau, wenn keines eure Frage beantwortet", en: "Build if none answers your question" },
        text: { de: "Claude schreibt den Code. Die Pflege danach bleibt bei euch.", en: "Claude writes the code. Looking after it stays with you." },
      },
      {
        title: { de: "Eine Person ist zuständig, eine vertritt", en: "One owner, one deputy" },
        text: { de: "Sonst steht alles still, sobald die eine krank ist.", en: "Otherwise everything stops as soon as the one is ill." },
      },
      {
        title: { de: "Erst das Login, dann echte Kunden", en: "First the login, then real customers" },
        text: {
          de: "Eine Studie fand in 182 von 200 Apps, die mit KI gebaut waren, eine Sicherheitslücke.",
          en: "One study found a security hole in 182 of 200 apps built with AI.",
        },
      },
    ],
  },
  plan: [
    {
      id: "crm-frage",
      kind: "text",
      label: { de: "Welche Frage soll es beantworten?", en: "Which question should it answer?" },
      example: { de: "Wen ruft Jana heute an?", en: "Who does Jana call today?" },
    },
    {
      id: "crm-bauen",
      kind: "text",
      label: { de: "Bauen oder mieten, und warum?", en: "Build or rent, and why?" },
      example: { de: "Bauen, weil keines die offenen Fragen aus den Mails zeigt", en: "Build, because none shows the open questions from the emails" },
    },
    {
      id: "crm-person",
      kind: "text",
      label: { de: "Wer ist zuständig, wer vertritt?", en: "Who owns it, who is the deputy?" },
      example: { de: "Jana Reuter, vertreten durch Mehmet Aydin", en: "Jana Reuter, with Mehmet Aydin as deputy" },
    },
  ],
  notes: [
    {
      de: "Umsatz und letzte Bestellung rechnet die Seite aus den 312 erfundenen Mails aus, zum Listenpreis und ohne Umsatzsteuer. „Viel“ heißt: einer der 20 Läden mit dem höchsten Umsatz. Die offenen Fragen stammen gekürzt aus Claudes letzter Runde in Lektion 2. Eine Woche ist kurz, für echte Kunden nimm mindestens ein Jahr.",
      en: "The page works out sales and last order from the 312 invented emails, at list price and without VAT. “A lot” means one of the 20 shops with the highest sales. The open questions are shortened from Claude’s last round in lesson 2. One week is short, so take at least a year for real customers.",
    },
    {
      de: "Selbst bauen ist selten billiger. Meine Rechnung mit angenommenen Werten: 80 Stunden Bau, verteilt auf drei Jahre, dazu vier Stunden Pflege im Monat, 50 Euro je Stunde. Das sind 311 Euro im Monat, ohne Server und Claude.",
      en: "Building your own is rarely cheaper. My sum with assumed values: 80 hours to build, spread over three years, plus four hours of care a month, 50 euros per hour. That is 311 euros a month, without server and Claude.",
    },
    {
      de: "Die Bestellungen bleiben in der Warenwirtschaft, das CRM bekommt jede Nacht eine Kopie. Können beide Seiten Adressen ändern, stimmt bald keine mehr.",
      en: "The orders stay in the stock system, and the CRM gets a copy every night. If both sides can change addresses, soon neither is right.",
    },
    {
      de: "Ansprechpartner können verlangen, dass ihr ihre Daten löscht. In Sicherungen stehen sie dann noch: Leg fest, wie lange ihr die behaltet, und spiel vor dem Start einmal eine zurück.",
      en: "Contacts can ask you to delete their data. It is then still in your backups: decide how long you keep them, and restore one before you start.",
    },
  ],
  sources: [
    {
      title: "CentralStationCRM, Preise",
      publisher: "CentralStationCRM",
      href: "https://centralstationcrm.de/plans",
      note: { de: "Small Office: 79 Euro im Monat für 10 Personen und 10.000 Kontakte, ohne Umsatzsteuer.", en: "Small Office: 79 euros a month for 10 people and 10,000 contacts, without VAT." },
    },
    {
      title: "Understanding the (In)Security of Vibe-Coded Applications",
      publisher: "arXiv",
      href: "https://arxiv.org/abs/2606.23130",
      note: { de: "91 Prozent von 200 geprüften Apps hatten mindestens eine Lücke. Gebaut mit Claude Code und Lovable, Vorabdruck.", en: "91 percent of 200 audited apps had at least one hole. Built with Claude Code and Lovable, preprint." },
    },
    {
      title: "Identity-Aware Proxy for Cloud Run",
      publisher: "Google Cloud",
      href: "https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run",
      note: { de: "So kommt nur ins CRM, wer ein Firmenkonto hat.", en: "How only people with a company account get into the CRM." },
    },
    {
      title: "Datenschutz-Grundverordnung, Artikel 17",
      publisher: "EUR-Lex",
      href: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32016R0679",
      note: { de: "Das Recht auf Löschung.", en: "The right to erasure." },
    },
  ],
};
