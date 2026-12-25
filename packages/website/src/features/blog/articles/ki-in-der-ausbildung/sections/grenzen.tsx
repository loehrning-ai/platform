import { Section, Text } from "@/features/blog/components/article";
import { Paragraphs, copyFor, type SectionProps } from "./shared";

export function Grenzen({ locale, context }: SectionProps) {
  const copy = copyFor(locale);

  return (
    <Section id="grenzen" title={copy.headings.grenzen}>
      <Text>
        <Paragraphs sources={copy.grenzen} context={context} />
      </Text>
    </Section>
  );
}
