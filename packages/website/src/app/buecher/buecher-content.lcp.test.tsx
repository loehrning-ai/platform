import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allBooks } from "@/features/books/lib/books";
import type { Locale } from "@/lib/i18n/locale";
import { getBookDisplay } from "@/features/books/lib/book-copy";
import { BuecherContent, type BookEntry } from "./buecher-content";

const [landschaft] = allBooks as [(typeof allBooks)[number]];

function entry(locale: Locale, over: Partial<BookEntry> = {}): BookEntry {
  const de = locale === "de";
  return {
    book: landschaft,
    display: getBookDisplay(landschaft, locale),
    firstChapter: "01_zweimal_gemessen",
    finding: {
      bars: [
        { id: "q1", share: 0.2, value: de ? "0,20 %" : "0.20%", length: de ? "1.000" : "1,000" },
        { id: "q2", share: 10, value: de ? "10,0 %" : "10.0%", length: de ? "20.000" : "20,000" },
      ],
      factor: "50",
      low: "30",
      high: "90",
      pages: de ? "2.500" : "2,500",
      unread: "400",
      from: "2026-03",
      to: "2026-05",
    },
    ...over,
  };
}

function renderPage(locale: Locale, { accountEnabled = false, over }: { accountEnabled?: boolean; over?: Partial<BookEntry> | null } = {}) {
  return render(
    <BuecherContent accountEnabled={accountEnabled} locale={locale} entry={over === null ? null : entry(locale, over)} />,
  );
}

describe("BuecherContent", () => {
  it("names the book and its reading time under the one H1, visible at once", () => {
    const { container } = renderPage("de");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Ein Buch über KI auf Firmenwebsites" })).toBeVisible();
    const lead = container.querySelector("[data-book-lead]");
    expect(lead).toHaveTextContent("„Von außen gesehen“");
    expect(lead).toHaveTextContent(`etwa ${landschaft.readingTimeMinutes} Minuten`);
    expect(container.querySelectorAll("details, summary, dialog")).toHaveLength(0);
    expect(container.querySelectorAll('[style*="opacity: 0"]')).toHaveLength(0);
  });

  it("leads with the finding as a chart whose numbers, source, period and limits are printed", () => {
    const { container } = renderPage("de");
    const figure = screen.getByRole("figure", { name: /^Lange Startseiten erwähnen KI 50-mal so oft wie kurze$/ });
    const bars = figure.querySelectorAll<HTMLElement>("[data-finding-bar]");
    expect(bars).toHaveLength(2);
    // The heights are the shares: 0,2 of 10.
    expect(bars[0]?.style.height).toContain("0.0200");
    expect(bars[1]?.style.height).toContain("1.0000");
    expect(within(figure).getByText("Gruppe 1 von 5, im Median 1.000 Zeichen: 0,20 % mit dem Wort KI")).toBeInTheDocument();
    const source = container.querySelector("[data-book-source]");
    expect(source).toBeVisible();
    for (const fact of ["2.500 Startseiten", "März bis Mai 2026", "zwischen 30 und 90", "400 Seiten ohne lesbaren Text", "woran der Abstand liegt, zeigen die Zahlen nicht"]) {
      expect(source).toHaveTextContent(fact);
    }
  });

  it("shows no chart and invents no number when the figure is missing", () => {
    renderPage("de", { over: { finding: null } });
    expect(screen.queryByRole("figure")).toBeNull();
    expect(screen.getByRole("link", { name: "Kapitel 1 lesen: Von außen gesehen" })).toBeVisible();
  });

  it("opens chapter 1 and the page of the book in one tap, named after the visible label", () => {
    renderPage("de");
    expect(screen.getByRole("link", { name: "Kapitel 1 lesen: Von außen gesehen" })).toHaveAttribute(
      "href",
      "/buecher/ki-landschaft/01_zweimal_gemessen",
    );
    expect(screen.getByRole("link", { name: "Zum Buch: Von außen gesehen" })).toHaveAttribute("href", "/buecher/ki-landschaft");
  });

  it("sends the reader on and leaves the chapters, the results and the sources to the page of the book", () => {
    const { container } = renderPage("de");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(container.querySelectorAll("[data-band]")).toHaveLength(1);
  });

  it("offers only the page of the book when the book has no chapters yet", () => {
    renderPage("de", { over: { firstChapter: null } });
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/buecher/ki-landschaft"]);
  });

  it("shows the PDF line only with accounts, and never a not-available note", () => {
    const off = renderPage("en");
    expect(screen.queryByRole("link", { name: /PDF/ })).toBeNull();
    expect(off.container).not.toHaveTextContent(/unavailable|nicht verfügbar/i);
    off.unmount();

    renderPage("en", { accountEnabled: true });
    expect(
      screen.getByRole("link", { name: `German PDF, ${landschaft.pageCount} pages, after sign-in: Seen from the outside` }),
    ).toHaveAttribute("href", "/en/login?next=%2Fapi%2Fbuecher%2Fki-landschaft%2Fdownload.pdf");
  });

  it("keeps every English link in the English locale", () => {
    const { container } = renderPage("en");
    expect(screen.getByRole("heading", { level: 1, name: "A book about AI on company websites" })).toBeVisible();
    expect(screen.getByRole("figure", { name: "Long homepages mention AI 50 times as often as short ones" })).toHaveTextContent("March to May 2026");
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>("a[href]"));
    expect(links.length).toBeGreaterThan(0);
    expect(links.every((link) => link.getAttribute("href")?.startsWith("/en/"))).toBe(true);
  });

  it("says so when the book cannot be loaded", () => {
    renderPage("de", { over: null });
    expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
    expect(screen.getByText("Das Buch lässt sich gerade nicht laden. Versuch es später noch einmal.")).toBeVisible();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
