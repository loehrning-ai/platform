import {
  Domain,
  LinkRow,
  Rows,
  Section,
  SubHeading,
  Text,
} from "../../../_components/article";

interface SourceEn {
  readonly title: string;
  readonly desc: string;
  readonly href: string;
  readonly kind: "Primary source" | "Commission";
  readonly site: string;
  readonly when?: string;
}

const SOURCES_EN: readonly SourceEn[] = [
  {
    title: "Regulation (EU) 2024/1689",
    desc: "The complete regulation on EUR-Lex in German; the language selector gives the official English text. The enacted text is authoritative.",
    href: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32024R1689",
    kind: "Primary source",
    site: "EUR-Lex",
    when: "Official Journal, 12 July 2024",
  },
  {
    title: "Regulation (EU) 2026/1744",
    desc: "The published AI Omnibus, including the amended Article 4, the new high-risk dates, and transition rules.",
    href: "https://eur-lex.europa.eu/eli/reg/2026/1744/oj",
    kind: "Primary source",
    site: "EUR-Lex",
    when: "in force since 27 July 2026",
  },
  {
    title: "Council of the EU: approval of the Omnibus",
    desc: "Council press release on its final approval, with the new high-risk dates.",
    href: "https://www.consilium.europa.eu/en/press/press-releases/2026/06/29/artificial-intelligence-council-gives-final-green-light-to-simplify-and-streamline-rules/",
    kind: "Primary source",
    site: "Consilium",
    when: "29 June 2026",
  },
  {
    title: "Article 4 Q&A on AI literacy",
    desc: "The Commission's answers: no certificate, no mandatory format, and measures tailored to the context.",
    href: "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers",
    kind: "Commission",
    site: "digital-strategy.ec.europa.eu",
    when: "accessed 28 July 2026",
  },
  {
    title: "Timeline and implementation guidance",
    desc: "The Commission's AI Act overview, with the GPAI Code and AI Act Service Desk.",
    href: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
    kind: "Commission",
    site: "digital-strategy.ec.europa.eu",
  },
  {
    title: "KI-MIG in the Bundestag",
    desc: "Bundestag record of the German implementing act that makes the Federal Network Agency the central supervisor.",
    href: "https://www.bundestag.de/dokumente/textarchiv/2026/kw24-de-ki-1183820",
    kind: "Primary source",
    site: "bundestag.de",
    when: "11 June 2026",
  },
];

/** Sources the text names that have no page of their own in the list above. */
const ALSO_NAMED_EN = [
  "OEIL 2025/0359(COD), the legislative file of the AI Omnibus",
  "European Commission, AI Act standardisation",
  "European Commission, General-Purpose AI Code of Practice, 10 July 2025",
  "European Commission, Code of Practice on Transparency of AI-generated Content, 10 June 2026",
  "European Commission, AI Act Service Desk, 8 October 2025",
  "Bundesrat, 10 July 2026, on the KI-MIG",
  "Article 22 GDPR",
] as const;

export function QuellenEn() {
  return (
    <Section id="quellen" title="Sources">
      <Text>
        <p className="art-lead">
          The text in the Official Journal is authoritative. Check every legal
          claim here. All sources last reviewed on 28 July 2026.
        </p>
      </Text>

      <Rows>
        {SOURCES_EN.map((source) => (
          <LinkRow
            key={source.href}
            href={source.href}
            title={source.title}
            text={source.desc}
            margin={
              <>
                <b>{source.kind}</b>, <Domain>{source.site}</Domain>
                {source.when ? `, ${source.when}` : null}
              </>
            }
            newTab="opens in a new tab"
          />
        ))}
      </Rows>

      <SubHeading>Also named in the text</SubHeading>
      <Text>
        <ul>
          {ALSO_NAMED_EN.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </Text>
    </Section>
  );
}
