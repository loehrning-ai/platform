import { Text } from "@/features/blog/components/article";

export function EinstiegEn() {
  return (
    <section id="einstieg" aria-label="Introduction" className="art-section">
      <Text
        notes={[
          {
            title: "Current to 25 December 2026",
            text: "EU AI Act, Regulation (EU) 2024/1689, as amended by 2026/1744",
          },
          {
            title: "No certificate",
            text: (
              <>
                AI literacy under Article 4 requires no certificate. The
                European Commission says so expressly in its Q&amp;A.
              </>
            ),
          },
        ]}
      >
        <p>
          A chatbot answers your question to an insurer. Software sorts your
          job application before a person sees it. A video shows a politician
          saying words they never said. The EU AI Act has rules for all three
          cases. The rules for chatbots and deepfakes have applied since
          2 August 2026, the ones for recruitment software apply from
          2 December 2027.
        </p>
        <p>
          In June 2026 the EU also decided to postpone the rules for
          high-risk systems. Two claims have circulated since:
          &ldquo;everything has applied since August&rdquo; and &ldquo;everything
          has been postponed&rdquo;. Both are wrong.
        </p>
        <p>
          The EU AI Act applies in stages: its main individual rights have
          been applicable since 2 August 2026, while the most demanding
          high-risk obligations have been moved by binding law to late 2027
          and 2028.
          Since 29 July 2026, the Federal Network Agency has been the central
          complaints body under the KI-MIG.
        </p>
      </Text>
    </section>
  );
}
