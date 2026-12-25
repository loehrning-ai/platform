import type { ReactNode } from "react";
import {
  Row,
  Rows,
  Section,
  SubHeading,
  Text,
} from "../../_components/article";

interface Recht {
  readonly frage: string;
  readonly law: string;
  readonly since: string;
  readonly antwort: ReactNode;
}

const RECHTE: readonly Recht[] = [
  {
    frage: "Muss mir ein Chatbot sagen, dass er kein Mensch ist?",
    law: "Art. 50 Abs. 1",
    since: "ab 2. August 2026",
    antwort: (
      <>
        Grundsätzlich ja. Systeme, die direkt mit Menschen interagieren,
        müssen so gestaltet sein, dass du über die KI-Interaktion informiert
        wirst, außer es ist aus den Umständen offensichtlich. Ausgenommen
        sind bestimmte Strafverfolgungsfälle.
      </>
    ),
  },
  {
    frage: "Müssen Deepfakes gekennzeichnet sein?",
    law: "Art. 50 Abs. 2 und 4",
    since: "ab 2. August 2026",
    antwort: (
      <>
        Ja, auf zwei Ebenen: Anbieter generativer Systeme müssen Ausgaben
        maschinenlesbar markieren (Abs. 2), und wer einen Deepfake
        veröffentlicht, muss die künstliche Erzeugung offenlegen (Abs. 4),
        mit Erleichterungen für erkennbar künstlerische oder satirische
        Inhalte. Für bestimmte Altsysteme gilt bei der technischen Markierung
        eine Übergangsfrist bis zum 2. Dezember 2026.
      </>
    ),
  },
  {
    frage: "Kann ich eine Erklärung verlangen, wenn KI über mich mitentscheidet?",
    law: "Art. 86",
    since: "ab 2. August 2026",
    antwort: (
      <>
        Ja. Trifft ein Betreiber auf Basis der Ausgabe eines
        Hochrisiko-Systems nach Anhang III eine Entscheidung mit rechtlicher
        oder ähnlich erheblicher Wirkung für dich, etwa bei Kredit,
        Einstellung oder Sozialleistungen, kannst du eine klare und
        aussagekräftige Erklärung zur Rolle des Systems verlangen. Praktisch
        greift das Recht, soweit die Hochrisiko-Pflichten anwendbar werden,
        nach dem beschlossenen Zeitplan also schrittweise ab Ende 2027.
      </>
    ),
  },
  {
    frage: "Wovor schützt mich das Gesetz schon heute?",
    law: "Art. 5",
    since: "seit 2. Februar 2025",
    antwort: (
      <>
        Vor den verbotenen Praktiken: Social Scoring, Emotionserkennung am
        Arbeitsplatz und in Schulen (außer Medizin und Sicherheit),
        ungezieltem Aufbau von Gesichtsdatenbanken, gezielter Manipulation
        und der Ausnutzung von Schutzbedürftigkeit. Für sie gilt der höchste
        Bußgeldrahmen des Gesetzes.
      </>
    ),
  },
  {
    frage: "Wo kann ich mich beschweren?",
    law: "Art. 85",
    since: "ab 2. August 2026",
    antwort: (
      <>
        Bei der zuständigen Marktüberwachungsbehörde deines Landes, wenn du
        einen Verstoß gegen die Verordnung vermutest. In Deutschland macht
        das seit dem 29. Juli 2026 geltende KI-MIG die Bundesnetzagentur zur
        zentralen Anlaufstelle und Beschwerdestelle, soweit keine Fachbehörde
        zuständig ist; nutze den offiziell veröffentlichten Weg.
        Verbraucherzentralen helfen bei rechtlicher Erstberatung.
      </>
    ),
  },
  {
    frage: "Und das Recht auf einen Menschen statt der Maschine?",
    law: "Art. 22 DSGVO",
    since: "gilt seit 2018",
    antwort: (
      <>
        Das regelt die DSGVO: Art. 22 gibt dir bei rein automatisierten
        Einzelentscheidungen mit rechtlicher oder ähnlich erheblicher Wirkung
        das Recht auf menschliches Eingreifen und darauf,
        den eigenen Standpunkt darzulegen. AI Act und DSGVO gelten
        nebeneinander: Der eine regelt das System, die andere deine Daten.
      </>
    ),
  },
];

export function DeineRechte() {
  return (
    <Section id="rechte" title="Deine Rechte in sechs Fragen">
      <Text>
        <p className="art-lead">
          Was du verlangen kannst, mit Artikel und Datum. Im Einzelfall gelten
          Ausnahmen und Übergangsregeln.
        </p>
      </Text>

      <Rows>
        {RECHTE.map((recht) => (
          <Row
            key={recht.frage}
            heading={recht.frage}
            margin={
              <>
                <b>{recht.law}</b>, {recht.since}
              </>
            }
          >
            <p>{recht.antwort}</p>
          </Row>
        ))}
      </Rows>

      <SubHeading>Bei konkreten Rechtsfragen</SubHeading>
      <Text>
        <p>
          Diese Erklärung ersetzt keine Rechtsberatung. Erste Anlaufstellen:
          Verbraucherzentrale (verbraucherzentrale.de) oder eine Kanzlei für
          IT- und Medienrecht.
        </p>
      </Text>
    </Section>
  );
}
