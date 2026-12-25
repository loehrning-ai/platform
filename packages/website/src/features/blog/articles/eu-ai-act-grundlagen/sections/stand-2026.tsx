import { Ref, Section, SubHeading, Text } from "@/features/blog/components/article";

export function Stand2026() {
  return (
    <Section id="stand" title="Der AI Omnibus ist veröffentlicht und in Kraft">
      <Text
        notes={[
          {
            title: "Geltendes Recht",
            text: "Verordnung (EU) 2024/1689, geändert durch Verordnung (EU) 2026/1744.",
            repeats: true,
          },
          {
            title: "Seit 27. Juli 2026 in Kraft",
            text: "AI Omnibus: veröffentlicht als Verordnung (EU) 2026/1744. Hochrisiko ab Dez 2027 bzw. Aug 2028.",
            repeats: true,
          },
        ]}
      >
        <p className="art-lead">
          Die EU hat die Hochrisiko-Regeln verschoben. Viele andere Regeln
          gelten trotzdem seit dem 2. August 2026.
        </p>
        <p>
          Am 19. November 2025 legte die Europäische Kommission den
          Digital Omnibus zur KI vor, einen Änderungsvorschlag zum AI Act
          (COM(2025) 836). Die harmonisierten technischen Normen für
          Hochrisiko-Anbieter lagen bei CEN und CENELEC weit hinter dem
          Zeitplan; Mitte 2026 war noch keine im Amtsblatt zitiert. Das
          Schlagwort hieß &bdquo;Stop the clock&ldquo;: Anwendung erst,
          wenn die Werkzeuge da sind. Seit dem 14. Oktober 2026 ist die
          erste Norm im Amtsblatt zitiert, EN 18286:2026 zum
          Qualitätsmanagement. Weitere sollen folgen.{" "}
          <Ref>
            (Quelle: OEIL 2025/0359(COD); Europäische Kommission,
            AI-Act-Standardisierung; Durchführungsbeschluss (EU) 2026/2274)
          </Ref>
        </p>
        <p>
          Der Vorschlag koppelte den Hochrisiko-Start an die Normen;
          beschlossen wurden zwei feste Termine. Das Parlament stimmte am
          16. Juni 2026 zu, der Rat am 29. Juni 2026, unterzeichnet wurde am
          8. Juli 2026. Als Verordnung (EU) 2026/1744 erschien der Rechtsakt
          am 24. Juli 2026 im Amtsblatt und trat am 27. Juli 2026 in Kraft.{" "}
          <Ref>(Quelle: ABl. L, 2026/1744)</Ref>
        </p>
        <p>
          Beschluss, Veröffentlichung und Inkrafttreten sind getrennte
          Schritte. Für den AI Omnibus sind seit dem 27. Juli 2026 alle drei
          abgeschlossen.{" "}
          <Ref>
            (Quelle: OEIL 2025/0359(COD); Verordnung (EU) 2026/1744, Art. 4)
          </Ref>
        </p>
      </Text>

      <SubHeading>Was der Omnibus geändert hat</SubHeading>
      <Text>
        <p>
          Eigenständige Hochrisiko-Systeme nach Anhang III, etwa
          Bewerbungsscreening oder Kreditscoring, müssen die
          Hochrisiko-Pflichten ab dem 2. Dezember 2027 erfüllen statt ab
          dem 2. August 2026. Für Hochrisiko-KI in regulierten Produkten
          nach Anhang I, etwa Medizingeräten, gilt der 2. August 2028.
        </p>
        <p>
          Anbieter generativer Systeme, die vor dem 2. August 2026 auf dem
          Markt waren, hatten für die maschinenlesbare Markierung nach
          Art. 50 Abs. 2 eine Übergangsfrist bis zum 2. Dezember 2026. Sie
          ist abgelaufen. Seit dem 2. Dezember 2026 sind zudem KI-Systeme
          zur Erzeugung nicht einvernehmlicher intimer Aufnahmen und von
          Darstellungen sexuellen Kindesmissbrauchs verboten. Das EU AI
          Office hat zusätzliche Durchsetzungsbefugnisse erhalten.{" "}
          <Ref>(Quelle: Verordnung (EU) 2026/1744)</Ref>
        </p>
      </Text>

      <SubHeading>Was der Omnibus nicht geändert hat</SubHeading>
      <Text>
        <p>
          Der 2. August 2026 blieb der allgemeine Anwendungsbeginn, auch für
          Transparenz (Art. 50), Beschwerde (Art. 85) und Erklärung
          (Art. 86). Die Verbote aus Art. 5 und die Pflicht zu Maßnahmen für
          KI-Kompetenz aus Art. 4 gelten weiter; ein bestimmtes
          Kompetenzniveau einzelner Personen verlangt Artikel 4 seit dem
          27. Juli 2026 nicht mehr.
        </p>
      </Text>

      <SubHeading>Das deutsche Gesetz dazu: KI-MIG</SubHeading>
      <Text
        notes={[
          {
            title: "Deutschland, KI-MIG",
            text: "BGBl. 2026 I Nr. 223, in Kraft seit 29. Juli 2026. Bundesnetzagentur als zentrale Beschwerdestelle.",
            repeats: true,
          },
        ]}
      >
        <p>
          In Deutschland beschloss der Bundestag das
          KI-Marktüberwachungs-und-Innovationsförderungs-Gesetz (KI-MIG) am
          11. Juni 2026, der Bundesrat billigte es am 10. Juli 2026. Die
          Bundesnetzagentur ist danach die Marktüberwachungsbehörde, soweit
          das Gesetz keine andere Behörde bestimmt. Sie ist auch die
          zentrale Beschwerdestelle und leitet Beschwerden weiter, für die
          eine andere Behörde zuständig ist.{" "}
          <Ref>(Quelle: §§ 2 und 8 KI-MIG)</Ref>
        </p>
        <p>
          Das Gesetz vom 22. Juli 2026 erschien am 28. Juli 2026 im
          Bundesgesetzblatt und trat am Tag danach in Kraft, am
          29. Juli 2026.{" "}
          <Ref>
            (Quelle: BGBl. 2026 I Nr. 223; Bundestag, Beschluss
            11. Juni 2026; Bundesrat, 10. Juli 2026)
          </Ref>
        </p>
      </Text>
    </Section>
  );
}
