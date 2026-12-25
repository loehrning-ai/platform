import { Section, Text } from "@/features/blog/components/article";
import { Paragraphs, copyFor, type SectionProps } from "./shared";

export function Berichtsheft({ locale, context }: SectionProps) {
  const copy = copyFor(locale);

  return (
    <Section id="berichtsheft" title={copy.headings.berichtsheft}>
      <Text>
        <Paragraphs sources={copy.berichtsheft} context={context} />
      </Text>
    </Section>
  );
}
