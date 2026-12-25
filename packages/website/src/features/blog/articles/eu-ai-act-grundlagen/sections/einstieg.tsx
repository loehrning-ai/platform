import { Text } from "@/features/blog/components/article";

export function Einstieg() {
  return (
    <section id="einstieg" aria-label="Einstieg" className="art-section">
      <Text
        notes={[
          {
            title: "Stand 25. Dezember 2026",
            text: "EU AI Act, Verordnung (EU) 2024/1689, geändert durch 2026/1744",
          },
          {
            title: "Kein Zertifikat",
            text: (
              <>
                Für KI-Kompetenz nach Artikel 4 ist kein Zertifikat nötig. Das
                stellt die Europäische Kommission in ihrem Q&amp;A ausdrücklich
                fest.
              </>
            ),
          },
        ]}
      >
        <p>
          Ein Chatbot beantwortet deine Frage an die Versicherung. Eine
          Software sortiert deine Bewerbung, bevor ein Mensch sie sieht. Ein
          Video zeigt eine Politikerin, die den gezeigten Satz nie gesagt hat.
          Für alle drei Fälle hat der EU AI Act Regeln. Die für Chatbots und
          Deepfakes gelten seit dem 2. August 2026, die für
          Bewerbungssoftware ab dem 2. Dezember 2027.
        </p>
        <p>
          Im Juni 2026 hat die EU zudem beschlossen, die Regeln für
          Hochrisiko-Systeme zu verschieben. Seitdem kursieren zwei
          Erzählungen: &bdquo;alles gilt seit August&ldquo; und &bdquo;alles ist
          verschoben&ldquo;. Beide sind falsch.
        </p>
        <p>
          Der EU AI Act gilt gestaffelt: Die wichtigsten Bürgerrechte sind
          seit dem 2. August 2026 anwendbar, die schwersten
          Unternehmenspflichten sind verbindlich auf Ende 2027 und 2028
          verschoben. Seit dem 29. Juli 2026 ist die Bundesnetzagentur nach
          dem KI-MIG die zentrale Beschwerdestelle.
        </p>
      </Text>
    </section>
  );
}
