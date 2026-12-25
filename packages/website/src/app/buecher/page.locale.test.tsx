import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

vi.mock("@/features/books/library/buecher-content", () => ({
  BuecherContent: ({ locale, entry }: { locale: string; entry: BookEntry | null }) => (
    <div
      data-testid="book-content"
      data-locale={locale}
      data-entry={JSON.stringify(
        entry && { id: entry.book.id, title: entry.display.title, firstChapter: entry.firstChapter, finding: entry.finding },
      )}
    />
  ),
}));

import { books } from "@/features/books/lib/books";
import type { BookEntry } from "@/features/books/library/buecher-content";
import BuecherPage, { generateMetadata } from "./page";

describe("book catalog locale metadata and structured data", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
  });

  it.each([
    ["de", "/buecher", "Buch über KI auf Firmenwebsites", "de_DE"],
    ["en", "/en/buecher", "A book about AI on company websites", "en_GB"],
  ] as const)(
    "uses reviewed %s metadata and the current locale canonical",
    async (locale, canonical, title, openGraphLocale) => {
      getRequestLocaleMock.mockResolvedValue(locale);
      const metadata = await generateMetadata();

      expect(metadata.title).toBe(title);
      expect(metadata.alternates).toMatchObject({ canonical });
      // The description names the book, so a search result says what the page is about.
      expect(metadata.description).toContain(locale === "de" ? "„Von außen gesehen“" : "“Seen from the outside”");
      expect(metadata.openGraph).toMatchObject({
        title,
        description: metadata.description,
        locale: openGraphLocale,
        url: `https://loehrning.ai${canonical}`,
      });
    },
  );

  it("is laid out for one published book: a second one needs a list of books here", () => {
    expect(books.map((book) => book.id)).toEqual(["ki-landschaft"]);
  });

  it.each([
    ["de", "Von außen gesehen", ["0,19\u00a0%", "11,6\u00a0%"], "21.404", "4.177", "20.610"],
    ["en", "Seen from the outside", ["0.19%", "11.6%"], "21,404", "4,177", "20,610"],
  ] as const)(
    "hands the %s page the manifest title, chapter 1 and the finding from the figure JSON",
    async (locale, title, [lowest, highest], pages, unread, longest) => {
      getRequestLocaleMock.mockResolvedValue(locale);
      const { getByTestId } = render(await BuecherPage());
      const entry = JSON.parse(getByTestId("book-content").getAttribute("data-entry") ?? "null") as {
        id: string;
        title: string;
        firstChapter: string;
        finding: NonNullable<BookEntry["finding"]>;
      };
      const read = (path: string) =>
        JSON.parse(readFileSync(resolve(process.cwd(), "content/books/ki-landschaft", path), "utf-8")) as unknown;
      const manifest = read(`${locale === "de" ? "" : "en/"}manifest.json`) as { chapters: { slug: string }[] };
      const figure = read("figures/h01-bars.json") as { data: { items: { id: string; value: number }[] } };

      expect(entry).toMatchObject({ id: "ki-landschaft", title, firstChapter: manifest.chapters[0]?.slug });
      const { finding } = entry;
      expect(finding.bars.map(({ id, share }) => ({ id, value: share }))).toEqual(
        figure.data.items.map(({ id, value }) => ({ id, value })),
      );
      expect(finding.bars[0]?.value).toBe(lowest);
      expect(finding.bars.at(-1)).toMatchObject({ value: highest, length: longest });
      expect(finding).toMatchObject({ factor: "62", low: "35", high: "166", pages, unread, from: "2026-03", to: "2026-05" });
    },
  );

  it("describes the published English collection edition", async () => {
    getRequestLocaleMock.mockResolvedValue("en");
    const { container, getByTestId } = render(await BuecherPage());
    const script =
      container.querySelector<HTMLScriptElement>("#buecher-jsonld");
    const graph = JSON.parse(script?.textContent ?? "{}") as {
      "@graph": Array<Record<string, unknown>>;
    };
    const collection = graph["@graph"].find(
      (node) => node["@type"] === "CollectionPage",
    );
    const book = graph["@graph"].find((node) => node["@type"] === "Book");

    expect(getByTestId("book-content")).toHaveAttribute("data-locale", "en");
    expect(collection).toMatchObject({
      name: "Books on loehrning.ai",
      inLanguage: "en-GB",
      url: "https://loehrning.ai/en/buecher",
    });
    expect(book).toMatchObject({
      name: "Seen from the outside",
      inLanguage: "en-GB",
      url: "https://loehrning.ai/en/buecher/ki-landschaft",
      isAccessibleForFree: true,
    });
  });
});
