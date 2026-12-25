import {
  Ref,
  Row,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";

export function Risikoklassen() {
  return (
    <Section id="risikoklassen" title="Vier Risikoklassen und ein Sonderfall">
      <Text
        notes={[
          {
            title: "Einordnung im Alltag",
            text: "Ein FAQ-Chatbot ist Stufe\u00a03. Dieselbe Sprach-KI, die Bewerbungen bewertet, ist Stufe\u00a02.",
          },
        ]}
      >
        <p className="art-lead">
          Es zählt der Einsatzzweck: Dieselbe Modellfamilie kann in einem
          Produkt harmlos sein und in einem anderen unter die strengsten
          Pflichten fallen.
        </p>
      </Text>

      <Rows ordered>
        <Row
          heading="Stufe 1: Unannehmbares Risiko"
          margin={
            <>
              <b>Art. 5</b>, verboten seit 2. Februar 2025, zwei weitere Verbote
              seit 2. Dezember 2026
            </>
          }
        >
          <p>
            Komplett verboten: Social Scoring, Emotionserkennung am
            Arbeitsplatz und in Schulen (außer aus medizinischen oder
            Sicherheitsgründen), ungezieltes Auslesen von Gesichtsbildern aus
            dem Internet für Erkennungsdatenbanken, manipulative Techniken, die
            Entscheidungen spürbar verzerren. Seit dem 2. Dezember 2026 sind
            auch KI-Systeme verboten, die intime Inhalte über erkennbare
            Personen ohne deren Zustimmung oder Darstellungen sexuellen
            Kindesmissbrauchs erzeugen.{" "}
            <Ref>(Quelle: EU AI Act Art. 5 Abs. 1 lit. a bis h)</Ref>
          </p>
        </Row>
        <Row
          heading="Stufe 2: Hochrisiko"
          margin={
            <>
              <b>Art. 6 und Anhang III</b>, Termine verschoben, siehe{" "}
              <a href="#stand">AI Omnibus</a>
            </>
          }
        >
          <p>
            Systeme mit erheblichem Einfluss auf dein Leben:
            Bewerbungsscreening, Kreditscoring, Prüfungsbewertung, kritische
            Infrastruktur. Pflichten: Risikomanagement, Datenqualität,
            Protokollierung, menschliche Aufsicht, Registrierung in einer
            EU-Datenbank.
          </p>
        </Row>
        <Row
          heading="Stufe 3: Begrenztes Risiko"
          margin={
            <>
              <b>Art. 50</b>, Transparenzpflichten seit 2. August 2026
            </>
          }
        >
          <p>
            Erlaubt, aber kennzeichnungspflichtig: Chatbots müssen als KI
            erkennbar sein, generierte Inhalte maschinenlesbar markiert,
            Deepfakes offengelegt werden.
          </p>
        </Row>
        <Row
          heading="Stufe 4: Minimales Risiko"
          margin={<>Keine neuen Pflichten</>}
        >
          <p>
            Die große Mehrheit der Anwendungen: Spamfilter, Navigations-Apps,
            Rechtschreibkorrektur, Empfehlungslisten. Hier gelten nur
            freiwillige Verhaltenskodizes und das übrige Recht, etwa
            Datenschutz.
          </p>
        </Row>
      </Rows>

      <SubHeading>Der Sonderfall: große KI-Modelle (GPAI)</SubHeading>
      <Text
        notes={[
          {
            title: "GPAI, Art. 51 bis 56",
            text: "Anbieterpflichten seit 2. August 2025. Kommission kann sie seit 2. August 2026 durchsetzen.",
            repeats: true,
          },
        ]}
      >
        <p>
          Der Sonderfall sind <strong>KI-Modelle mit allgemeinem
          Verwendungszweck</strong> (GPAI), also die Modelle hinter
          Werkzeugen wie ChatGPT, Claude oder Gemini. Für sie gilt
          unabhängig vom Einsatzzweck ein eigenes Kapitel: Ihre Anbieter
          müssen seit dem 2. August 2025 technische
          Dokumentation bereitstellen, das EU-Urheberrecht achten und eine
          Zusammenfassung der Trainingsdaten veröffentlichen. Für Modelle,
          die schon vor diesem Tag auf dem Markt waren, läuft die Frist bis
          zum 2. August 2027.{" "}
          <Ref>
            (Quelle: EU AI Act Art. 51 bis 56, Art. 111 Abs. 3, Art. 113)
          </Ref>
        </p>
        <p>
          Am 10. Juli 2025 veröffentlichte die Kommission einen freiwilligen
          GPAI-Verhaltenskodex, den unter anderem OpenAI, Anthropic, Google
          und Microsoft unterzeichnet haben. Die Kommission stuft ihn als
          geeignetes freiwilliges Mittel ein, mit dem Anbieter die
          Einhaltung der Regeln nachweisen können. Durchsetzen kann sie die
          GPAI-Pflichten seit dem 2. August 2026.{" "}
          <Ref>
            (Quelle: Europäische Kommission, General-Purpose AI Code of
            Practice, 10. Juli 2025)
          </Ref>
        </p>
      </Text>
    </Section>
  );
}
