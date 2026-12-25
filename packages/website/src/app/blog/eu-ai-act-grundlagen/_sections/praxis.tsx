import { Ref, Section, SubHeading, Text } from "../../_components/article";

export function Praxis() {
  return (
    <Section id="praxis" title="Was du jetzt tun kannst">
      <Text>
        <p className="art-lead">
          Vier Fragen für Beschäftigte, fünf Schritte für kleine Unternehmen.
        </p>
      </Text>

      <SubHeading>Für Beschäftigte</SubHeading>
      <Text>
        <p>
          Als Beschäftigte oder Beschäftigter prüfst du deinen Stand so:
        </p>
        <ol>
          <li>
            Erkennst du, wann ein KI-System eine Entscheidung über dich trifft
            oder vorbereitet? Beispiel: Software, die Lebensläufe automatisch
            sortiert, bevor ein Mensch sie liest.
          </li>
          <li>
            Weißt du, welche Daten das System über dich nutzt, und kannst du
            sie einsehen oder korrigieren lassen? Das regelt die DSGVO, nicht
            der AI Act.
          </li>
          <li>
            Kannst du den Unterschied zwischen einem KI-Ergebnis und einer
            menschlichen Entscheidung benennen? Ein KI-Ergebnis enthält keine
            rechtliche oder fachliche Bewertung.
          </li>
          <li>
            Weißt du, wo du Einwände erheben kannst? Ab dem 2. August 2026 ist
            das die Marktüberwachungsbehörde nach Art. 85, in Deutschland nach
            dem KI-MIG zentral die Bundesnetzagentur, soweit keine Fachbehörde
            zuständig ist.
          </li>
        </ol>
      </Text>

      <SubHeading>Für kleine Unternehmen</SubHeading>
      <Text
        notes={[
          {
            title: "Anbieter oder Betreiber?",
            text: "Werkzeug nur benutzen: Betreiber. System bauen oder unter eigenem Namen vermarkten: Anbieter, mit deutlich mehr Pflichten.",
          },
        ]}
      >
        <p>
          Als kleines Unternehmen, das fertige Werkzeuge wie ChatGPT oder
          Copilot einsetzt, bist du meist Betreiber mit überschaubaren
          Pflichten:
        </p>
        <ol>
          <li>
            <strong>Inventar anlegen:</strong> Welche KI-Werkzeuge sind im
            Einsatz, wofür, mit welchen Daten? Eine Tabelle genügt für den
            Anfang.
          </li>
          <li>
            <strong>Art. 4 umsetzen:</strong> Beschäftigte kontextbezogen
            schulen und die Schulung intern dokumentieren. Kein Zertifikat,
            keine Prüfung nötig.{" "}
            <Ref>(Quelle: Commission Q&amp;A zu Art. 4, Mai 2025)</Ref>
          </li>
          <li>
            <strong>Art. 50 vorbereiten:</strong> Hat euer Kunden-Chatbot einen
            KI-Hinweis? Werden KI-generierte Bilder oder Videos offengelegt, wo
            Art. 50 das verlangt? Das ist ab dem 2. August 2026 Pflicht.
            Formulierungshilfen gibt der freiwillige Transparenz-Kodex der
            Kommission vom 10. Juni 2026; Kommission und KI-Gremium bewerteten
            ihn am 8. und 9. Juli 2026 als geeignet.{" "}
            <Ref>
              (Quelle: Europäische Kommission, Code of Practice on
              Transparency of AI-generated Content)
            </Ref>
          </li>
          <li>
            <strong>Hochrisiko prüfen:</strong> Nutzt ihr KI für Bewerbungen,
            Kreditentscheidungen oder Prüfungen? Dann fällt der Einsatz
            voraussichtlich unter Anhang III, mit Pflichten ab dem 2. Dezember
            2027. Haltet den Einsatz schon jetzt fest; das spart später
            Umsetzungsarbeit.
          </li>
          <li>
            <strong>Fragen stellen:</strong> Für Umsetzungsfragen betreibt die
            Kommission seit dem 8. Oktober 2025 den kostenlosen AI Act Service
            Desk mit einer zentralen Informationsplattform.{" "}
            <Ref>(Quelle: Europäische Kommission, 8. Oktober 2025)</Ref>
          </li>
        </ol>
      </Text>
    </Section>
  );
}
