import { cleanup, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { books } from "@/features/books/lib/books";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { numberWord } from "@/features/courses/catalog/course-hub-copy";
import { isGatedCoursePath } from "@/lib/auth/routes";

const runtime = vi.hoisted(() => ({
  account: false,
  magicLink: false,
  google: false,
  github: false,
  agentAccess: false,
  turnstileSiteKey: null,
  feedback: false,
  supabase: false,
  supabaseRegion: null,
  sentry: false,
  sentryRetentionDays: null,
  anthropic: false,
  anthropicRetentionDays: null,
  vercelHosting: false,
  vercelTelemetry: false,
}));
const { getRequestLocaleMock, getRoundsMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
  getRoundsMock: vi.fn(),
}));

vi.mock("@/lib/runtime-features", () => ({
  getRuntimeFeatures: () => runtime,
}));
vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));
vi.mock("@/features/lab/lib/rounds", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/lab/lib/rounds")>()),
  getRounds: getRoundsMock,
}));

import HilfePage, { generateMetadata } from "./page";

async function renderPage(locale: "de" | "en" = "de") {
  getRequestLocaleMock.mockResolvedValue(locale);
  render(await HilfePage());
}

/** The element an index link jumps to: the question with its answer. */
function answer(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No answer with the id ${id}`);
  return element;
}

describe("HilfePage locale and provider boundaries", () => {
  beforeEach(() => {
    Object.assign(runtime, {
      account: false,
      magicLink: false,
      google: false,
      github: false,
      agentAccess: false,
      feedback: false,
    });
    getRequestLocaleMock.mockReset();
    getRoundsMock.mockReset().mockReturnValue([]);
  });

  it("matches the current book catalog and provider-free PDF policy", async () => {
    await renderPage("de");

    expect(answer("buecher")).toHaveTextContent(
      books.length === 1
        ? /Das Buch ist kostenlos im Browser lesbar/
        : new RegExp(
            `Alle ${books.length} Bücher sind kostenlos im Browser lesbar`,
          ),
    );
    expect(answer("buecher")).toHaveTextContent(
      /PDF-Download ist zurzeit nicht verfügbar/,
    );
    expect(answer("grenzen")).toHaveTextContent(
      /Kurse, Artikel und (das Buch|die Bücher) ersetzen keine Rechtsberatung/,
    );
  });

  it("states the fail-closed course and sign-in boundary", async () => {
    await renderPage("de");

    expect(answer("konto")).toHaveTextContent(
      /Grundlagenkurse vorübergehend nicht erreichbar/,
    );
    expect(answer("konto")).toContainElement(answer("anmeldung"));
    expect(answer("anmeldung")).toHaveTextContent(
      /Zurzeit ist keine Anmeldung freigeschaltet/,
    );
  });

  it("counts the courses that need an account from the catalog", async () => {
    await renderPage("de");

    const gated = COURSE_CATALOG.filter((course) =>
      isGatedCoursePath(course.startHref),
    ).length;
    expect(answer("konto")).toHaveTextContent(
      `Nur für die ${numberWord("de", gated)} Grundlagenkurse`,
    );
    expect(answer("konto")).toHaveTextContent(
      `die ${numberWord("de", COURSE_CATALOG.length - gated)} Kurse zum visuellen Lernen`,
    );
  });

  it("names the time limit of the final quizzes", async () => {
    await renderPage("de");

    expect(answer("quiz")).toHaveTextContent(
      /Ein Abschlussquiz läuft auf Zeit, je nach Kurs \d+ bis \d+ Minuten/,
    );
  });

  it("says that nothing has been tested until a round is published", async () => {
    await renderPage("de");
    expect(answer("ergebnisse")).toHaveTextContent(
      /getestet habe ich bisher nichts/,
    );

    cleanup();
    getRoundsMock.mockReturnValue([{}]);
    await renderPage("de");
    expect(answer("ergebnisse")).not.toHaveTextContent(/bisher nichts/);
    expect(answer("ergebnisse")).toHaveTextContent(
      /Was die Apps bei mir geantwortet haben, steht im Wortlaut/,
    );
  });

  it("links every topic to a question whose answer is on the page", async () => {
    await renderPage("de");

    const topicIndex = document.querySelector<HTMLElement>(
      "[data-help-topic-index]",
    );
    expect(topicIndex).not.toBeNull();
    const links = topicIndex!.querySelectorAll<HTMLAnchorElement>(
      'a[href^="/hilfe#"]',
    );
    expect(links).toHaveLength(12);
    for (const link of links) {
      const target = answer(link.getAttribute("href")!.split("#")[1]);
      const question = within(target).getAllByRole("heading")[0];
      expect(link).toHaveAccessibleName(
        new RegExp(`: ${question.textContent!.replace("?", "\\?")}$`),
      );
      // The answer stands beside the question, never behind a closed details.
      expect(question.nextElementSibling).toBeVisible();
      expect(question.nextElementSibling).not.toBeEmptyDOMElement();
    }
  });

  it("lands the retired limits link on one answer with its review date and source", async () => {
    await renderPage("de");

    expect(
      within(answer("grenzen")).getByRole("heading", {
        name: "Kann ich mich auf die Inhalte verlassen?",
      }),
    ).toBeVisible();
    const reviewed = answer("grenzen").querySelector("time");
    expect(reviewed).toHaveAttribute("datetime", "2026-08-08");
    expect(reviewed).toHaveTextContent("8. August 2026");
    expect(
      within(answer("grenzen")).getByRole("link", { name: "EUR-Lex" }),
    ).toHaveAttribute(
      "href",
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744",
    );
  });

  it.each([
    [
      "de",
      {
        abschlussdokumente:
          /ohne Prüfung durch den Server und ohne Zertifizierungsstelle.*Artikel 4 der KI-Verordnung reicht es allein nicht aus/,
        praxisbeispiel: /Daten sind künstlich, die Abläufe simuliert/,
        grenzen: /ich überwache die Quellen nicht laufend/,
        "fortschritt-weg": /nur in dem Browser, in dem du gelernt hast/,
      },
    ],
    [
      "en",
      {
        abschlussdokumente:
          /no check by the server and no certification body.*not enough as evidence for Article 4 of the AI Act/,
        praxisbeispiel: /data is synthetic, the processes are simulated/,
        grenzen: /I do not monitor the sources all the time/,
        "fortschritt-weg": /only in the browser you learned in/,
      },
    ],
  ] as const)(
    "states each known limit in the answer it belongs to (%s)",
    async (locale, limits) => {
      await renderPage(locale);
      for (const [id, limit] of Object.entries(limits)) {
        expect(answer(id)).toHaveTextContent(limit);
      }
    },
  );

  it("keeps every anchor from outside, with and without accounts", async () => {
    const anchors = [
      "anfang",
      "aufgaben",
      "ergebnisse",
      "quiz",
      "abschlussdokumente",
      "praxisbeispiel",
      "buecher",
      "grenzen",
      "konto",
      "anmeldung",
      "fortschritt-weg",
      "mehrere-geraete",
      "konto-loeschen",
      "rueckmeldung",
    ];
    for (const account of [false, true]) {
      runtime.account = account;
      runtime.magicLink = account;
      await renderPage("de");
      for (const id of anchors) {
        expect(document.querySelectorAll(`[id="${id}"]`), id).toHaveLength(1);
      }
      cleanup();
    }
  });

  it("describes only the sign-in methods that are ready", async () => {
    runtime.account = true;
    runtime.google = true;
    await renderPage("de");

    expect(answer("anmeldung")).toHaveTextContent(
      /Auf der Anmeldeseite mit Google\./,
    );
    expect(answer("anmeldung")).not.toHaveTextContent(/GitHub|Einmal-Link/);
    expect(answer("konto")).toHaveTextContent(
      /Mit Konto wird dein Fortschritt gespeichert/,
    );

    cleanup();
    runtime.github = true;
    runtime.magicLink = true;
    await renderPage("de");
    expect(answer("anmeldung")).toHaveTextContent(
      /mit Google, GitHub oder einem Einmal-Link per E-Mail\./,
    );
  });

  it("offers the guide for the visitor's own AI only while the access is on", async () => {
    await renderPage("de");
    expect(document.getElementById("eigene-ki")).toBeNull();

    cleanup();
    runtime.agentAccess = true;
    await renderPage("de");
    expect(
      within(answer("eigene-ki")).getByRole("link", {
        name: "So schließt du deine KI an",
      }),
    ).toHaveAttribute("href", "/hilfe/eigene-ki");
  });

  it("renders English UI and locale-preserving internal links", async () => {
    await renderPage("en");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Help and frequently asked questions",
      }),
    ).toBeVisible();
    expect(screen.getByText("Where should I start?")).toBeVisible();
    const internalHrefs = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"))
      .filter((href): href is string => Boolean(href?.startsWith("/")));
    expect(internalHrefs.length).toBeGreaterThan(5);
    expect(internalHrefs.every((href) => href.startsWith("/en/"))).toBe(true);
  });

  it("renders one feedback route instead of repeating it below the FAQ", async () => {
    runtime.feedback = true;
    await renderPage("en");

    expect(screen.getAllByRole("link", { name: "feedback form" })).toHaveLength(
      1,
    );
    expect(screen.getByRole("link", { name: "feedback form" })).toHaveAttribute(
      "href",
      "/en/feedback",
    );
  });

  it.each([
    ["de", "/hilfe", "Hilfe und häufige Fragen", "de_DE"],
    ["en", "/en/hilfe", "Help and frequently asked questions", "en_GB"],
  ] as const)(
    "uses localized %s metadata",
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
});
