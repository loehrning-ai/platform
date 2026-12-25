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
      body: "Die Verordnung trat zwanzig Tage nach der Veröffentlichung im Amtsblatt (12. Juli 2024) in Kraft.",
      law: "Art. 113, Reg. 2024/1689",
    },
    {
      date: "2. Februar 2025",
      title: "Verbote und KI-Kompetenz",
      body: "Kapitel I und II gelten seitdem: die verbotenen Praktiken aus Art. 5 und die Pflicht zu Maßnahmen für KI-Kompetenz aus Art. 4.",
      law: "Art. 113 lit. a, Reg. 2024/1689",
    },
    {
      date: "2. August 2025",
      title: "GPAI, Governance, Bußgeldrahmen",
      body: "Die Pflichten für Anbieter großer KI-Modelle (Art. 51 bis 56), die Behördenstruktur mit dem EU AI Office und der allgemeine Sanktionsrahmen (Art. 99) sind seitdem anwendbar.",
      law: "Art. 113 lit. b, Reg. 2024/1689",
    },
    {
      date: "2. August 2026",
      title: "Allgemeiner Anwendungsbeginn",
      body: "Die Transparenzpflichten aus Art. 50, das Beschwerderecht aus Art. 85 und das Erklärungsrecht aus Art. 86 sind seitdem anwendbar. Die Kommission kann die GPAI-Pflichten seit diesem Tag durchsetzen. Der AI Omnibus hat dieses Datum nicht verschoben.",
      law: "Art. 113, Reg. 2024/1689",
    },
    {
      date: "2. Dezember 2026",
      title: "Zwei weitere Verbote",
      body: "Verboten sind seitdem auch KI-Systeme, die intime Inhalte über erkennbare Personen ohne deren Zustimmung oder Darstellungen sexuellen Kindesmissbrauchs erzeugen. Am selben Tag endete die Übergangsfrist für die maschinenlesbare Markierung nach Art. 50 Abs. 2, die für Systeme galt, die vor dem 2. August 2026 auf dem Markt waren.",
      law: "Art. 111 Abs. 4 und Art. 113 lit. a, geändert durch 2026/1744",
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
      body: "Chapters I and II began to apply: the prohibited practices in Article 5 and the obligation in Article 4 to take measures for AI literacy.",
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
      body: "The transparency obligations in Article 50, the right to lodge a complaint in Article 85, and the right to an explanation in Article 86 have applied since then. The Commission has been able to enforce the GPAI obligations since that day. The AI Omnibus did not move this date.",
      law: "Article 113, Regulation 2024/1689",
    },
    {
      date: "2 December 2026",
      title: "Two more prohibitions",
      body: "Since then, AI systems that generate intimate content of identifiable people without their consent, or child sexual-abuse material, have been prohibited as well. The transition period for machine-readable marking under Article 50(2) ended on the same day; it covered systems placed on the market before 2 August 2026.",
      law: "Article 111(4) and Article 113(a), as amended by 2026/1744",
    },
    {
      date: "December 2027 and August 2028",
      title: "High-risk rules postponed by binding law",
      body: "Regulation (EU) 2026/1744 sets new high-risk dates: 2 December 2027 for stand-alone Annex III systems and 2 August 2028 for systems embedded in regulated products. It was published on 24 July 2026 and entered into force on 27 July 2026.",
      law: "OJ L, 2026/1744",
    },
  ],
};
