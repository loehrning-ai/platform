import type { Lesson } from "./types";

export const lesson: Lesson = {
  slug: "eine-woche-bestellungen",
  lead: {
    de: "Speichenhof verkauft Fahrradteile. Viele Läden bestellen per Mail, und Mehmet tippt alles ab.",
    en: "Speichenhof sells bike parts. Many shops order by email, and Mehmet types it all in.",
  },
  story: {
    scene: "aufschreiben",
    steps: [
      {
        frame: 0,
        title: { de: "40 Läden, 312 Mails", en: "40 shops, 312 emails" },
        text: { de: "Jeder Zettel ist eine Bestellung aus einer Woche.", en: "Every slip is an order from one week." },
        alt: {
          de: "Ein Brett mit 40 kleinen Radläden, einem Postfach voller Zettel und einem Schreibtisch, an dem eine blaue Spielfigur steht.",
          en: "A board with 40 small bike shops, an inbox full of slips and a desk with a blue game piece next to it.",
        },
        guess: {
          id: "durchlaufzeit",
          question: { de: "Wie lange dauert es meist, bis eine Bestellung im System steht?", en: "How long does it usually take until an order is in the system?" },
          min: 0,
          max: 24,
          step: 0.5,
          start: 1,
          unit: { de: "Stunden", en: "hours" },
          one: { de: "Stunde", en: "hour" },
          answer: 5.9,
        },
      },
      {
        frame: 1,
        film: "today",
        title: { de: "Spiel die Woche ab", en: "Play the week" },
        text: { de: "Die Läden schreiben, wann sie wollen. Mehmet arbeitet der Reihe nach.", en: "The shops write whenever they like. Mehmet works through them in order." },
        alt: {
          de: "Zettel fliegen von den Läden ins Postfach, warten dort, kommen auf den Schreibtisch und landen in der Warenwirtschaft.",
          en: "Slips fly from the shops into the inbox, wait there, move to the desk and end up in the stock system.",
        },
      },
      {
        frame: 2,
        title: { de: "Montag kommt fast ein Drittel", en: "Almost a third comes on Monday" },
        text: { de: "92 Mails an einem Tag.", en: "92 emails in one day." },
        alt: {
          de: "Säulen aus Zetteln für fünf Tage. Die Säulen am Montag sind am höchsten.",
          en: "Columns of slips for five days. The columns on Monday are the highest.",
        },
      },
      {
        frame: 3,
        recall: "durchlaufzeit",
        title: { de: "6 Minuten Arbeit, 5,9 Stunden bis fertig", en: "6 minutes of work, 5.9 hours until done" },
        text: { de: "Der Rest ist Warten. 107 Bestellungen liegen über Nacht oder länger.", en: "The rest is waiting. 107 orders lie there overnight or longer." },
        alt: {
          de: "Zettel nach Wartezeit in Reihen: 25 unter einer Stunde, 36 bis zwei Stunden, 53 bis vier Stunden, 91 bis zehn Stunden, 101 am nächsten Tag, 6 nach dem Wochenende.",
          en: "Slips in rows by waiting time: 25 under one hour, 36 up to two hours, 53 up to four hours, 91 up to ten hours, 101 on the next day, 6 after the weekend.",
        },
      },
      {
        frame: 4,
        title: { de: "Bei fast jeder zweiten reicht Abtippen nicht", en: "For almost every second one, typing is not enough" },
        text: {
          de: "Wie viele Flaschen sind in einem Karton? Was heißt „wie immer“? Das weiß nur Mehmet.",
          en: "How many bottles are in a box? What does “the usual” mean? Only Mehmet knows.",
        },
        alt: {
          de: "Zettel nach Art der Mail in Reihen: 166 mit allen Angaben, 52 mit Namen statt Nummer, 24 mit Kartons, 20 mit ersetzten Artikeln, 18 mit „wie immer“, 14 mit fehlenden Angaben, 12 mit anderer Adresse, 5 ohne Bestellung und 1 mit versteckter Anweisung.",
          en: "Slips in rows by kind of email: 166 with everything, 52 with a name instead of a number, 24 with boxes, 20 with replaced articles, 18 with “the usual”, 14 with missing details, 12 with another address, 5 that are no order and 1 with a hidden instruction.",
        },
      },
    ],
  },
  exercise: {
    id: "drei-bestellungen",
    heading: { de: "Trag drei davon selbst ein", en: "Enter three of them yourself" },
    intro: { de: "Eine Uhr läuft mit.", en: "A clock is running." },
  },
  own: {
    heading: { de: "Jetzt euer Ablauf", en: "Now your workflow" },
    steps: [
      {
        title: { de: "Nimm nur einen", en: "Take only one" },
        text: { de: "Er kommt jede Woche oft vor, und jemand kennt die richtige Antwort.", en: "It happens often every week, and somebody knows the right answer." },
      },
      {
        title: { de: "Stopp zehn Fälle", en: "Time ten cases" },
        text: { de: "Drei Uhrzeiten reichen: angekommen, angefangen, fertig.", en: "Three times are enough: arrived, started, finished." },
      },
      {
        title: { de: "Frag jedes Mal: Woher wusstest du das?", en: "Ask every time: how did you know that?" },
        text: { de: "Genau diese Antworten braucht Claude in der nächsten Lektion.", en: "Claude needs exactly these answers in the next lesson." },
      },
    ],
    prompt: {
      label: { de: "Interview für Claude kopieren", en: "Copy the interview for Claude" },
      text: {
        de: "Ich möchte einen Ablauf aus meiner Arbeit aufschreiben, damit ihn jemand anderes übernehmen könnte. Frag mich aus, immer nur eine Frage auf einmal.\n\nFang mit einem Fall an, den ich diese Woche hatte. Frag bei jedem Schritt: Was machst du genau? Wo steht das? Woher wusstest du das? Was machst du, wenn etwas fehlt?\n\nFrag danach nach drei Fällen, die anders liefen.\n\nSchreib zum Schluss eine Seite mit diesen Teilen: Auslöser, Schritte, Regeln, Ausnahmen, offene Fragen. Übernimm nur, was ich gesagt habe. Wo du etwas nicht weißt, schreib „offen“.",
        en: "I want to write down a workflow from my job so that somebody else could take it over. Interview me, always one question at a time.\n\nStart with a case I had this week. For every step ask: What exactly do you do? Where is that written? How did you know that? What do you do when something is missing?\n\nThen ask about three cases that went differently.\n\nAt the end, write a page with these parts: trigger, steps, rules, exceptions, open questions. Only use what I said. Where you do not know something, write “open”.",
      },
    },
  },
  plan: [
    {
      id: "ablauf",
      kind: "text",
      label: { de: "Welcher Ablauf?", en: "Which workflow?" },
      example: { de: "Bestellungen aus Mails eintragen", en: "Entering orders from emails" },
    },
    {
      id: "faelle",
      kind: "number",
      label: { de: "Wie oft pro Woche?", en: "How often per week?" },
      unit: { de: "Fälle", en: "cases" },
      example: { de: "312", en: "312" },
    },
    {
      id: "minuten",
      kind: "number",
      label: { de: "Arbeit pro Fall", en: "Work per case" },
      unit: { de: "Minuten", en: "minutes" },
      example: { de: "6", en: "6" },
    },
    {
      id: "dauer",
      kind: "number",
      label: { de: "Bis ein Fall fertig ist", en: "Until a case is finished" },
      unit: { de: "Stunden", en: "hours" },
      example: { de: "5,9", en: "5.9" },
    },
  ],
  notes: [
    {
      de: "6 Minuten und 5,9 Stunden sind jeweils der mittlere Fall. Die Zeiten sind angenommen, nicht gemessen. Eine verlässliche allgemeine Zahl, wie lange Bestellungen in Büros liegen, habe ich nicht gefunden.",
      en: "6 minutes and 5.9 hours are the middle case each time. The times are assumed, not measured. I found no reliable general figure for how long orders wait in offices.",
    },
    {
      de: "Fang nicht mit Entscheidungen über Menschen an, zum Beispiel mit Bewerbungen. Dafür gelten strengere Regeln.",
      en: "Do not start with decisions about people, for example job applications. Stricter rules apply there.",
    },
    {
      de: "Miss den Ablauf, nicht die Person: Sag vorher, was du misst, und schreib keine Namen zu den Zeiten. Gibt es einen Betriebsrat, sprich vorher mit ihm.",
      en: "Measure the workflow, not the person: say beforehand what you measure and write no names next to the times. If there is a works council, talk to it first.",
    },
    {
      de: "Lass Kundennamen und Preise aus dem Interview, bis klar ist, welche KI eure Firma dafür freigegeben hat.",
      en: "Leave customer names and prices out of the interview until it is clear which AI your company has approved for them.",
    },
  ],
  sources: [
    {
      title: "Betriebsverfassungsgesetz, § 87 und § 90",
      publisher: "Gesetze im Internet",
      href: "https://www.gesetze-im-internet.de/betrvg/__90.html",
      note: {
        de: "Der Arbeitgeber informiert den Betriebsrat rechtzeitig über geplante Abläufe mit KI. Bei technischer Überwachung bestimmt er mit.",
        en: "The employer informs the works council in good time about planned workflows with AI. The council has a say in technical monitoring.",
      },
    },
  ],
};
