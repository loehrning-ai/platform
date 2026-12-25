import {
  Domain,
  LinkRow,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";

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
    desc: "The 2024 version on EUR-Lex in German; the language selector gives the official English text. The amendments are in Regulation (EU) 2026/1744.",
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
    title: "Legislative file of the AI Omnibus",
    desc: "File 2025/0359(COD) with the proposal, the vote in Parliament, the Council's adoption, the signature and publication.",
    href: "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0359(COD)",
    kind: "Primary source",
    site: "oeil.europarl.europa.eu",
    when: "19 November 2025 to 24 July 2026",
  },
  {
    title: "Article 4 Q&A on AI literacy",
    desc: "The Commission's answers: no certificate, no mandatory format, and measures tailored to the context.",
    href: "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers",
    kind: "Commission",
    site: "digital-strategy.ec.europa.eu",
    when: "version of 26 November 2026",
  },
  {
    title: "Timeline and implementation guidance",
    desc: "The Commission's AI Act overview, with the GPAI Code and AI Act Service Desk.",
    href: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
    kind: "Commission",
    site: "digital-strategy.ec.europa.eu",
  },
  {
    title: "KI-MIG in the Federal Law Gazette",
    desc: "The German text of the implementing act. Section 2 says which authority is responsible, Section 8 covers the central complaints body.",
    href: "https://www.recht.bund.de/bgbl/1/2026/223/VO.html",
    kind: "Primary source",
    site: "recht.bund.de",
    when: "BGBl. 2026 I No. 223, 28 July 2026",
  },
  {
    title: "AI complaints at the Federal Network Agency",
    desc: "How to lodge a complaint, in German, with the online form and the cases that belong to the European Commission.",
    href: "https://www.bundesnetzagentur.de/DE/Fachthemen/Digitales/KI/18_Beschwerdestelle/start.html",
    kind: "Primary source",
    site: "bundesnetzagentur.de",
  },
  {
    title: "KI-MIG in the Bundestag",
    desc: "Bundestag decision on the German implementing act and the debate about it.",
    href: "https://www.bundestag.de/dokumente/textarchiv/2026/kw24-de-ki-1183820",
    kind: "Primary source",
    site: "bundestag.de",
    when: "11 June 2026",
  },
];

/** Sources the text names that have no page of their own in the list above. */
const ALSO_NAMED_EN = [
  "European Commission, AI Act standardisation",
  "Implementing Decision (EU) 2026/2274 of 12 October 2026, first harmonised standard EN 18286:2026",
  "European Commission, General-Purpose AI Code of Practice, 10 July 2025",
  "European Commission, Code of Practice on Transparency of AI-generated Content, 10 June 2026",
  "European Commission, Guidelines on transparency obligations for providers and deployers of AI systems, 20 July 2026",
  "European Commission, Draft guidelines on the classification of high-risk AI systems, 19 May 2026",
  "European Commission, AI Act Service Desk, 8 October 2025",
  "Bundesrat, 10 July 2026, on the KI-MIG",
  "Article 22 GDPR",
] as const;

export function QuellenEn() {
  return (
    <Section id="quellen" title="Sources">
      <Text>
        <p className="art-lead">
          The text in the Official Journal is authoritative. You can check the
          legal claims here. Sources as of 25 December 2026.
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
