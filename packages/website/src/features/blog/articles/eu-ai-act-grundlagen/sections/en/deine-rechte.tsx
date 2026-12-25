import type { ReactNode } from "react";
import {
  Row,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";

interface RightEn {
  readonly question: string;
  readonly law: string;
  readonly since: string;
  readonly answer: ReactNode;
}

const RIGHTS_EN: readonly RightEn[] = [
  {
    question: "Must a chatbot tell me that it is not human?",
    law: "Article 50(1)",
    since: "since 2 August 2026",
    answer: (
      <>
        Generally, yes. Systems that interact directly with people must be
        designed so that the person is informed that they are interacting with
        an AI system, unless this is obvious from the circumstances. Limited
        exceptions apply to law enforcement.
      </>
    ),
  },
  {
    question: "Must deepfakes be labelled?",
    law: "Article 50(2) and (4)",
    since: "since 2 August 2026",
    answer: (
      <>
        Yes, at two levels. Providers of generative systems must mark outputs in
        a machine-readable format under paragraph 2. A person who publishes a
        deepfake must disclose that it was artificially generated or manipulated
        under paragraph 4, with lighter treatment for evidently artistic or
        satirical works. Since 2 December 2026, the technical marking
        requirement also covers systems that were on the market before 2 August
        2026.
      </>
    ),
  },
  {
    question:
      "Can I ask for an explanation when AI affects a decision about me?",
    law: "Article 86",
    since: "applicable since 2 August 2026",
    answer: (
      <>
        Yes, but in practice probably only from 2 December 2027. If a deployer
        makes a decision based on the output of an Annex III
        high-risk system and that decision has legal or similarly significant
        effects on you, for example in lending, recruitment, or social benefits,
        you can request a clear and meaningful explanation of the system&apos;s
        role. However, the rules that classify a system under Annex III as
        high-risk only apply from 2 December 2027.
      </>
    ),
  },
  {
    question: "What does the law already protect me from?",
    law: "Article 5",
    since: "since 2 February 2025",
    answer: (
      <>
        The prohibited practices: social scoring, emotion recognition in
        workplaces and schools except for medical or safety reasons, untargeted
        construction of facial-recognition databases, targeted manipulation, and
        exploitation of vulnerabilities. Since 2 December 2026, AI systems that
        generate intimate content of you without your consent have been
        prohibited as well. All prohibitions carry the Regulation&apos;s highest
        fines framework.
      </>
    ),
  },
  {
    question: "Where can I lodge a complaint?",
    law: "Article 85, Section 8 KI-MIG",
    since: "since 2 August 2026",
    answer: (
      <>
        To the competent market-surveillance authority in your country, if you
        suspect a breach of the Regulation. In Germany, the Federal Network
        Agency is the central complaints body. It accepts complaints free of
        charge and only through its online form, and forwards them when another
        authority is responsible. If the AI system comes from the same company
        as the large AI model behind it, or belongs to a very large online
        platform or search engine, you lodge the complaint with the European
        Commission&apos;s AI Act Service Desk. Consumer advice centres give
        initial legal guidance.
      </>
    ),
  },
  {
    question: "What about a right to a person instead of a machine?",
    law: "Article 22 GDPR",
    since: "applicable since 2018",
    answer: (
      <>
        The GDPR covers this. For solely automated individual decisions with
        legal or similarly significant effects, Article 22 GDPR provides
        safeguards including human intervention and the
        opportunity to express your point of view. The AI Act and GDPR apply
        together: one regulates the system, the other your personal data.
      </>
    ),
  },
];

export function DeineRechteEn() {
  return (
    <Section id="rechte" title="Your rights in six questions">
      <Text>
        <p className="art-lead">
          What you can ask for, with article and date. Exceptions and
          transition rules may apply in a specific case.
        </p>
      </Text>

      <Rows>
        {RIGHTS_EN.map((right) => (
          <Row
            key={right.question}
            heading={right.question}
            margin={
              <>
                <b>{right.law}</b>, {right.since}
              </>
            }
          >
            <p>{right.answer}</p>
          </Row>
        ))}
      </Rows>

      <SubHeading>For a specific legal question</SubHeading>
      <Text>
        <p>
          This explanation is not legal advice. In Germany, first points of
          contact include a consumer advice centre (verbraucherzentrale.de) or
          a law firm specialising in technology and media law.
        </p>
      </Text>
    </Section>
  );
}
