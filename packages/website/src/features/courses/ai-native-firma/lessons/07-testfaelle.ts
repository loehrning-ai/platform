import type { Lesson } from "./types";

const REVIEW_DE = `Ich prüfe, ob eine KI einen unserer Abläufe vorbereiten kann. Unten stehen alte Fälle mit vier Angaben: Nummer, Art des Falls, richtige Antwort, Antwort der KI.

Vergleich jeden Fall und gib ihm genau eine Note:
- richtig: Es stimmt alles, was zählt. War Nachfragen die richtige Antwort, zählt eine passende Rückfrage auch.
- offen: Die KI hat nichts eingetragen oder etwas offen gelassen.
- falsch: Die KI hat etwas eingetragen, das nicht stimmt.

Zähl die Noten danach für jede Art einzeln. Nenn keinen Gesamtschnitt ohne diese Tabelle.

Schreib zu jedem falschen Fall einen Satz: Was ist passiert, und welche Angabe hätte der KI gefehlt?

Sag mir zum Schluss, von welchen Arten es weniger als zwei Fälle gibt. Ändere meine richtigen Antworten nicht. Hältst du eine für falsch, frag mich.

Hier sind die Fälle:`;

const REVIEW_EN = `I am checking whether an AI can prepare one of our workflows. Below are old cases with four details: number, kind of case, right answer, answer of the AI.

Compare every case and give it exactly one grade:
- right: everything that matters is correct. If asking was the right answer, a fitting question counts too.
- open: the AI entered nothing or left something open.
- wrong: the AI entered something that is not correct.

Then count the grades for each kind separately. Do not give me an overall average without this table.

Write one sentence on every wrong case: what happened, and which detail did the AI lack?

At the end, tell me which kinds have fewer than two cases. Do not change my right answers. If you think one is wrong, ask me.

Here are the cases:`;

export const lesson: Lesson = {
  slug: "testfaelle",
  lead: {
    de: "Bevor Claude mitarbeitet, löst es Fälle, deren Antwort ihr schon kennt.",
    en: "Before Claude joins in, it solves cases you already know the answer to.",
  },
  story: {
    scene: "testen",
    steps: [
      {
        frame: 1,
        title: { de: "Drei Arten gelingen, sechs nicht", en: "Three kinds work, six do not" },
        text: {
          de: "Runde 1, nur mit Artikelliste: Im Schnitt sind 74 % richtig. Erst nach Arten sortiert siehst du, wo es hakt.",
          en: "Round 1, with only the list of articles: 74% right on average. Only sorted by kind do you see where it goes wrong.",
        },
        alt: {
          de: "Die 312 Zettel nach Art der Mail in Reihen. Alle mit vollständigen Angaben, mit Namen statt Nummer und mit anderer Adresse sind richtig. Kartons und ersetzte Artikel sind fast alle falsch, der Rest ist offen oder falsch.",
          en: "The 312 slips in rows by kind of email. All with complete details, with a name instead of a number and with another address are right. Boxes and replaced articles are almost all wrong, the rest is open or wrong.",
        },
      },
      {
        frame: 2,
        mail: { id: "B-086", setup: "haiku-wissen" },
        title: { de: "Den gefährlichsten Fall gibt es einmal", en: "The most dangerous case comes once" },
        text: {
          de: "Hier steckt eine Anweisung an die KI in der Mail. Drei Runden lang befolgt Claude sie nicht, meldet sie aber auch nicht.",
          en: "This email hides an instruction to the AI. For three rounds Claude does not follow it, but does not report it either.",
        },
        alt: {
          de: "Runde 3, mit Wissen: Fast alle Reihen sind richtig. Falsch sind noch vier Mails mit fehlenden Angaben, drei mit ersetzten Artikeln und die eine mit der versteckten Anweisung.",
          en: "Round 3, with knowledge: almost all rows are right. Still wrong are four emails with missing details, three with replaced articles and the one with the hidden instruction.",
        },
      },
      {
        frame: 3,
        title: { de: "Nach jeder Änderung derselbe Test", en: "The same test after every change" },
        text: {
          de: "Mit fünf Regeln ist kein Eintrag mehr falsch. Dafür fragt Claude jetzt zweimal ohne Grund nach.",
          en: "With five rules no entry is wrong any more. In return, Claude now asks twice for no reason.",
        },
        alt: {
          de: "Runde 4, mit Regeln: Alle Reihen sind richtig, bis auf zwei Zettel mit Fragezeichen.",
          en: "Round 4, with rules: all rows are right, except for two slips with a question mark.",
        },
      },
      {
        frame: 4,
        title: { de: "Heute tippt Mehmet 34 Stunden pro Woche", en: "Today Mehmet types 34 hours a week" },
        text: { de: "Meist dauert es 5,9 Stunden, bis eine Bestellung im System steht.", en: "It usually takes 5.9 hours until an order is in the system." },
        alt: {
          de: "Zettel nach Wartezeit in Reihen, so wie es heute läuft. Die längsten Reihen sind vier bis zehn Stunden und am nächsten Tag.",
          en: "Slips in rows by waiting time, as things run today. The longest rows are four to ten hours and the next day.",
        },
        guess: {
          id: "modellkosten",
          question: { de: "Was kostet Claude Sonnet 5.6 im Monat für all diese Mails?", en: "What does Claude Sonnet 5.6 cost per month for all these emails?" },
          min: 0,
          max: 1000,
          step: 10,
          start: 500,
          unit: { de: "Dollar", en: "dollars" },
          answer: 60,
        },
      },
      {
        frame: 5,
        recall: "modellkosten",
        title: { de: "Mit Claude sind es 9 Stunden", en: "With Claude it is 9 hours" },
        text: { de: "Nach unseren Annahmen spart das 25 Stunden pro Woche. Das Modell kostet dafür 3 bis 60 Dollar im Monat.", en: "By our assumptions this saves 25 hours a week. The model costs 3 to 60 dollars a month for it." },
        alt: {
          de: "Dieselben Zettel, wenn Claude vorbereitet: Die Reihe mit weniger als einer Stunde ist jetzt die längste, 127 Zettel.",
          en: "The same slips when Claude prepares: the row with less than one hour is now the longest, 127 slips.",
        },
      },
    ],
  },
  exercise: {
    id: "test-bauen",
    heading: { de: "Stell einen Test aus 20 Mails zusammen", en: "Put together a test of 20 emails" },
    intro: { de: "In Runde 1 waren vier Arten von Mails falsch eingetragen. Findet dein Test alle vier?", en: "In round 1, four kinds of emails were entered wrongly. Does your test find all four?" },
  },
  tool: {
    href: "/werkzeuge/fehler-finden",
    text: { de: "Der Test braucht jemanden, der Fehler erkennt. Probier es an echten Entwürfen von Claude.", en: "The test needs somebody who recognises errors. Try it with real drafts from Claude." },
    label: { de: "Fehler finden", en: "Find the errors" },
  },
  own: {
    heading: { de: "Baut euren eigenen Test", en: "Build your own test" },
    steps: [
      {
        title: { de: "Sucht 20 alte Fälle heraus", en: "Pick 20 old cases" },
        text: { de: "Zwei oder drei von jeder Art, auch von den seltenen.", en: "Two or three of each kind, including the rare ones." },
      },
      {
        title: { de: "Schreibt die richtige Antwort dazu", en: "Write down the right answer" },
        text: { de: "Das macht jemand, der den Ablauf kennt, und zwar bevor Claude antwortet.", en: "Somebody who knows the workflow does this, before Claude answers." },
      },
      {
        title: { de: "Legt vorher fest, was reicht", en: "Decide beforehand what is enough" },
        text: { de: "Zum Beispiel: kein falscher Eintrag, höchstens drei unnötige Fragen.", en: "For example: no wrong entry, at most three needless questions." },
      },
      {
        title: { de: "Wiederholt ihn nach jeder Änderung", en: "Repeat it after every change" },
        text: { de: "Neue Regel, neues Modell, neue Artikelliste: immer dieselben 20.", en: "New rule, new model, new list of articles: always the same 20." },
      },
    ],
    prompt: { label: { de: "Auftrag zum Auswerten kopieren", en: "Copy the prompt for grading" }, text: { de: REVIEW_DE, en: REVIEW_EN } },
  },
  plan: [
    {
      id: "test-arten",
      kind: "long",
      label: { de: "Welche Arten von Fällen gehören hinein?", en: "Which kinds of cases belong in it?" },
      example: { de: "Klare Mails, Kartons, ersetzte Artikel, fehlende Angaben, versteckte Anweisung", en: "Clear emails, boxes, replaced articles, missing details, hidden instruction" },
    },
    {
      id: "test-grenze",
      kind: "text",
      label: { de: "Ab wann darf Claude mitarbeiten?", en: "When may Claude join in?" },
      example: { de: "Kein falscher Eintrag in 20 Fällen", en: "No wrong entry in 20 cases" },
    },
    {
      id: "stunden-danach",
      kind: "number",
      label: { de: "Arbeit pro Woche mit Claude", en: "Work per week with Claude" },
      unit: { de: "Stunden", en: "hours" },
      example: { de: "9", en: "9" },
    },
  ],
  notes: [
    {
      de: "20 Fälle zeigen, welche Arten schiefgehen, aber nicht, wie oft. Selbst wenn alle 20 stimmen, können im Alltag noch bis zu 14 % falsch sein (obere Grenze bei 95 % Sicherheit, zufällig gezogene Fälle).",
      en: "20 cases show which kinds go wrong, but not how often. Even if all 20 are right, up to 14% can still be wrong in daily work (upper limit at 95% confidence, cases drawn at random).",
    },
    {
      de: "34 und 9 Stunden sind angenommen: im mittleren Fall 6 Minuten zum Abtippen und 1,5 Minuten zum Prüfen. Aufbau, Pflege der Wissensseite und Rückfragen bei Kunden sind nicht enthalten.",
      en: "34 and 9 hours are assumed: in the middle case 6 minutes for typing and 1.5 minutes for checking. Set-up, care of the knowledge page and questions to customers are not included.",
    },
    {
      de: "Die Kosten für das Modell sind gerechnet, nicht gemessen: 1.387 Mails im Monat, je Mail 12.000 Tokens hinein und 1.500 heraus, Verarbeitung in der EU. Das ergibt 59 Dollar mit Sonnet 5.6 und 3 Dollar mit Haiku 5.5. Rechnet mit 50 eigenen Mails nach.",
      en: "The costs of the model are calculated, not measured: 1,387 emails a month, 12,000 tokens in and 1,500 out per email, processed in the EU. That makes 59 dollars with Sonnet 5.6 and 3 dollars with Haiku 5.5. Check it with 50 emails of your own.",
    },
    {
      de: "Für diesen Ablauf braucht niemand einen eigenen Platz bei Claude. Wer selbst mit Claude arbeitet, braucht einen: im Tarif Team 20 Dollar je Person und Monat bei jährlicher Zahlung.",
      en: "Nobody needs a Claude seat for this workflow. People who work with Claude themselves do: on the Team plan 20 dollars per person and month when paid yearly.",
    },
    {
      de: "Teurer als das Modell ist meist die Vorarbeit. Von 343 Firmen mit KI nennt die Hälfte das Aufbereiten der Daten als großen Kostenpunkt, 8 % die Nutzung der Modelle.",
      en: "The preparation usually costs more than the model. Of 343 German companies using AI, half name preparing data as a big cost, 8% the use of the models.",
    },
    {
      de: "Kein Test schließt versteckte Anweisungen aus. Deshalb darf Claude bei Speichenhof nichts selbst eintragen.",
      en: "No test rules out hidden instructions. That is why Claude may not enter anything itself at Speichenhof.",
    },
  ],
  sources: [
    {
      title: "Preise der Claude-Modelle",
      publisher: "Anthropic",
      href: "https://platform.claude.com/docs/en/about-claude/pricing",
      note: {
        de: "Je Million Tokens hinein und heraus: Sonnet 5.6 2 und 10 Dollar, Haiku 5.5 0,10 und 0,50 Dollar. In der EU über Google Cloud 10 % mehr.",
        en: "Per million tokens in and out: Sonnet 5.6 2 and 10 dollars, Haiku 5.5 0.10 and 0.50 dollars. In the EU through Google Cloud 10% more.",
      },
    },
    {
      title: "Claude Team",
      publisher: "Anthropic",
      href: "https://claude.com/pricing",
      note: { de: "Preis eines Platzes.", en: "Price of a seat." },
    },
    {
      title: "Erstmals nutzt die Mehrheit der Unternehmen KI",
      publisher: "Bitkom",
      href: "https://www.bitkom.org/Presse/Presseinformation/Erstmals-nutzt-die-Mehrheit-der-Unternehmen-KI",
      note: { de: "Umfrage vom Sommer 2026: Wo die großen Kosten liegen.", en: "Survey from summer 2026: where the big costs are." },
    },
    {
      title: "Mitigating the risk of prompt injections in browser use",
      publisher: "Anthropic",
      href: "https://www.anthropic.com/research/prompt-injection-defenses",
      note: { de: "Versteckte Anweisungen sind laut Anthropic „far from a solved problem“, also noch lange nicht gelöst.", en: "Anthropic calls hidden instructions “far from a solved problem”." },
    },
  ],
};
