import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

import EuAiActGrundlagenPage, { generateMetadata } from "./page";

/** The page's text with ordinary spaces ("Art. 50" is joined by U+00A0). */
function pageText(): string {
  return (document.body.textContent ?? "").replaceAll("\u00a0", " ");
}

describe("EuAiActGrundlagenPage", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
  });

  it("renders the German article and all its sections", async () => {
    getRequestLocaleMock.mockResolvedValue("de");
    render(await EuAiActGrundlagenPage());

    expect(
      screen.getByRole("heading", { level: 1, name: /EU AI Act/ }),
    ).toBeInTheDocument();
    for (const id of [
      "hero",
      "einstieg",
      "grundlagen",
      "risikoklassen",
      "zeitplan",
      "stand",
      "rechte",
      "praxis",
      "quellen",
    ]) {
      expect(document.getElementById(id), `section #${id}`).not.toBeNull();
    }
    const text = pageText();
    expect(text).toContain("veröffentlicht und in Kraft");
    expect(text).toContain("27. Juli 2026");
    expect(text).toContain("2. August 2026");
    expect(text).toContain("2. Dezember 2027");
    expect(text).toContain("2. Dezember 2026");
    expect(text).toContain("BGBl. 2026 I Nr. 223");
    expect(text).toContain("Stand 25. Dezember 2026");
    expect(text).toContain("Stand der Quellen: 25. Dezember 2026.");
    expect(text).toContain(
      "Von Tim Löhr, erschienen am 16. Juli 2026. Stand: 25. Dezember 2026.",
    );
    // The page says what it rests on, not that a person checked it.
    expect(text).not.toMatch(/geprüft am|nicht verifiziert/);
    // 2 August and 2 December 2026 have passed. "statt ab dem" names the old
    // high-risk date.
    expect(text).not.toMatch(/(?<!statt )ab (?:dem )?2\. (?:August|Dezember) 2026/);
    expect(text).not.toContain("Weiterlesen");
  });

  it("lists the sections in the contents and leads back to all articles", async () => {
    getRequestLocaleMock.mockResolvedValue("de");
    render(await EuAiActGrundlagenPage());

    const contents = screen.getByRole("navigation", { name: "Inhalt" });
    const links = within(contents).getAllByRole("link");
    expect(links).toHaveLength(7);
    for (const link of links) {
      const id = link.getAttribute("href")!.slice(1);
      expect(document.getElementById(id)?.tagName, `#${id}`).toBe("SECTION");
    }
    expect(screen.getByRole("link", { name: "Alle Artikel" })).toHaveAttribute(
      "href",
      "/blog",
    );
    expect(screen.getByRole("link", { name: "Tim Löhr" })).toHaveAttribute(
      "href",
      "/ueber-mich",
    );
  });

  it("ends with a citation and the free courses", async () => {
    getRequestLocaleMock.mockResolvedValue("de");
    render(await EuAiActGrundlagenPage());

    expect(document.getElementById("zitieren")).toHaveTextContent(
      "Löhr, Tim (2026): Der EU AI Act: was er bedeutet, wenn du keine Juristin bist. loehrning.ai, Stand: 25. Dezember 2026. https://loehrning.ai/blog/eu-ai-act-grundlagen",
    );
    expect(screen.getByRole("link", { name: "EU AI Act Kurs" })).toHaveAttribute(
      "href",
      "/eu-ai-act-kurs",
    );
    expect(screen.getByRole("link", { name: "KI-Führerschein" })).toHaveAttribute(
      "href",
      "/ki-fuehrerschein",
    );
  });

  it("renders the reviewed English article, links, and metadata without German UI copy", async () => {
    getRequestLocaleMock.mockResolvedValue("en");
    render(await EuAiActGrundlagenPage());

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "The EU AI Act: what it means if you are not a lawyer",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Contents" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "All articles" }),
    ).toHaveAttribute("href", "/en/blog");
    expect(pageText()).toContain("Current to 25 December 2026");
    expect(pageText()).toContain(
      "By Tim Löhr, published on 16 July 2026. Current to 25 December 2026.",
    );
    expect(pageText()).not.toMatch(/checked on|not been verified/);
    expect(pageText()).not.toMatch(/from 2 (?:August|December) 2026/i);
    expect(
      screen.getByRole("link", { name: "EU AI Act course" }),
    ).toHaveAttribute("href", "/en/eu-ai-act-kurs");
    expect(
      screen.getByRole("link", { name: "Everyday AI literacy" }),
    ).toHaveAttribute("href", "/en/ki-fuehrerschein");
    expect(document.body).not.toHaveTextContent("Deine Rechte");
    expect(document.body).not.toHaveTextContent("Weiterlesen");
    expect(document.body).not.toHaveTextContent("Continue reading");

    const metadata = await generateMetadata();
    expect(metadata.alternates).toMatchObject({
      canonical: "/en/blog/eu-ai-act-grundlagen",
      languages: {
        de: "/blog/eu-ai-act-grundlagen",
        en: "/en/blog/eu-ai-act-grundlagen",
        "x-default": "/blog/eu-ai-act-grundlagen",
      },
    });
    expect(metadata.openGraph).toMatchObject({
      locale: "en_GB",
      url: "https://loehrning.ai/en/blog/eu-ai-act-grundlagen",
    });
  });
});
