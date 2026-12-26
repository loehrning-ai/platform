import { describe, expect, it } from "vitest";
import { HOME_COPY } from "@/features/home/lib/home-copy";
import { COURSE_HUB_COPY } from "@/features/courses/catalog/course-hub-copy";

describe("German discovery record copy", () => {
  it("describes the homepage by what a visitor can do there", () => {
    const description = HOME_COPY.de.metadata.description;

    expect(description).toContain("Acht Aufgaben");
    expect(description).toContain("richtiger Antwort");
    // No round is published yet, so the search snippet must not promise one.
    expect(description).not.toMatch(/Testsieger|Vergleichstest|Rangliste/i);
  });

  it("states the scope of the course page accurately in metadata", () => {
    const description = COURSE_HUB_COPY.de.metadataDescription;

    expect(description).toContain("Ein Kurs für die ganze Firma");
    expect(description).toContain("eine Präsentation für die Leitung");
    expect(description).toContain("acht Kurse zum Alleinlernen");
    expect(description).toContain("auf Deutsch und Englisch");
    expect(description).not.toMatch(/\bZertifikat\b/i);
  });
});
