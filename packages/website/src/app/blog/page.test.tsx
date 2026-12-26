import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BLOG_POSTS } from "@/features/blog/lib/blog-metadata";
import { loadQuestionSheet } from "@/lib/vorlagen/registry";
import { postFace } from "@/features/blog/components/posts";

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

import BlogIndexPage, { generateMetadata } from "./page";

async function renderPage(locale: "de" | "en") {
  getRequestLocaleMock.mockResolvedValue(locale);
  render(await BlogIndexPage());
}

const NEWEST_FIRST = [...BLOG_POSTS].sort(
  (a, b) =>
    b.datePublished.localeCompare(a.datePublished) ||
    b.postNumber - a.postNumber,
);

const DATES = {
  de: { "2026-07-16": "16. Juli 2026", "2026-09-27": "27. September 2026" },
  en: { "2026-07-16": "16 July 2026", "2026-09-27": "27 September 2026" },
} as Record<"de" | "en", Record<string, string>>;

describe("BlogIndexPage", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
  });

  it.each(["de", "en"] as const)(
    "lists every %s article with title, question, date and reading time",
    async (locale) => {
      await renderPage(locale);

      expect(
        screen.getByRole("heading", { level: 1, name: "Blog" }),
      ).toBeInTheDocument();
      for (const post of BLOG_POSTS) {
        const title = locale === "de" ? post.titleDe : post.titleEn;
        expect(
          screen.getByRole("heading", { level: 2, name: title }),
        ).toBeInTheDocument();
        const link = screen.getByRole("link", {
          name: `${locale === "de" ? "Artikel lesen" : "Read the article"}: ${title}`,
        });
        expect(link).toHaveAttribute(
          "href",
          `${locale === "de" ? "" : "/en"}/blog/${post.slug}`,
        );
        expect(link).toHaveTextContent(
          locale === "de" ? "Artikel lesen" : "Read the article",
        );
        const item = within(link.closest("li")!);
        expect(
          item.getByText(postFace(post).question[locale]),
        ).toBeInTheDocument();
        const time = link.closest("li")!.querySelector("time")!;
        expect(time).toHaveAttribute("dateTime", post.datePublished);
        expect(time).toHaveTextContent(DATES[locale][post.datePublished]!);
        expect(time.parentElement).toHaveTextContent(
          locale === "de"
            ? `${post.readingTimeMin} Minuten Lesezeit`
            : `${post.readingTimeMin} minute read`,
        );
      }
    },
  );

  it("shows the newest article first", async () => {
    await renderPage("de");
    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(NEWEST_FIRST.map((post) => `/blog/${post.slug}`));
  });

  it("shows each article's own figure, hidden from screen readers", async () => {
    await renderPage("de");
    const sheet = await loadQuestionSheet("ki-in-der-ausbildung-fragen", "de");
    const [questions, dates] = [
      ...document.querySelectorAll('[aria-hidden="true"]'),
    ];
    expect(questions).toHaveTextContent(sheet.groups[0]!.questions[0]!.text);
    expect(dates).toHaveTextContent("Dezember 2027 und August 2028");
    expect(dates).toHaveTextContent("Allgemeiner Anwendungsbeginn");
  });

  it("states the number of questions the sheet really has", async () => {
    for (const locale of ["de", "en"] as const) {
      const sheet = await loadQuestionSheet(
        "ki-in-der-ausbildung-fragen",
        locale,
      );
      const post = BLOG_POSTS.find(
        (entry) => entry.slug === "ki-in-der-ausbildung",
      )!;
      expect(postFace(post).question[locale]).toMatch(
        new RegExp(`\\b${sheet.questionCount} (Fragen|questions)\\b`),
      );
    }
  });

  it("keeps German text off the English page", async () => {
    await renderPage("en");
    expect(document.body).not.toHaveTextContent(
      /Lesezeit|Artikel|Fragen|Quellen/,
    );
  });

  it.each([
    ["de", "/blog", "de_DE"],
    ["en", "/en/blog", "en_GB"],
  ] as const)(
    "uses localized %s metadata",
    async (locale, canonical, ogLocale) => {
      getRequestLocaleMock.mockResolvedValue(locale);
      const metadata = await generateMetadata();

      expect(metadata.alternates).toMatchObject({ canonical });
      expect(metadata.openGraph).toMatchObject({
        locale: ogLocale,
        url: `https://loehrning.ai${canonical}`,
      });
    },
  );
});
