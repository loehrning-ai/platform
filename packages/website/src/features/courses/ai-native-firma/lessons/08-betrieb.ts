import type { Lesson } from "./types";

export const lesson: Lesson = {
  slug: "betrieb",
  lead: {
    de: "Ein Ablauf mit KI ist wie eine Maschine. Jemand muss für sie zuständig sein.",
    en: "A workflow with AI is like a machine. Somebody has to be in charge of it.",
  },
  story: {
    scene: "betrieb",
    steps: [
      {
        frame: 0,
        title: { de: "Jeder Ablauf gehört jemandem", en: "Every workflow belongs to somebody" },
        text: { de: "Die Bestellungen gehören Mehmet. Petra vertritt ihn.", en: "The orders belong to Mehmet. Petra stands in for him." },
        alt: {
          de: "Die ganze Firma auf dem Brett: Radläden, Postfach, Claude, Slack, Warenwirtschaft, Notion, BigQuery, CRM, Werbung und Auswertung, verbunden durch Wege. Mehmets blaue Spielfigur steht an der Schranke in Slack.",
          en: "The whole company on the board: bike shops, inbox, Claude, Slack, stock system, Notion, BigQuery, CRM, ads and report, joined by roads. Mehmet’s blue game piece stands at the barrier in Slack.",
        },
      },
      {
        frame: 4,
        title: { de: "Jeden Freitag zehn Fälle", en: "Ten cases every Friday" },
        text: { de: "Das Los entscheidet, welche. Stimmt etwas nicht, ändert Mehmet die Regeln.", en: "They are drawn at random. If something is wrong, Mehmet changes the rules." },
        alt: {
          de: "Alle 312 Zettel der Woche liegen in Reihen. Darunter liegen zehn davon groß: neun richtig, bei einem hat Claude nachgefragt.",
          en: "All 312 slips of the week lie in rows. Ten of them lie below, enlarged: nine right, and one where Claude asked.",
        },
      },
      {
        frame: 1,
        title: { de: "Claude ist aus, die Arbeit läuft", en: "Claude is off, the work goes on" },
        text: { de: "Einmal im Quartal üben sie das. Dann tippt Mehmet wieder, wie in Lektion 1.", en: "They practise this once a quarter. Mehmet then types again, as in lesson 1." },
        alt: {
          de: "Das rote Tor von Claude ist weg. An seiner Stelle steht Mehmets Schreibtisch, daneben seine blaue Spielfigur.",
          en: "Claude’s red gate is gone. Mehmet’s desk stands in its place, with his blue game piece next to it.",
        },
      },
      {
        frame: 2,
        title: { de: "Wieder an, mit einem Limit", en: "On again, with a limit" },
        text: { de: "Ist der Betrag für den Monat verbraucht, hält Claude an und sagt es.", en: "When the amount for the month is used up, Claude stops and says so." },
        alt: {
          de: "Claude steht wieder zwischen Postfach und Slack. Mehmet wartet an der Schranke.",
          en: "Claude stands between inbox and Slack again. Mehmet waits at the barrier.",
        },
      },
      {
        frame: 3,
        title: { de: "Dann kommt der nächste Ablauf", en: "Then comes the next workflow" },
        text: { de: "Bei Speichenhof sind es Toms Reklamationen. Die Systeme sind schon verbunden.", en: "At Speichenhof it is Tom’s complaints. The systems are already connected." },
        alt: { de: "Wieder die ganze Firma auf dem Brett, alle Systeme sind verbunden.", en: "The whole company on the board again, with all systems connected." },
      },
    ],
  },
  exercise: {
    id: "dein-plan",
    heading: { de: "Dein Plan auf einer Seite", en: "Your plan on one page" },
    intro: { de: "Das hast du in den Lektionen notiert. Tipp auf eine Zeile, um sie zu ändern.", en: "This is what you wrote down in the lessons. Tap a line to change it." },
  },
  own: {
    heading: { de: "Vier Dinge vor dem Start", en: "Four things before you start" },
    steps: [
      {
        title: { de: "Zwei Namen", en: "Two names" },
        text: { de: "Eine Person ist zuständig, eine zweite vertritt sie.", en: "One person is in charge, a second one stands in." },
      },
      {
        title: { de: "Ein Termin", en: "One appointment" },
        text: { de: "Freitags eine Viertelstunde für zehn ausgeloste Fälle.", en: "A quarter of an hour every Friday for ten cases drawn at random." },
      },
      {
        title: { de: "Ein Limit", en: "One limit" },
        text: { de: "Es steht in Claude unter `Organization settings > Usage`. Fangt klein an.", en: "You find it in Claude under `Organization settings > Usage`. Start small." },
      },
      {
        title: { de: "Eine Probe", en: "One rehearsal" },
        text: { de: "Trennt Claude für einen Vormittag. Dann wisst ihr, was von Hand noch geht.", en: "Disconnect Claude for one morning. Then you know what still works by hand." },
      },
    ],
    prompt: {
      label: { de: "Auftrag für den Freitag kopieren", en: "Copy the prompt for Friday" },
      text: {
        de: "Zieh zehn Fälle, die du diese Woche vorbereitet hast. Lass eine Abfrage mit Zufallszahl wählen, such sie nicht selbst aus.\n\nZeig mir einen nach dem anderen: was hereinkam, was du vorgeschlagen hast, was freigegeben wurde. Sag nicht dazu, ob du es für richtig hältst.\n\nFrag mich bei jedem: Stimmt er?\n\nSchreib am Ende auf: Datum, wie viele stimmten, was falsch war. Schlag für jeden Fehler eine Regel vor. Ändern werde ich die Regeln selbst.",
        en: "Draw ten of the cases you prepared this week. Let a query with a random number choose them, do not pick them yourself.\n\nShow me one after the other: what came in, what you proposed, what was approved. Do not add whether you think it is right.\n\nAsk me each time: is it right?\n\nAt the end write down: date, how many were right, what was wrong. Propose a rule for each error. I will change the rules myself.",
      },
    },
  },
  plan: [
    {
      id: "betrieb-woche",
      kind: "text",
      label: { de: "Wer sieht jede Woche nach?", en: "Who checks every week?" },
      example: { de: "Mehmet Aydin, freitags, zehn Fälle", en: "Mehmet Aydin, ten cases on Fridays" },
    },
    {
      id: "betrieb-aus",
      kind: "text",
      label: { de: "Wer schaltet Claude ab, und wie?", en: "Who switches Claude off, and how?" },
      example: { de: "Mehmet oder Petra trennen die Verbindung, geübt im Januar", en: "Mehmet or Petra disconnect it, rehearsed in January" },
    },
    {
      id: "betrieb-danach",
      kind: "text",
      label: { de: "Welcher Ablauf kommt danach?", en: "Which workflow comes next?" },
      example: { de: "Reklamationen, mit Tom Brandl", en: "Complaints, with Tom Brandl" },
    },
  ],
  notes: [
    {
      de: "Zehn Fälle finden keine seltenen Fehler. Ist jeder hundertste Fall falsch, stößt du im Schnitt nur alle zehn Wochen auf einen. Bevor ihr Regeln oder Modell ändert, macht deshalb den Test aus Lektion 7 noch einmal.",
      en: "Ten cases do not find rare errors. If one case in a hundred is wrong, you come across one every ten weeks on average. So run the test from lesson 7 again before you change the rules or the model.",
    },
    {
      de: "Das Limit gilt für die Arbeit in Slack und für Nutzung, die über die Plätze hinausgeht. Die Plätze selbst kosten jeden Monat dasselbe.",
      en: "The limit covers the work in Slack and any use beyond what the seats include. The seats themselves cost the same every month.",
    },
    {
      de: "**Was das Gesetz verlangt, Stand 26. Dezember 2026.** Wer in der Firma KI einsetzt, muss seine Leute dabei unterstützen, damit umgehen zu können. Das gilt seit dem 2. Februar 2025, in neuer Fassung seit dem 27. Juli 2026. Der EU-Kommission genügt eine eigene Liste, wer wann worin geschult wurde. Ein Zertifikat braucht ihr nicht.",
      en: "**What the law asks for, as of 26 December 2026.** Whoever uses AI in a company has to help their staff learn to deal with it. This has applied since 2 February 2025, in a new version since 27 July 2026. For the EU Commission your own list of who was trained when and in what is enough. You do not need a certificate.",
    },
    {
      de: "Seit dem 2. August 2026 müssen Menschen erfahren, dass sie mit einer KI schreiben, wenn es nicht offensichtlich ist. Liest ein Mensch die Antwort wirklich und schickt sie selbst ab, ist nach den Leitlinien der Kommission kein Hinweis nötig. Antwortet Claude allein, gehört er in die erste Nachricht.",
      en: "Since 2 August 2026 people have to be told that they are writing with an AI, unless it is obvious. If a person really reads the answer and sends it, the Commission’s guidelines ask for no notice. If Claude answers on its own, the first message has to say so.",
    },
    {
      de: "Bestellungen vorzubereiten steht nicht auf der Liste der Hochrisiko-Fälle. KI, die Beschäftigte bewertet, steht darauf, und ab dem 2. Dezember 2027 gelten dafür strengere Regeln. Das ist meine Lesart und keine Rechtsberatung.",
      en: "Preparing orders is not on the list of high-risk cases. AI that evaluates staff is, and stricter rules apply to it from 2 December 2027. This is my reading and not legal advice.",
    },
  ],
  sources: [
    {
      title: "KI-Verordnung (EU) 2024/1689, Fassung vom 27. Juli 2026",
      publisher: "EUR-Lex",
      href: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02024R1689-20260727",
      note: { de: "Artikel 4 zur KI-Kompetenz, Artikel 50 zur Transparenz, Anhang III mit den Hochrisiko-Fällen, Artikel 113 mit den Terminen.", en: "Article 4 on AI literacy, Article 50 on transparency, Annex III with the high-risk cases, Article 113 with the dates." },
    },
    {
      title: "AI literacy: questions and answers",
      publisher: "EU Commission",
      href: "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers",
      note: { de: "Eine interne Aufzeichnung genügt, ein Zertifikat ist nicht nötig.", en: "An internal record is enough, a certificate is not needed." },
    },
    {
      title: "Guidelines on transparency obligations",
      publisher: "EU Commission",
      href: "https://digital-strategy.ec.europa.eu/en/library/guidelines-transparency-obligations-providers-and-deployers-ai-systems",
      note: { de: "Wann ein Hinweis auf KI nötig ist und wann nicht. Eine Auslegungshilfe, für Gerichte nicht bindend.", en: "When a notice about AI is needed and when not. Guidance that does not bind the courts." },
    },
    {
      title: "Set a spend limit",
      publisher: "Anthropic",
      href: "https://claude.com/docs/claude-tag/admins/set-spend-limit",
      note: { de: "Warnung in Slack bei 75 und 90 Prozent, danach hält Claude an.", en: "A warning in Slack at 75 and 90 per cent, then Claude stops." },
    },
    {
      title: "Manage usage credits for Team and seat-based Enterprise plans",
      publisher: "Anthropic",
      href: "https://support.claude.com/en/articles/12005970-manage-usage-credits-for-team-and-seat-based-enterprise-plans",
      note: { de: "Wo das Limit für die ganze Firma steht.", en: "Where to find the limit for the whole company." },
    },
  ],
};
