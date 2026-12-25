import { describe, expect, it } from "vitest";
import { allBooks } from "@/features/books/lib/books";
import {
  BOOK_PAGE_COPY,
  getBookDisplay,
  getBookSourceInputs,
} from "@/features/books/lib/book-copy";
import { LANDING_COPY } from "@/features/books/reader/book-landing-copy";

describe("book locale copy", () => {
  it("provides complete English display data for every catalog record", () => {
    for (const book of allBooks) {
      const display = getBookDisplay(book, "en");
      expect(display.title).not.toBe(book.title);
      expect(display.subtitle).not.toBe("");
      expect(display.description.length).toBeGreaterThan(80);
      expect(display.highlights).toHaveLength(3);
      expect(display.resourceType).toMatch(/^HTML /);
    }
  });

  it("states the English HTML edition and German PDF boundary precisely", () => {
    const copy = BOOK_PAGE_COPY.en;
    const display = getBookDisplay(allBooks[0], "en");

    expect(copy.catalog.pdfAfterLogin(32)).toBe(
      "German PDF, 32 pages, after sign-in",
    );
    expect(copy.metadata.detailDescription(display)).toContain(
      "English HTML reading edition",
    );
    expect(LANDING_COPY.en.pdf(32)).toContain("German PDF");
  });

  it("keeps the copy of /buecher free of dashes used as punctuation", () => {
    for (const locale of ["de", "en"] as const) {
      const { finding, ...catalog } = BOOK_PAGE_COPY[locale].catalog;
      const strings = [
        catalog.heading,
        catalog.lede("x", 24),
        catalog.missing,
        finding.claim("62"),
        finding.reading,
        finding.bar(1, "921", "1 %"),
        finding.source({ pages: "1", unread: "1", range: "1 bis 2", period: "x" }),
        catalog.chaptersHeading,
        catalog.readChapter(1),
        catalog.openBook,
        catalog.pdfAfterLogin(32),
        catalog.reviewed("1 May 2026"),
        catalog.aggregates(5),
        catalog.companion("x"),
      ];
      for (const text of strings) expect(text).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it("keeps catalogue claims concrete and free of generic promotion", () => {
    const serialized = JSON.stringify(BOOK_PAGE_COPY);
    expect(serialized).not.toMatch(
      /revolutionary|game[- ]changing|unlock|transformative|cutting[- ]edge|world[- ]class|einzigartig|bahnbrechend/i,
    );
  });

  it("keeps the visible source record in the selected interface language", () => {
    const book = allBooks[0];

    expect(getBookSourceInputs(book, "de")).toContain(
      "Eigene Auswertung von Firmenwebsites (Aggregate, mindestens 5 Treffer je Zelle)",
    );
    expect(getBookSourceInputs(book, "en")).toContain(
      "Own analysis of company websites (aggregates, at least 5 hits per cell)",
    );
  });
});
