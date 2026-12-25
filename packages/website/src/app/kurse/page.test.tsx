import type { ReactNode } from "react";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const localeState = vi.hoisted(() => ({ value: "de" as "de" | "en" }));
const runtime = vi.hoisted(() => ({ account: false }));

vi.mock("@/lib/runtime-features", () => ({
  getRuntimeFeatures: () => ({ account: runtime.account }),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: vi.fn(() => Promise.resolve(localeState.value)),
}));

vi.mock("@/features/courses/components/hub/learning-atlas", () => ({
  LearningAtlas: ({ locale, access, openStart, intro, help }: {
    readonly locale: "de" | "en";
    readonly access: Readonly<Record<string, string>>;
    readonly openStart?: Readonly<Record<string, string>>;
    readonly intro: ReactNode;
    readonly help: ReactNode;
  }) => (
    <div
      data-testid="learning-atlas"
      data-locale={locale}
      data-foundation-access={access["ki-fuehrerschein"]}
      data-public-access={access["data-infrastructure"]}
    >
      {intro}
      {help}
      <a href={openStart?.href} data-testid="open-start">
        {openStart?.title}
      </a>
      <p>{openStart?.facts}</p>
    </div>
  ),
}));

import KursePage from "./page";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import { numberWord } from "@/features/courses/catalog/course-hub-copy";

describe("course hub introduction", () => {
  beforeEach(() => {
    localeState.value = "de";
    runtime.account = false;
  });

  it("hands the title and the KI-Check to the course finder and ends with cost and workshops", async () => {
    render(await KursePage());

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Kostenlose KI-Kurse für den Arbeitsalltag",
      }),
    ).toBeVisible();
    expect(
      screen.queryByText(/Vier Grundlagenkurse bilden das Fundament/),
    ).not.toBeInTheDocument();
    const atlas = within(screen.getByTestId("learning-atlas"));
    expect(atlas.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      atlas.getByRole("link", { name: "Zum KI-Check mit zehn Fragen" }),
    ).toHaveAttribute("href", "/ki-check");

    // Workshops appear once, with the registry's count, and the cost note
    // states its facts in plain text.
    expect(
      screen.getByRole("heading", { level: 2, name: "Lieber an einem Fall arbeiten?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Workshops ansehen" }),
    ).toHaveAttribute("href", "/workshops");
    expect(
      screen.getByText(
        new RegExp(`In jedem der ${numberWord("de", getWorkshops("de").length)} Workshops`),
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Kosten und Konto" }),
    ).toBeInTheDocument();
    // The cost note stands before the workshops.
    expect(screen.queryByRole("link", { name: "Über mich" })).toBeNull();
    const accessHeading = screen.getByRole("heading", { level: 2, name: "Kosten und Konto" });
    const workshops = document.querySelector("[data-kurse-workshops]") as HTMLElement;
    expect(
      accessHeading.compareDocumentPosition(workshops) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(document.querySelector("details")).toBeNull();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

    expect(
      screen.queryByText("Was ist der Unterschied?"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Lernangebote" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the compact entry path localized in English", async () => {
    localeState.value = "en";
    render(await KursePage());

    expect(
      screen.queryByText(/Four foundation courses establish the base/),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Take the AI check, ten questions" }),
    ).toHaveAttribute("href", "/en/ki-check");
    expect(screen.getByTestId("learning-atlas")).toHaveAttribute(
      "data-locale",
      "en",
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Free AI courses for everyday work" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "See the workshops" }),
    ).toHaveAttribute("href", "/en/workshops");
  });

  it("offers the account only where one can be created, and says so where not", async () => {
    const { unmount } = render(await KursePage());
    expect(screen.queryByRole("link", { name: "Lernkonto anlegen" })).toBeNull();
    expect(screen.getByText(/Die Anmeldung ist hier nicht verfügbar\./)).toBeInTheDocument();
    unmount();

    runtime.account = true;
    render(await KursePage());
    expect(
      screen.getByRole("link", { name: "Lernkonto anlegen" }),
    ).toHaveAttribute("href", "/konto");
    expect(screen.queryByText(/Die Anmeldung ist hier nicht verfügbar/)).toBeNull();
  });

  it.each(["de", "en"] as const)("hands over an open workshop from the registry in %s", async (locale) => {
    localeState.value = locale;
    render(await KursePage());
    const workshop = getWorkshops(locale).find(
      ({ slug }) => slug === "datenbereitschaft-fuer-ki",
    );
    const offer = screen.getByTestId("open-start");
    expect(offer).toHaveAttribute(
      "href",
      `${locale === "en" ? "/en" : ""}/workshops/datenbereitschaft-fuer-ki`,
    );
    expect(offer).toHaveTextContent(workshop?.title as string);
    expect(
      screen.getByText(new RegExp(`${workshop?.minutesSelfStudy}\\s(Minuten|minutes)`)),
    ).toBeInTheDocument();
  });

  it.each([false, true])("passes public access facts from server readiness %s", async (ready) => {
    runtime.account = ready;
    render(await KursePage());
    expect(screen.getByTestId("learning-atlas")).toHaveAttribute(
      "data-foundation-access",
      ready ? "account-required" : "unavailable",
    );
    expect(screen.getByTestId("learning-atlas")).toHaveAttribute("data-public-access", "open");
  });
});
