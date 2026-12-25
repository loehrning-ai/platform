import { Ref, Section, SubHeading, Text } from "../../../_components/article";

export function Stand2026En() {
  return (
    <Section id="stand" title="The AI Omnibus is published and in force">
      <Text
        notes={[
          {
            title: "Law in force",
            text: "Regulation (EU) 2024/1689, as amended by Regulation (EU) 2026/1744.",
            repeats: true,
          },
          {
            title: "In force since 27 July",
            text: "AI Omnibus published as Regulation (EU) 2026/1744. High-risk obligations from December 2027 and August 2028.",
            repeats: true,
          },
        ]}
      >
        <p className="art-lead">
          The EU postponed the high-risk rules. 2 August 2026 is still a key
          date.
        </p>
        <p>
          On 19 November 2025, the European Commission presented the Digital
          Omnibus on AI, a proposal to amend the AI Act (COM(2025) 836). The
          harmonised technical standards for high-risk providers were far
          behind schedule at CEN and CENELEC; by mid-2026, none had been
          cited in the Official Journal. The slogan was &ldquo;stop the
          clock&rdquo;: do not apply the rules until the tools exist.{" "}
          <Ref>
            (Source: OEIL 2025/0359(COD); European Commission, AI Act
            standardisation)
          </Ref>
        </p>
        <p>
          The proposal tied the high-risk start to the standards; the
          adopted text sets two fixed dates. Parliament approved it on 16 June
          2026, the Council on 29 June 2026, and it was signed on 8 July 2026.
          As Regulation (EU) 2026/1744, it was published in the Official
          Journal on 24 July 2026 and entered into force on 27 July 2026.{" "}
          <Ref>(Source: OJ L, 2026/1744)</Ref>
        </p>
        <p>
          Adoption, publication, and entry into force are separate legal
          steps. For the AI Omnibus, all three had occurred by 27 July 2026.{" "}
          <Ref>(EU legislative process, position at 28 July 2026)</Ref>
        </p>
      </Text>

      <SubHeading>What the Omnibus changed</SubHeading>
      <Text>
        <p>
          Stand-alone high-risk
          systems under Annex III, such as recruitment screening or credit
          scoring, must meet the high-risk obligations from 2 December 2027
          instead of 2 August 2026. For high-risk AI embedded in regulated
          products under Annex I, including medical devices, the date is 2
          August 2028.
        </p>
        <p>
          Providers of certain legacy systems have until 2 December 2026 to
          comply with the machine-readable marking requirement in Article
          50(2). From 2 December 2026, AI systems used to create
          non-consensual intimate imagery and child sexual-abuse material
          are also prohibited. The EU AI Office receives additional
          enforcement powers.{" "}
          <Ref>(Source: Regulation (EU) 2026/1744)</Ref>
        </p>
      </Text>

      <SubHeading>What the Omnibus did not change</SubHeading>
      <Text>
        <p>
          2 August 2026 is still the general date of application for
          transparency (Article 50), complaints (Article 85) and explanations
          (Article 86). The Article 5 prohibitions and the Article 4 duty to
          take AI literacy measures still apply; since 27 July 2026,
          Article 4 no longer requires a specified literacy level for each
          individual.
        </p>
      </Text>

      <SubHeading>The German act on supervision: KI-MIG</SubHeading>
      <Text
        notes={[
          {
            title: "Germany, KI-MIG",
            text: "In force since 29 July 2026. Federal Network Agency is the central supervisor.",
            repeats: true,
          },
        ]}
      >
        <p>
          In Germany, the Bundestag passed the AI Market Surveillance Act
          (KI-MIG) on 11 June 2026, and the Bundesrat approved it on 10 July
          2026. It designates the
          Federal Network Agency as the central market-surveillance
          authority and complaints contact unless a sector-specific
          authority is responsible.
        </p>
        <p>
          Publication in the Federal Law Gazette
          had not been verified on 28 July 2026; the KI-MIG entered into
          force on 29 July 2026.{" "}
          <Ref>
            (Source: Bundestag decision of 11 June 2026; Bundesrat, 10 July
            2026)
          </Ref>
        </p>
      </Text>
    </Section>
  );
}
