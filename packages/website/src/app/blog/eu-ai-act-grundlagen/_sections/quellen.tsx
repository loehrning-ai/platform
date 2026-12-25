import {
  Domain,
  LinkRow,
  Rows,
  Section,
  SubHeading,
  Text,
} from "../../_components/article";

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
    desc: "Der vollständige Gesetzestext auf Deutsch. Maßgeblich ist dieser Text.",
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
    title: "Rat der EU: Billigung des Omnibus",
    desc: "Pressemitteilung zur endgültigen Zustimmung des Rates, mit den neuen Hochrisiko-Terminen.",
    href: "https://www.consilium.europa.eu/en/press/press-releases/2026/06/29/artificial-intelligence-council-gives-final-green-light-to-simplify-and-streamline-rules/",
    kind: "Primärquelle",
    site: "Consilium",
    when: "29. Juni 2026",
  },
  {
    title: "Q&A zu Artikel 4 (KI-Kompetenz)",
    desc: "Die Antworten der Kommission: kein Zertifikat, kein Pflichtformat, kontextbezogene Schulung.",
    href: "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers",
    kind: "Kommission",
    site: "digital-strategy.ec.europa.eu",
    when: "abgerufen 28. Juli 2026",
  },
  {
    title: "Zeitplan und Umsetzungshilfen",
    desc: "Übersicht der Kommission zum AI Act, mit GPAI-Kodex und AI Act Service Desk.",
    href: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
    kind: "Kommission",
    site: "digital-strategy.ec.europa.eu",
  },
  {
    title: "KI-MIG im Bundestag",
    desc: "Beschluss zum deutschen Durchführungsgesetz, das die Bundesnetzagentur zur zentralen Aufsicht macht.",
    href: "https://www.bundestag.de/dokumente/textarchiv/2026/kw24-de-ki-1183820",
    kind: "Primärquelle",
    site: "bundestag.de",
    when: "11. Juni 2026",
  },
];

/** Quellen, die der Text nennt und die oben keine eigene Zeile haben. */
const AUCH_GENANNT = [
  "OEIL 2025/0359(COD), das Gesetzgebungsverfahren zum AI Omnibus",
  "Europäische Kommission, AI-Act-Standardisierung",
  "Europäische Kommission, General-Purpose AI Code of Practice, 10. Juli 2025",
  "Europäische Kommission, Code of Practice on Transparency of AI-generated Content, 10. Juni 2026",
  "Europäische Kommission, AI Act Service Desk, 8. Oktober 2025",
  "Bundesrat, 10. Juli 2026, zum KI-MIG",
  "Art. 22 DSGVO",
] as const;

export function Quellen() {
  return (
    <Section id="quellen" title="Quellen">
      <Text>
        <p className="art-lead">
          Maßgeblich ist der Text im Amtsblatt. Hier prüfst du jede Aussage
          nach. Alle Quellen zuletzt geprüft am 28. Juli 2026.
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
