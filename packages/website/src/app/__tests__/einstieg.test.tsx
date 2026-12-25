import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { numberWord } from "@/features/courses/catalog/course-hub-copy";
import { TOTAL_QUESTIONS } from "@/features/ki-check/lib/questions";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import { WORKSHOPS } from "@/features/workshops/catalog/workshops";

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

import EinstiegPage, { generateMetadata } from "../einstieg/page";

async function renderPage(locale: "de" | "en" = "de") {
  getRequestLocaleMock.mockResolvedValue(locale);
  render(await EinstiegPage());
}

describe("/einstieg locale content", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
  });

  it("renders the German decision help and all 3 examples of AI", async () => {
    await renderPage("de");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Was ist KI, und wo fängst du an?",
      }),
    ).toBeVisible();
    expect(screen.getByTestId("beispiel-cards")).toBeVisible();
    for (const id of ["gesicht", "route", "empfehlungen"] as const) {
      expect(screen.getByTestId(`beispiel-${id}`)).toBeVisible();
    }
    expect(
      screen.getByText(
        new RegExp(`stellt dir ${numberWord("de", TOTAL_QUESTIONS)} Fragen`),
      ),
    ).toBeVisible();
  });

  it("offers every way in with a real link, before the explanation of AI", async () => {
    await renderPage("de");

    const actions = document.querySelector<HTMLElement>(
      "[data-orientation-actions]",
    );
    expect(actions).not.toBeNull();
    const starts = within(actions!).getAllByRole("listitem");
    expect(starts).toHaveLength(5);
    for (const start of starts) {
      expect(within(start).getByRole("heading", { level: 2 })).toBeVisible();
    }
    expect(
      within(actions!)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      "/tests",
      "/ki-check",
      "/ki-fuehrerschein",
      "/kurse",
      "/workshops",
      "/open-source",
      "/buecher",
      "/blog",
    ]);

    const definition = screen
      .getByRole("heading", { name: "Was ist Künstliche Intelligenz?" })
      .closest("section");
    expect(definition).not.toBeNull();
    expect(
      actions!.compareDocumentPosition(definition!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(definition).toHaveTextContent(
      "Ein plausibles Ergebnis kann falsch sein",
    );
  });

  it.each([
    ["de", "kurze Erklärung"],
    ["en", "short explanation"],
  ] as const)(
    "leads from the first lines straight to the explanation of AI (%s)",
    async (locale, name) => {
      await renderPage(locale);
      const href = screen.getByRole("link", { name }).getAttribute("href");
      const target = document.getElementById(href!.split("#")[1]);
      expect(target).toContainElement(screen.getByTestId("beispiel-cards"));
    },
  );

  it("counts tasks, courses and workshops from their catalogs", async () => {
    await renderPage("de");

    const page = document.body;
    const word = (count: number) => numberWord("de", count);
    expect(page).toHaveTextContent(`${word(LAB_TASKS.length)} Aufgaben`);
    expect(page).toHaveTextContent(`Alle ${word(COURSE_CATALOG.length)} Kurse`);
    expect(page).toHaveTextContent(`${word(WORKSHOPS.length)} Workshops`);
  });

  it("renders reviewed English copy without German learner UI", async () => {
    await renderPage("en");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "What is AI, and where do you start?",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Face recognition" }),
    ).toBeVisible();
    expect(document.body).not.toHaveTextContent(
      /Aufgaben|Gesichtserkennung|Künstliche Intelligenz/,
    );
  });

  it("preserves the active locale across every internal link", async () => {
    await renderPage("en");

    const internalHrefs = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"))
      .filter((href): href is string => Boolean(href?.startsWith("/")));

    expect(internalHrefs).toEqual(
      expect.arrayContaining([
        "/en/ueber-mich",
        "/en/ki-check",
        "/en/ki-fuehrerschein",
        "/en/tests",
        "/en/workshops",
        "/en/open-source",
        "/en/buecher",
        "/en/blog",
      ]),
    );
    expect(internalHrefs.every((href) => href.startsWith("/en/"))).toBe(true);
  });

  it.each([
    ["de", "/einstieg", "Was ist KI? Ein Einstieg ohne Vorwissen", "de_DE"],
    [
      "en",
      "/en/einstieg",
      "What is AI? An introduction without prerequisites",
      "en_GB",
    ],
  ] as const)(
    "uses localized %s metadata and its own canonical",
    async (locale, canonical, title, openGraphLocale) => {
      getRequestLocaleMock.mockResolvedValue(locale);
      const metadata = await generateMetadata();

      expect(metadata.title).toBe(title);
      expect(metadata.alternates).toMatchObject({ canonical });
      expect(metadata.openGraph).toMatchObject({
        title,
        locale: openGraphLocale,
        url: `https://loehrning.ai${canonical}`,
      });
    },
  );

  it("contains no form, login prompt, price, or commercial filler", async () => {
    await renderPage("de");
    const page = document.body.textContent ?? "";

    expect(document.querySelector("form")).toBeNull();
    for (const phrase of [
      "Mehrwert",
      "disruptiv",
      "Transformation",
      "Wettbewerbsvorteil",
      "Jetzt loslegen",
      "€",
    ]) {
      expect(page).not.toContain(phrase);
    }
  });
});
