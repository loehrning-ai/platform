import { Ref, Section, SubHeading, Text } from "@/features/blog/components/article";

export function GrundlagenEn() {
  return (
    <Section id="grundlagen" title="What the law regulates">
      <Text
        notes={[
          {
            title: "Regulation (EU) 2024/1689",
            text: "In the 2024 version: 113 articles, 13 annexes, and 180 recitals. In force since 1 August 2024, with application staged through 2028.",
          },
        ]}
      >
        <p className="art-lead">
          The EU AI Act regulates specific uses: the greater the risk to
          people, the stricter the obligations.
        </p>
        <p>
          The EU AI Act is Regulation (EU) 2024/1689. It was adopted on 13
          June 2024, published in the Official Journal of the European Union
          on 12 July 2024, and entered into force on 1 August 2024.{" "}
          <Ref>(Source: EUR-Lex, CELEX:32024R1689)</Ref> As a regulation, it
          applies directly in every Member State; Germany only has to organise
          national supervision.
        </p>
      </Text>

      <SubHeading>Who the law addresses</SubHeading>
      <Text
        notes={[
          {
            title: "Article 2(10)",
            text: "Purely personal, non-professional use is exempt from the obligations for deployers.",
            repeats: true,
          },
        ]}
      >
        <p>
          The law addresses two main roles: <strong>providers</strong>{" "}
          develop an AI system and place it on the market;{" "}
          <strong>deployers</strong> use a finished system in a professional
          context, such as a company pre-screening job applications with
          software. Importers and distributors are also covered. Individuals
          are rarely addressed directly: a person who uses an AI system
          exclusively for a personal, non-professional activity is exempt from
          the obligations for deployers.{" "}
          <Ref>(Source: EU AI Act, Article 2(10), Regulation 2024/1689)</Ref>
        </p>
      </Text>

      <SubHeading>AI literacy under Article 4</SubHeading>
      <Text
        notes={[
          {
            title: "Article 4, AI literacy",
            text: "Applies since 2 February 2025; measures must fit the context. National authorities have supervised it since 2 August 2026.",
          },
        ]}
      >
        <p>
          One obligation still affects individuals indirectly:{" "}
          <strong>Article 4</strong> has required providers and deployers
          since 2 February 2025 to take measures that support the development
          of AI literacy among their staff and other people who use AI on
          their behalf. They must consider technical knowledge, experience,
          education and training, the context of use, and the people affected.
        </p>
        <p>
          Since the amendment by Regulation (EU) 2026/1744, an organisation
          does not have to guarantee a specified literacy level for each
          individual. No format, mandatory examination, or minimum certificate
          is prescribed. Credible measures suited to the context are still
          required; a record without a measure is not enough.{" "}
          <Ref>
            (Source: Article 4 as amended by Regulation (EU) 2026/1744;
            Commission Q&amp;A on Article 4, version of 26 November 2026)
          </Ref>
        </p>
      </Text>
    </Section>
  );
}
