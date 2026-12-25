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

  it("states the course catalogue scope accurately in metadata", () => {
    const description = COURSE_HUB_COPY.de.metadataDescription;

    expect(description).toContain("Acht Kurse auf Deutsch und Englisch");
    expect(description).toContain("Quellstand");
    expect(description).toContain("Workshops und Lernbücher");
    expect(description).not.toMatch(/\bZertifikat\b/i);
  });
});
