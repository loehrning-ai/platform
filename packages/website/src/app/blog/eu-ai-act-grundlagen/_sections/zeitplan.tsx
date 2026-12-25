import {
  Ref,
  Row,
  Rows,
  Section,
  SubHeading,
  Text,
} from "../../_components/article";
import { AI_ACT_DATES } from "./dates";

export function Zeitplan() {
  return (
    <Section id="zeitplan" title="Zeitplan: ab wann was gilt">
      <Text>
        <p className="art-lead">
          Art. 113 staffelt die Anwendung über mehrere Jahre; der 2. August
          2026 ist ein Stichtag unter mehreren.
        </p>
      </Text>

      <Rows ordered>
        {AI_ACT_DATES.de.map((entry) => (
          <Row
            key={entry.date}
            heading={entry.date}
            margin={<>Quelle: {entry.law}</>}
          >
            <p>
              <strong>{entry.title}.</strong> {entry.body}
            </p>
          </Row>
        ))}
      </Rows>

      <SubHeading>Bußgelder</SubHeading>
      <Text
        notes={[
          {
            title: "Art. 99, Bußgeldrahmen",
            text: "35 Mio. EUR / 7% bei Verbotenem. 15 Mio. EUR / 3% bei den meisten Pflichten. 7,5 Mio. EUR / 1% bei Falschangaben. KMU: der jeweils niedrigere Wert.",
            repeats: true,
          },
        ]}
      >
        <p>
          Verstöße gegen die Verbote aus Art. 5 können bis zu 35 Mio. EUR
          oder 7 Prozent des weltweiten Jahresumsatzes kosten, je nachdem,
          welcher Betrag höher ist.
        </p>
        <p>
          Für die meisten übrigen Pflichten,
          darunter die Transparenzregeln aus Art. 50, liegt die Obergrenze
          bei 15 Mio. EUR oder 3 Prozent, für falsche Angaben gegenüber
          Behörden bei 7,5 Mio. EUR oder 1 Prozent. Für KMU gilt jeweils der
          niedrigere Wert.{" "}
          <Ref>(Quelle: EU AI Act Art. 99 Abs. 3 bis 6, Reg. 2024/1689)</Ref>
        </p>
      </Text>
    </Section>
  );
}
