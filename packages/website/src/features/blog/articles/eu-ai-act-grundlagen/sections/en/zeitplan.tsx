import {
  Ref,
  Row,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";
import { AI_ACT_DATES } from "../dates";

export function ZeitplanEn() {
  return (
    <Section id="zeitplan" title="Timeline: what applies from when">
      <Text>
        <p className="art-lead">
          Article 113 stages application over several years. Most stages have
          been reached; the high-risk rules are still to come.
        </p>
      </Text>

      <Rows ordered>
        {AI_ACT_DATES.en.map((entry) => (
          <Row
            key={entry.date}
            heading={entry.date}
            margin={<>Source: {entry.law}</>}
          >
            <p>
              <strong>{entry.title}.</strong> {entry.body}
            </p>
          </Row>
        ))}
      </Rows>

      <SubHeading>Fines</SubHeading>
      <Text
        notes={[
          {
            title: "Article 99, fines framework",
            text: "EUR 35m / 7% for prohibited practices. EUR 15m / 3% for most obligations. EUR 7.5m / 1% for incorrect information. SMEs: the lower amount in each case.",
            repeats: true,
          },
        ]}
      >
        <p>
          Breaches of the Article 5 prohibitions can be fined up to EUR 35
          million or 7% of total worldwide annual turnover, whichever is
          higher.
        </p>
        <p>
          For most other obligations, including the Article 50 transparency
          rules, the ceiling is EUR 15 million or 3%; for incorrect,
          incomplete, or misleading information to authorities, EUR 7.5
          million or 1%. For SMEs, the lower amount applies in each case.
          Since the AI Omnibus, the same is true for slightly larger
          businesses, the small mid-caps, at the two lower levels.{" "}
          <Ref>
            (Source: EU AI Act, Article 99(3) to (6a), as amended by 2026/1744)
          </Ref>
        </p>
      </Text>
    </Section>
  );
}
