import { Row, Section, Text } from "@/features/blog/components/article";
import { claimDate, claimRange } from "./dates";
import { Rich } from "./rich";
import { Paragraphs, copyFor, type SectionProps } from "./shared";

export function WarumJetzt({ locale, context }: SectionProps) {
  const { headings, warumJetzt: copy } = copyFor(locale);

  return (
    <Section id="warum-jetzt" title={headings["warum-jetzt"]}>
      <Text>
        <Paragraphs sources={copy.paragraphs} context={context} />
      </Text>
      <ol role="list" aria-label={copy.routeLabel} className="art-rows">
        {copy.stations.map((station) => {
          const [startId, endId] = station.claims;
          return (
            <Row
              key={startId}
              heading={
                endId
                  ? claimRange(startId, endId, locale, { compact: false })
                  : claimDate(startId, locale)
              }
            >
              <p>
                <Rich source={station.what} context={context} />
              </p>
            </Row>
          );
        })}
      </ol>
    </Section>
  );
}
