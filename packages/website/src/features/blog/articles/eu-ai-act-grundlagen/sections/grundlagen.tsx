import { Ref, Section, SubHeading, Text } from "@/features/blog/components/article";

export function Grundlagen() {
  return (
    <Section id="grundlagen" title="Was das Gesetz regelt">
      <Text
        notes={[
          {
            title: "Reg. (EU) 2024/1689",
            text: "In der Fassung von 2024: 113 Artikel, 13 Anhänge, 180 Erwägungsgründe. In Kraft seit 1. August 2024, Anwendung gestaffelt bis 2028.",
          },
        ]}
      >
        <p className="art-lead">
          Der EU AI Act regelt Einsatzzwecke: Je größer das Risiko für
          Menschen, desto strenger die Pflichten.
        </p>
        <p>
          Der EU AI Act ist die Verordnung (EU) 2024/1689. Sie wurde am
          13. Juni 2024 angenommen, am 12. Juli 2024 im Amtsblatt der EU
          veröffentlicht und ist am 1. August 2024 in Kraft getreten.{" "}
          <Ref>(Quelle: EUR-Lex, CELEX:32024R1689)</Ref> Als Verordnung gilt
          sie unmittelbar in jedem Mitgliedstaat; Deutschland muss nur die
          Aufsicht national organisieren.
        </p>
      </Text>

      <SubHeading>An wen sich das Gesetz richtet</SubHeading>
      <Text
        notes={[
          {
            title: "Art. 2 Abs. 10",
            text: "Rein private, nicht berufliche Nutzung ist von den Betreiberpflichten ausgenommen.",
            repeats: true,
          },
        ]}
      >
        <p>
          Das Gesetz richtet sich an zwei Hauptrollen:{" "}
          <strong>Anbieter</strong> entwickeln ein KI-System und bringen es
          auf den Markt, <strong>Betreiber</strong> setzen ein fertiges
          System beruflich ein, etwa eine Firma, die Bewerbungen mit
          Software vorsortiert. Dazu kommen Einführer und Händler. Als
          Privatperson bist du fast nie Adressat: Wer ein KI-System
          ausschließlich privat und nicht beruflich nutzt, ist
          von den Betreiberpflichten ausgenommen.{" "}
          <Ref>(Quelle: EU AI Act Art. 2 Abs. 10, Reg. 2024/1689)</Ref>
        </p>
      </Text>

      <SubHeading>KI-Kompetenz nach Artikel 4</SubHeading>
      <Text
        notes={[
          {
            title: "Art. 4, KI-Kompetenz",
            text: "Gilt seit 2. Februar 2025, kontextbezogen. Aufsicht seit 2. August 2026 durch nationale Behörden.",
          },
        ]}
      >
        <p>
          Eine Pflicht betrifft dich trotzdem indirekt:{" "}
          <strong>Artikel 4</strong> verpflichtet Anbieter und Betreiber
          seit dem 2. Februar 2025, Maßnahmen zu ergreifen, um die
          Entwicklung der KI-Kompetenz ihres Personals und weiterer in ihrem
          Auftrag befasster Personen zu unterstützen. Zu berücksichtigen
          sind technische Kenntnisse, Erfahrung, Aus- und Fortbildung,
          Einsatzkontext und betroffene Personen oder Personengruppen.
        </p>
        <p>
          Seit der Änderung durch die Verordnung (EU) 2026/1744 muss kein
          bestimmtes Kompetenzniveau einzelner Personen garantiert werden.
          Format, Pflichtprüfung und Mindestzertifikat sind nicht
          vorgeschrieben. Nötig sind belastbare, kontextgerechte Maßnahmen;
          eine Aufzeichnung ohne Maßnahme genügt nicht.{" "}
          <Ref>
            (Quelle: Art. 4 in der Fassung der Verordnung (EU) 2026/1744;
            Commission Q&amp;A zu Art. 4, Fassung vom 26. November 2026)
          </Ref>
        </p>
      </Text>
    </Section>
  );
}
