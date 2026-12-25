import { Ref, Section, SubHeading, Text } from "@/features/blog/components/article";

export function PraxisEn() {
  return (
    <Section id="praxis" title="What you can do now">
      <Text>
        <p className="art-lead">
          Four questions for employees and five steps for small businesses.
        </p>
      </Text>

      <SubHeading>For employees</SubHeading>
      <Text>
        <p>As an employee, check your position:</p>
        <ol>
          <li>
            Can you recognise when an AI system makes or prepares a decision
            about you? For example, software that sorts CVs before a person
            reads them.
          </li>
          <li>
            Do you know which data the system uses about you, and can you
            access or correct it? The GDPR, not the AI Act, governs those
            rights.
          </li>
          <li>
            Can you distinguish an AI output from a human decision? An AI
            output carries no legal or professional judgment.
          </li>
          <li>
            Do you know where you can complain? Since 2 August 2026, Article 85
            has let you complain to the market-surveillance authority. In
            Germany, the Federal Network Agency is the central complaints body.
          </li>
        </ol>
      </Text>

      <SubHeading>For small businesses</SubHeading>
      <Text
        notes={[
          {
            title: "Provider or deployer?",
            text: "Using a finished tool: deployer. Building a system or marketing it under your own name: provider, with substantially more obligations.",
          },
        ]}
      >
        <p>
          As a small business using finished tools such as ChatGPT or Copilot,
          you are usually a deployer with limited obligations:
        </p>
        <ol>
          <li>
            <strong>Keep an inventory:</strong> Record which AI tools are in
            use, their purposes, and the data they receive. A table is enough
            to start.
          </li>
          <li>
            <strong>Implement Article 4:</strong> Train staff in a way that
            suits their work. No certificate is required, and you do not have
            to measure what your staff know. You can keep an internal record of
            the training.{" "}
            <Ref>
              (Source: Commission Q&amp;A on Article 4, version of 26 November
              2026)
            </Ref>
          </li>
          <li>
            <strong>Comply with Article 50:</strong> Does your customer chatbot
            identify itself as AI? Are AI-generated images or videos disclosed
            where Article 50 requires it? This has been mandatory since 2
            August 2026. The Commission&apos;s guidelines of July 2026 give
            examples. There is also the voluntary transparency code of 10 June
            2026; the Commission and the AI Board found it adequate on 8 and 9
            July 2026.{" "}
            <Ref>
              (Source: European Commission, Guidelines on transparency
              obligations; Code of Practice on Transparency of AI-generated
              Content)
            </Ref>
          </li>
          <li>
            <strong>Check for high-risk uses:</strong> Do you use AI for
            recruitment, credit decisions, or exams? Such uses are likely to
            fall under Annex III, with obligations from 2 December 2027. The
            Commission&apos;s guidelines on classification are still only a
            draft (as of 25 December 2026). Recording the use now reduces later
            implementation work.
          </li>
          <li>
            <strong>Ask questions:</strong> The Commission has operated the
            free AI Act Service Desk and its central information platform since
            8 October 2025.{" "}
            <Ref>(Source: European Commission, 8 October 2025)</Ref>
          </li>
        </ol>
      </Text>
    </Section>
  );
}
