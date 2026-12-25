import {
  Ref,
  Row,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";

export function RisikoklassenEn() {
  return (
    <Section id="risikoklassen" title="Four risk classes and one special case">
      <Text
        notes={[
          {
            title: "Everyday classification",
            text: "A customer-service FAQ chatbot is level\u00a03. The same language model used to assess job applications is level\u00a02.",
          },
        ]}
      >
        <p className="art-lead">
          Classification depends on the use: the same model family can be
          low-risk in one product and subject to the strictest obligations in
          another.
        </p>
      </Text>

      <Rows ordered>
        <Row
          heading="Level 1: Unacceptable risk"
          margin={
            <>
              <b>Article 5</b>, prohibited since 2 February 2025, two more
              prohibitions since 2 December 2026
            </>
          }
        >
          <p>
            Prohibited outright: social scoring, emotion recognition in
            workplaces and schools except for medical or safety reasons,
            untargeted scraping of facial images from the internet to build
            recognition databases, and manipulative techniques that materially
            distort decisions. Since 2 December 2026, AI systems that generate
            intimate content of identifiable people without their consent, or
            child sexual-abuse material, have been prohibited as well.{" "}
            <Ref>(Source: EU AI Act, Article 5(1), points (a) to (h))</Ref>
          </p>
        </Row>
        <Row
          heading="Level 2: High risk"
          margin={
            <>
              <b>Article 6 and Annex III</b>, dates postponed, see{" "}
              <a href="#stand">AI Omnibus</a>
            </>
          }
        >
          <p>
            Systems with a significant effect on a person&apos;s life:
            recruitment screening, credit scoring, exam assessment, and
            critical infrastructure. Obligations include risk management, data
            quality, logging, human oversight, and registration in an EU
            database.
          </p>
        </Row>
        <Row
          heading="Level 3: Limited risk"
          margin={
            <>
              <b>Article 50</b>, transparency obligations since 2 August 2026
            </>
          }
        >
          <p>
            Permitted, but subject to disclosure requirements: people must be
            told when they interact with an AI system, generated content must
            be marked in a machine-readable format, and deepfakes must be
            disclosed.
          </p>
        </Row>
        <Row heading="Level 4: Minimal risk" margin={<>No new obligations</>}>
          <p>
            Most applications fall here: spam filters, navigation apps,
            spelling correction, and recommendation lists. Only voluntary codes
            of conduct and existing law, including data protection law, apply.
          </p>
        </Row>
      </Rows>

      <SubHeading>The special case: large AI models (GPAI)</SubHeading>
      <Text
        notes={[
          {
            title: "GPAI, Articles 51 to 56",
            text: "Provider obligations since 2 August 2025. The Commission has been able to enforce them since 2 August 2026.",
            repeats: true,
          },
        ]}
      >
        <p>
          The special case is <strong>general-purpose AI models</strong>{" "}
          (GPAI), meaning the models behind tools such as ChatGPT, Claude, or
          Gemini. A separate chapter applies to them regardless of use. Since
          2 August 2025, their providers have
          had to supply technical documentation, comply with EU copyright law,
          and publish a sufficiently detailed summary of training content.
          For models that were on the market before that day, the deadline is
          2 August 2027.{" "}
          <Ref>
            (Source: EU AI Act, Articles 51 to 56, Article 111(3) and Article
            113)
          </Ref>
        </p>
        <p>
          On 10 July 2025 the Commission published a voluntary General-Purpose
          AI Code of Practice, signed by OpenAI, Anthropic, Google, Microsoft
          and others. The Commission calls it an adequate voluntary tool for
          providers to demonstrate compliance. It has been able to enforce the
          GPAI obligations since 2 August 2026.{" "}
          <Ref>
            (Source: European Commission, General-Purpose AI Code of Practice,
            10 July 2025)
          </Ref>
        </p>
      </Text>
    </Section>
  );
}
