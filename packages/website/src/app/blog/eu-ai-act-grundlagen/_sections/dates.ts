import type { Locale } from "@/lib/i18n/locale";

interface AiActDate {
  readonly date: string;
  readonly title: string;
  readonly body: string;
  /** The article of the Regulation (or the act) that sets the date. */
  readonly law: string;
}

/** When the EU AI Act applies, in stages (Article 113, amended by 2026/1744). */
export const AI_ACT_DATES: Readonly<Record<Locale, readonly AiActDate[]>> = {
  de: [
    {
      date: "1. August 2024",
      title: "In Kraft, noch ohne Pflichten",
      body: "Die Verordnung tritt zwanzig Tage nach der Veröffentlichung im Amtsblatt (12. Juli 2024) in Kraft.",
      law: "Art. 113, Reg. 2024/1689",
    },
    {
      date: "2. Februar 2025",
      title: "Verbote und KI-Kompetenz",
      body: "Kapitel I und II gelten: die verbotenen Praktiken aus Art. 5 und die Schulungspflicht aus Art. 4.",
      law: "Art. 113 lit. a, Reg. 2024/1689",
    },
    {
      date: "2. August 2025",
      title: "GPAI, Governance, Bußgeldrahmen",
      body: "Die Pflichten für Anbieter großer KI-Modelle (Art. 51 bis 56), die Behördenstruktur mit dem EU AI Office und der allgemeine Sanktionsrahmen (Art. 99) werden anwendbar.",
      law: "Art. 113 lit. b, Reg. 2024/1689",
    },
    {
      date: "2. August 2026",
      title: "Allgemeiner Anwendungsbeginn",
      body: "Die Transparenzpflichten aus Art. 50, das Beschwerderecht aus Art. 85 und das Erklärungsrecht aus Art. 86 werden anwendbar. Die Mitgliedstaaten müssen ihre Marktüberwachung benannt haben, und die Kommission kann die GPAI-Pflichten durchsetzen. Dieses Datum steht unverändert im Gesetz.",
      law: "Art. 113, Reg. 2024/1689",
    },
    {
      date: "Dezember 2027 und August 2028",
      title: "Hochrisiko, verbindlich verschoben",
      body: "Die Verordnung (EU) 2026/1744 setzt die Hochrisiko-Termine neu: 2. Dezember 2027 für eigenständige Anhang-III-Systeme, 2. August 2028 für produktintegrierte Systeme. Sie wurde am 24. Juli 2026 veröffentlicht und trat am 27. Juli 2026 in Kraft.",
      law: "ABl. L, 2026/1744",
    },
  ],
  en: [
    {
      date: "1 August 2024",
      title: "Entry into force, before obligations applied",
      body: "The Regulation entered into force 20 days after publication in the Official Journal on 12 July 2024.",
      law: "Article 113, Regulation 2024/1689",
    },
    {
      date: "2 February 2025",
      title: "Prohibitions and AI literacy",
      body: "Chapters I and II began to apply: the prohibited practices in Article 5 and the AI literacy obligation in Article 4.",
      law: "Article 113(a), Regulation 2024/1689",
    },
    {
      date: "2 August 2025",
      title: "GPAI, governance, and the fines framework",
      body: "The obligations for providers of general-purpose AI models under Articles 51 to 56, the governance structure including the EU AI Office, and the general penalties framework in Article 99 became applicable.",
      law: "Article 113(b), Regulation 2024/1689",
    },
    {
      date: "2 August 2026",
      title: "General date of application",
      body: "The transparency obligations in Article 50, the right to lodge a complaint in Article 85, and the right to an explanation in Article 86 become applicable. Member States must have designated their market-surveillance authorities, and the Commission can enforce the GPAI obligations. This date remains unchanged in the law.",
      law: "Article 113, Regulation 2024/1689",
    },
    {
      date: "December 2027 and August 2028",
      title: "High-risk rules postponed by binding law",
      body: "Regulation (EU) 2026/1744 sets new high-risk dates: 2 December 2027 for stand-alone Annex III systems and 2 August 2028 for systems embedded in regulated products. It was published on 24 July 2026 and entered into force on 27 July 2026.",
      law: "OJ L, 2026/1744",
    },
  ],
};
