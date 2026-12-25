import {
  Domain,
  LinkRow,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";

interface Quelle {
  readonly title: string;
  readonly desc: string;
  readonly href: string;
  readonly kind: "Primärquelle" | "Kommission";
  readonly site: string;
  readonly when?: string;
}

const QUELLEN: readonly Quelle[] = [
  {
    title: "Verordnung (EU) 2024/1689",
    desc: "Der Gesetzestext auf Deutsch in der Fassung von 2024. Die Änderungen stehen in der Verordnung (EU) 2026/1744.",
    href: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32024R1689",
    kind: "Primärquelle",
    site: "EUR-Lex",
    when: "Amtsblatt 12. Juli 2024",
  },
  {
    title: "Verordnung (EU) 2026/1744",
    desc: "Der veröffentlichte AI Omnibus mit dem geänderten Artikel 4, den neuen Hochrisiko-Terminen und Übergangsregeln.",
    href: "https://eur-lex.europa.eu/eli/reg/2026/1744/oj",
    kind: "Primärquelle",
    site: "EUR-Lex",
    when: "in Kraft seit 27. Juli 2026",
  },
  {
    title: "Gesetzgebungsverfahren zum AI Omnibus",
    desc: "Die Akte 2025/0359(COD) mit Vorschlag, Abstimmung im Parlament, Beschluss des Rates, Unterzeichnung und Veröffentlichung.",
    href: "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0359(COD)",
    kind: "Primärquelle",
    site: "oeil.europarl.europa.eu",
    when: "19. November 2025 bis 24. Juli 2026",
  },
  {
    title: "Q&A zu Artikel 4 (KI-Kompetenz)",
    desc: "Die Antworten der Kommission: kein Zertifikat, kein Pflichtformat, kontextbezogene Schulung.",
    href: "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers",
    kind: "Kommission",
    site: "digital-strategy.ec.europa.eu",
    when: "Fassung vom 26. November 2026",
  },
  {
    title: "Zeitplan und Umsetzungshilfen",
    desc: "Übersicht der Kommission zum AI Act, mit GPAI-Kodex und AI Act Service Desk.",
    href: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
    kind: "Kommission",
    site: "digital-strategy.ec.europa.eu",
  },
  {
    title: "KI-MIG im Bundesgesetzblatt",
    desc: "Der Text des deutschen Durchführungsgesetzes. § 2 regelt, welche Behörde zuständig ist, § 8 die zentrale Beschwerdestelle.",
    href: "https://www.recht.bund.de/bgbl/1/2026/223/VO.html",
    kind: "Primärquelle",
    site: "recht.bund.de",
    when: "BGBl. 2026 I Nr. 223, 28. Juli 2026",
  },
  {
    title: "KI-Beschwerdestelle der Bundesnetzagentur",
    desc: "Wie du eine Beschwerde einreichst, mit dem Online-Formular und den Fällen, die zur Europäischen Kommission gehören.",
    href: "https://www.bundesnetzagentur.de/DE/Fachthemen/Digitales/KI/18_Beschwerdestelle/start.html",
    kind: "Primärquelle",
    site: "bundesnetzagentur.de",
  },
  {
    title: "KI-MIG im Bundestag",
    desc: "Beschluss zum deutschen Durchführungsgesetz und die Debatte dazu.",
    href: "https://www.bundestag.de/dokumente/textarchiv/2026/kw24-de-ki-1183820",
    kind: "Primärquelle",
    site: "bundestag.de",
    when: "11. Juni 2026",
  },
];

/** Quellen, die der Text nennt und die oben keine eigene Zeile haben. */
const AUCH_GENANNT = [
  "Europäische Kommission, AI-Act-Standardisierung",
  "Durchführungsbeschluss (EU) 2026/2274 vom 12. Oktober 2026, erste harmonisierte Norm EN 18286:2026",
  "Europäische Kommission, General-Purpose AI Code of Practice, 10. Juli 2025",
  "Europäische Kommission, Code of Practice on Transparency of AI-generated Content, 10. Juni 2026",
  "Europäische Kommission, Guidelines on transparency obligations for providers and deployers of AI systems, 20. Juli 2026",
  "Europäische Kommission, Draft guidelines on the classification of high-risk AI systems, 19. Mai 2026",
  "Europäische Kommission, AI Act Service Desk, 8. Oktober 2025",
  "Bundesrat, 10. Juli 2026, zum KI-MIG",
  "Art. 22 DSGVO",
] as const;

export function Quellen() {
  return (
    <Section id="quellen" title="Quellen">
      <Text>
        <p className="art-lead">
          Maßgeblich ist der Text im Amtsblatt. Hier kannst du die Aussagen
          nachprüfen. Stand der Quellen: 25. Dezember 2026.
        </p>
      </Text>

      <Rows>
        {QUELLEN.map((quelle) => (
          <LinkRow
            key={quelle.href}
            href={quelle.href}
            title={quelle.title}
            text={quelle.desc}
            margin={
              <>
                <b>{quelle.kind}</b>, <Domain>{quelle.site}</Domain>
                {quelle.when ? `, ${quelle.when}` : null}
              </>
            }
            newTab="öffnet in einem neuen Tab"
          />
        ))}
      </Rows>

      <SubHeading>Im Text außerdem genannt</SubHeading>
      <Text>
        <ul>
          {AUCH_GENANNT.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </Text>
    </Section>
  );
}
