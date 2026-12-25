import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Book } from "@/features/books/lib/books";
import type { FigureSpec } from "@/lib/figures";
import type { BookChapterMeta } from "@/features/books/lib/book-reader-content";

import { MIN_CELL } from "@/features/books/explorer/model";
import { loadBookFigures } from "@/features/books/lib/book-figures";
import { books } from "@/features/books/lib/books";
import { resolveTokensDeep } from "@/lib/figures";
import { BookLanding } from "./book-landing";
import { bookPageText, type BookPageText } from "./book-landing-copy";

const BOOK = {
  id: "ki-landschaft",
  author: "Tim Löhr",
  pageCount: 34,
  readingTimeMinutes: 24,
  lastReviewed: "2026-10-19",
  relatedResourceHref: "/eu-ai-act-kurs",
} as unknown as Book;
const DISPLAY = {
  title: "Von außen gesehen",
  subtitle: "Was Firmenwebsites über KI verraten",
  edition: "Ausgabe Oktober 2026",
} as never;

const HEADLINE = {
  id: "h05",
  kind: "bars",
  title: "Messung",
  alt: "x",
  caption: "x",
  n: 24944,
  source: "x",
  asOf: "2026-10-18",
  limitation: "x",
  data: { items: [{ id: "a", label: "A", value: 3.8 }], fmt: { style: "percent", digits: 1 } },
  meta: { values: { share: { value: 3.8, n: 24944, fmt: { style: "percent", digits: 1 } } } },
} as unknown as FigureSpec;

const CHAPTERS: BookChapterMeta[] = [
  { slug: "01_zweimal_gemessen", title: "Zweimal gemessen", sourceFile: "a.md", band: { numeral: "46 %", claim: "x" } },
  { slug: "02_textmenge", title: "Wer viel schreibt, schreibt KI", sourceFile: "b.md", band: { numeral: "62x", claim: "y" } },
  { slug: "08_dein_zug", title: "Dein Zug", sourceFile: "c.md" },
];

const LANDING = { headlineRef: "h05.share", explorerChapter: "08_dein_zug" };

const TEXT: BookPageText = {
  scope: "Die Zahlen gelten nicht für ganz Deutschland.",
  headlineTail: "der Firmen mit auffindbarer Website schreiben KI auf ihre Startseite",
  source: "Der Wert liegt zwischen 3,6 % und 4,1 %.",
  findings: {
    "01_zweimal_gemessen": "Auf **46 %** der Startseiten fehlte das Wort beim zweiten Mal.",
    "02_textmenge": "Lange Startseiten nennen KI **62-mal so oft** wie kurze.",
  },
  basis: "Ich habe Startseiten ausgewertet.",
  privacy: "Namen einzelner Firmen stehen nicht im Buch.",
  limits: "Betriebe ohne Website fehlen.",
  method: "Eine Person hat das nicht gegengeprüft.",
  course: "Kapitel 8 geht kurz auf die KI-Verordnung ein.",
};

function landing(over: Partial<Parameters<typeof BookLanding>[0]> = {}) {
  return render(
    <BookLanding
      book={BOOK}
      display={DISPLAY}
      chapters={CHAPTERS}
      landing={LANDING}
      text={TEXT}
      headline={HEADLINE}
      locale="de"
      pdfHref="/login?next=%2Fapi%2Fx.pdf"
      {...over}
    />,
  );
}

describe("BookLanding", () => {
  it("has the title as the one h1, with the author and the edition, in one band", () => {
    const { container } = landing();
    const stage = container.querySelector("[data-book-stage]");
    expect(stage).toContainElement(screen.getByRole("heading", { level: 1, name: "Von außen gesehen" }));
    expect(stage).toHaveTextContent("Tim Löhr, Ausgabe Oktober 2026");
    expect(stage).toHaveTextContent("Kostenlos, etwa 24 Minuten Lesezeit");
    // Where the numbers hold stands right under the subtitle, before the first link.
    const scope = container.querySelector("[data-book-scope]")!;
    expect(scope).toHaveTextContent("Die Zahlen gelten nicht für ganz Deutschland.");
    expect(scope.compareDocumentPosition(container.querySelector("[data-book-start]")!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll("[data-band]")).toHaveLength(1);
  });

  it("shows the headline number from the figure JSON and 38 of 1.000 squares, with the exact unit line", () => {
    const { container } = landing();
    expect(container.querySelector("[data-book-numeral]")).toHaveTextContent("3,8 %");
    expect(screen.getByRole("figure", { name: /^3,8\s%\sder Firmen mit auffindbarer Website schreiben KI auf ihre Startseite$/ })).toBeVisible();
    expect(container.querySelector("svg.cr-field")).toHaveAttribute("data-cover-squares", "38");
    expect(screen.getByText(/^Jedes der 1\.000 Quadrate steht für 0,1\s% der Firmen\.$/)).toBeVisible();
    expect(container.querySelector("svg.cr-field")?.getAttribute("aria-label")).toMatch(/^1\.000 Quadrate stehen für alle Firmen der Auswertung\. 38 sind hervorgehoben/);
  });

  it("prints the caveat as a visible source line, not in a drawer", () => {
    const { container } = landing();
    expect(container.querySelector("[data-book-source]")).toHaveTextContent("Der Wert liegt zwischen 3,6 % und 4,1 %.");
    expect(container.querySelector("[data-book-source]")).toBeVisible();
    expect(container.querySelector("details")).toBeNull();
  });

  it("offers chapter 1, the PDF and the explorer link", () => {
    const { container } = landing();
    const a = container.querySelector<HTMLAnchorElement>("[data-book-start]")!;
    expect(a).toHaveAttribute("href", "/buecher/ki-landschaft/01_zweimal_gemessen");
    expect(a).toHaveTextContent("Kapitel 1 lesen");
    const b = container.querySelector<HTMLAnchorElement>("[data-book-pdf]")!;
    expect(b).toHaveTextContent("PDF laden, 34 Seiten");
    expect(b).toHaveAttribute("href", "/login?next=%2Fapi%2Fx.pdf");
    expect(container.querySelector("[data-book-explorer]")).toHaveAttribute("href", "/buecher/ki-landschaft/08_dein_zug#wo-stehe-ich");
    expect(container.querySelector("[data-book-explorer]")).toHaveTextContent("Mit deiner Firma vergleichen");
  });

  it("leaves out the PDF without a note and the explorer link when no chapter holds it", () => {
    const { container } = landing({ pdfHref: null, landing: { ...LANDING, explorerChapter: "gibt-es-nicht" } });
    expect(container.querySelector("[data-book-pdf]")).toBeNull();
    expect(container).not.toHaveTextContent(/PDF|nicht verfügbar/);
    expect(container.querySelector("[data-book-explorer]")).toBeNull();
  });

  it("lists every chapter with a sentence that explains its own number, and falls back to the claim of a new chapter", () => {
    const { container } = landing({
      chapters: [...CHAPTERS, { slug: "99_neu", title: "Neu", sourceFile: "d.md", band: { numeral: "1 %", claim: "Sein Befund." } }],
    });
    const list = screen.getByRole("navigation", { name: "Alle Kapitel des Buchs" });
    const links = within(list).getAllByRole("link");
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveTextContent("Auf 46 % der Startseiten fehlte das Wort beim zweiten Mal.");
    expect(links[0]!.querySelector("strong")).toHaveTextContent("46 %");
    expect(links[1]).toHaveTextContent("Lange Startseiten nennen KI 62-mal so oft wie kurze.");
    expect(links[1]).not.toHaveTextContent("62x");
    expect(links[2]).toHaveTextContent(/^Dein Zug$/);
    expect(links[3]).toHaveTextContent("Sein Befund.");
    // Nothing collapses.
    expect(container.querySelector("details, summary, [aria-expanded]")).toBeNull();
  });

  it("prints what the numbers rest on, what they do not show, the review date and the way back", () => {
    const { container } = landing();
    expect(screen.getByRole("heading", { level: 2, name: "Woher die Zahlen kommen" })).toBeVisible();
    expect(container.querySelector("[data-book-basis]")).toHaveTextContent("Zuletzt geprüft am 19. Oktober 2026.");
    expect(screen.getByRole("heading", { level: 2, name: "Was die Zahlen nicht zeigen" })).toBeVisible();
    expect(container.querySelector("[data-book-limits]")).toHaveTextContent("Betriebe ohne Website fehlen.");
    expect(screen.getByRole("link", { name: "Zum Kurs EU AI Act" })).toHaveAttribute("href", "/eu-ai-act-kurs");
    expect(screen.getByRole("link", { name: "Zur Buchübersicht" })).toHaveAttribute("href", "/buecher");
  });

  it("shows no field when the headline figure is missing, and does not invent a number", () => {
    const { container } = landing({ headline: undefined });
    expect(container.querySelector("figure, svg")).toBeNull();
    expect(container.querySelector("[data-book-numeral]")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  });

  it("speaks English on the English route", () => {
    const { container } = landing({ locale: "en" });
    expect(container.querySelector("[data-book-numeral]")).toHaveTextContent("3.8%");
    expect(screen.getByRole("link", { name: /Read chapter 1/ })).toHaveAttribute("href", "/en/buecher/ki-landschaft/01_zweimal_gemessen");
    expect(screen.getByRole("navigation", { name: "All chapters of the book" })).toBeVisible();
  });
});

describe("the words of each book's page", () => {
  it.each(books.flatMap((book) => (["de", "en"] as const).map((locale) => [book.id, locale] as const)))(
    "%s in %s: a result for every chapter, every number from the figure JSON, the smallest cell as in the data",
    async (id, locale) => {
      const raw = bookPageText(id, locale);
      if (!raw) throw new Error(`${id} has no page text in ${locale}`);
      const manifest = JSON.parse(readFileSync(join(process.cwd(), "content/books", id, "manifest.json"), "utf8")) as {
        chapters: { slug: string }[];
      };
      expect(Object.keys(raw.findings)).toEqual(manifest.chapters.map(({ slug }) => slug));

      const figures = await loadBookFigures(id);
      const text = resolveTokensDeep(raw, figures.lookup, locale);
      const { findings, headlineTail, ...rest } = text;
      expect(headlineTail).not.toMatch(/[.{}\u2013\u2014]/);
      for (const sentence of [...Object.values(findings), ...Object.values(rest)]) {
        expect(sentence).toMatch(/\.$/);
        expect(sentence).not.toMatch(/\{\{|\}\}|undefined|NaN|[\u2013\u2014]/);
      }
      expect(text.privacy).toContain(locale === "de" ? `mindestens ${MIN_CELL} ` : `at least ${MIN_CELL} `);
      expect(bookPageText("gibt-es-nicht", locale)).toBeUndefined();
    },
  );
});
