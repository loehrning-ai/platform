import { afterEach, describe, expect, it, vi } from "vitest";
import { getCourseAccess } from "@/features/courses/catalog/access";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { COURSE_CATALOG, IMPORTED_COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { COURSE_PROMISES } from "@/features/courses/catalog/course-hub-copy";
import type { UnifiedProgress } from "@/features/courses/progress/lib/types";
import { renderToString } from "react-dom/server";

const storeMock = vi.hoisted(() => ({
  progressState: {
    current: {
      schemaVersion: 3,
      courses: {},
      xp: 0,
      checkpoints: {},
      badges: {},
      streak: { days: 0, last: null },
      lastActivity: "2026-08-25T12:00:00.000Z",
    } as UnifiedProgress,
  },
  getCompletedLessonsCount: vi.fn<(slug: string) => number>(() => 0),
  isCertificateEligible: vi.fn<(slug: string) => boolean>(() => false),
  subscribe: vi.fn((listener: (progress: UnifiedProgress) => void) => {
    listener(storeMock.progressState.current);
    return () => {};
  }),
}));

vi.mock("@/features/courses/progress/lib/store", () => storeMock);

import { LearningAtlas } from "./learning-atlas";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  storeMock.getCompletedLessonsCount.mockReturnValue(0);
  storeMock.isCertificateEligible.mockReturnValue(false);
  storeMock.progressState.current = {
    schemaVersion: 3,
    courses: {},
    xp: 0,
    checkpoints: {},
    badges: {},
    streak: { days: 0, last: null },
    lastActivity: "2026-08-25T12:00:00.000Z",
  };
  window.history.replaceState({}, "", "/kurse");
});

describe("LearningAtlas", () => {
  it.each(["de", "en"] as const)("offers an open cold-start task in provider-free %s", (locale) => {
    render(<LearningAtlas locale={locale} access={getCourseAccess(false)} />);
    const next = screen.getByTestId("next-proof");
    expect(within(next).getAllByRole("link")).toHaveLength(1);
    expect(within(next).getByRole("link")).toHaveAttribute("href", `${locale === "en" ? "/en" : ""}/kurse/open-source/data-infrastructure/kurs/mental-model`);
    expect(next).toHaveTextContent(locale === "de" ? "Offener Einstieg ohne Lernkonto" : "Open starting point without an account");
    expect(next.textContent).not.toContain("0/4");
    // The sheet says why it offers a course off the path, and the Route
    // still marks the path's own first course as current.
    expect(next).toHaveTextContent(
      locale === "de"
        ? "KI-Führerschein ist hier nicht verfügbar."
        : "Everyday AI Literacy isn't available here.",
    );
    const stations = screen
      .getByTestId("selected-path-sequence")
      .querySelectorAll("[data-learning-path-stepper] > li");
    expect(stations[0]).toHaveAttribute("data-state", "current");
    expect(stations[0]?.querySelector("a")).toHaveAttribute("aria-current", "step");
  });

  it.each(["de", "en"] as const)("preserves an explicit unavailable goal and target in %s", (locale) => {
    const prefix = locale === "en" ? "/en" : "";
    const url = `${prefix}/kurse?goal=build&thread=retained#selected-learning-path`;
    window.history.replaceState({}, "", url);
    const { container } = render(<LearningAtlas locale={locale} access={getCourseAccess(false)} />);
    const next = screen.getByTestId("next-proof");
    const links = within(next).getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", `${prefix}/ai-native`);
    expect(links[0]).toHaveTextContent(locale === "de" ? "Hier nicht verfügbar" : "Unavailable here");
    expect(links[1]).toHaveAttribute("data-open-course-alternative");
    expect(links[1]).toHaveAttribute("href", `${prefix}/kurse/open-source/ai-native-operator/mindset/1`);
    expect(links[1]).toHaveTextContent(locale === "de" ? "Offene Alternative ohne Lernkonto" : "Open alternative without an account");
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(url);
    expect(container.querySelector('[data-learning-goal="build"]')).toHaveAttribute("aria-pressed", "true");
    const row = container.querySelector('[data-course-slug="ai-native"]');
    expect(row).toHaveAttribute("data-course-access", "unavailable");
    // All four foundation courses share the state, so the phone says it once
    // in the group head instead of on every row; from lg each row's facts
    // column prints it (below).
    expect(row?.querySelector("[data-course-access-label]")).toBeNull();
    const groupAccess = container.querySelector("#lernpfad [data-group-access]");
    expect(groupAccess).toHaveClass("lg:hidden");
    expect(groupAccess).toHaveTextContent(
      locale === "de" ? "· hier nicht verfügbar" : "· unavailable here",
    );
    const rowAction = row?.querySelector("[data-course-action] a");
    expect(rowAction).toHaveAttribute("href", `${prefix}/ai-native`);
    // The state prints once, in the facts; the action shows the verb and
    // keeps the full state in its accessible name.
    expect(rowAction?.querySelector("span:not(.sr-only)")).toHaveTextContent(
      locale === "de" ? /^Kursübersicht$/ : /^Course overview$/,
    );
    expect(rowAction).toHaveAccessibleName(
      locale === "de"
        ? "Hier nicht verfügbar · Kursübersicht: Mit KI arbeiten"
        : /^Unavailable here · Course overview: /,
    );
    expect(row?.querySelector("[data-course-meta]")).toHaveTextContent(
      locale === "de" ? "Hier nicht verfügbar" : "Unavailable here",
    );
  });

  it("honors a selected goal even when the learner explicitly chooses the default", () => {
    render(<LearningAtlas access={getCourseAccess(false)} />);
    fireEvent.click(screen.getByRole("button", { name: "Ich nutze KI im Job" }));
    const links = within(screen.getByTestId("next-proof")).getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/ki-fuehrerschein");
    expect(links[1]).toHaveAttribute("data-open-course-alternative");
    expect(window.location.search).toBe("?goal=start");
  });

  it.each([
    ["start", "/ki-fuehrerschein"],
    ["judge", "/ki-und-gesellschaft"],
    ["build", "/ai-native"],
    ["data", "/kurse/open-source/data-engineering-fundamentals/home"],
  ] as const)("retains the provider-free %s goal in both locales", (goal, href) => {
    for (const locale of ["de", "en"] as const) {
      const prefix = locale === "en" ? "/en" : "";
      window.history.replaceState({}, "", `${prefix}/kurse?goal=${goal}`);
      const { container, unmount } = render(
        <LearningAtlas locale={locale} access={getCourseAccess(false)} />,
      );
      expect(within(screen.getByTestId("next-proof")).getAllByRole("link")[0]).toHaveAttribute("href", prefix + href);
      expect(container.querySelector(`[data-learning-goal="${goal}"]`)).toHaveAttribute("aria-pressed", "true");
      expect(window.location.search).toBe(`?goal=${goal}`);
      unmount();
    }
  });

  it("keeps an unavailable course selected by real progress instead of replacing it", () => {
    storeMock.getCompletedLessonsCount.mockImplementation((slug) => slug === "ki-und-gesellschaft" ? 3 : 0);
    storeMock.isCertificateEligible.mockImplementation((slug) => slug === "ki-fuehrerschein");
    render(<LearningAtlas access={getCourseAccess(false)} />);
    const links = within(screen.getByTestId("next-proof")).getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/ki-und-gesellschaft");
    expect(links[0]).toHaveTextContent("KI und Gesellschaft");
  });

  it("drops a prior progress recommendation when the subscribed owner snapshot resets", () => {
    storeMock.getCompletedLessonsCount.mockImplementation((slug) => slug === "ki-und-gesellschaft" ? 3 : 0);
    storeMock.isCertificateEligible.mockImplementation((slug) => slug === "ki-fuehrerschein");
    render(<LearningAtlas access={getCourseAccess(false)} />);
    expect(within(screen.getByTestId("next-proof")).getAllByRole("link")[0]).toHaveAttribute("href", "/ki-und-gesellschaft");
    act(() => {
      storeMock.getCompletedLessonsCount.mockReturnValue(0);
      storeMock.isCertificateEligible.mockReturnValue(false);
      storeMock.subscribe.mock.calls.at(-1)?.[0](storeMock.progressState.current);
    });
    expect(within(screen.getByTestId("next-proof")).getByRole("link")).toHaveAttribute("href", "/kurse/open-source/data-infrastructure/kurs/mental-model");
  });

  it("states the account requirement on configured English actions before the click", () => {
    const { container } = render(<LearningAtlas locale="en" access={getCourseAccess(true)} />);
    const action = within(screen.getByTestId("next-proof")).getByRole("link");
    expect(action).toHaveTextContent("Account required");
    expect(action).toHaveAttribute("href", "/en/ki-fuehrerschein/kurs");
    // Shared by the whole foundation group: stated once in the phone group
    // head, per row in the lg facts column.
    expect(container.querySelector("#lernpfad [data-group-access]")).toHaveTextContent("· account required");
    expect(container.querySelector('[data-course-slug="ki-fuehrerschein"] [data-course-meta]')).toHaveTextContent("Account required");
  });

  it("keeps server-rendered discovery independent of browser auth cookies", () => {
    const access = getCourseAccess(true);
    document.cookie = "access-test-owner=anonymous; path=/";
    const anonymous = renderToString(<LearningAtlas access={access} />);
    document.cookie = "access-test-owner=account; path=/";
    expect(renderToString(<LearningAtlas access={access} />)).toBe(anonymous);
    document.cookie = "access-test-owner=; Max-Age=0; path=/";
  });

  it("never calls a path course open when the page says it is unavailable", () => {
    render(<LearningAtlas access={getCourseAccess(false)} />);
    const path = screen.getByTestId("selected-path-sequence");
    expect(
      within(path).getByRole("link", { name: /KI-Führerschein.*hier nicht verfügbar/ }),
    ).toBeInTheDocument();
    expect(within(path).queryByRole("link", { name: /KI-Führerschein.*offen/ })).toBeNull();
  });

  it("starts with a semantic goal decision and one explicit next proof", () => {
    render(<LearningAtlas access={getCourseAccess(true)} />);

    const goals = screen.getByRole("group", {
      name: "Lernziel auswählen",
    });
    const buttons = within(goals).getAllByRole("button");
    expect(buttons).toHaveLength(4);
    expect(
      buttons.every((button) => button.className.includes("min-h-14")),
    ).toBe(true);
    expect(
      within(goals).getByRole("button", { name: "Ich nutze KI im Job" }),
    ).toHaveAttribute("aria-pressed", "true");

    expect(
      within(screen.getByTestId("next-proof")).getByRole("link", {
        name: "Kurs starten · Lernkonto nötig: KI-Führerschein",
      }),
    ).toHaveAttribute("href", "/ki-fuehrerschein/kurs");
    expect(
      within(screen.getByTestId("next-proof")).getByText(
        COURSE_PROMISES.de["ki-fuehrerschein"] as string,
      ),
    ).toBeInTheDocument();
    // One flat sheet: no offset stack behind it, no mist fill, and the
    // page's single Mennige button is its action.
    const nextProof = screen.getByTestId("next-proof");
    expect(nextProof.querySelector("[data-next-proof-stack]")).toBeNull();
    expect(nextProof).toHaveClass("bg-card", "border-hairline");
    expect(nextProof.className).not.toMatch(/kupfer-mist|translate-|shadow/);
    expect(within(nextProof).getAllByRole("link")[0]).toHaveClass("bg-mennige");
    expect(
      screen.getByTestId("next-proof").querySelector(".dark-section"),
    ).toBeNull();
    expect(
      screen
        .getByTestId("selected-path-sequence")
        .querySelector("[data-learning-path-stepper]"),
    ).not.toBeNull();
    expect(
      within(screen.getByTestId("selected-path-sequence")).getByRole("link", {
        name: /KI-Führerschein.*offen/,
      }),
    ).toHaveAttribute("aria-current", "step");
    // The path is a vertical Route: the recommended course carries the
    // current station, the rest are open stations behind a dashed line.
    const stations = screen
      .getByTestId("selected-path-sequence")
      .querySelectorAll("[data-learning-path-stepper] > li");
    expect([...stations].map((li) => li.getAttribute("data-state"))).toEqual([
      "current",
      "future",
      "future",
      "future",
    ]);
    expect(screen.queryByText(/XP|Serie/)).not.toBeInTheDocument();
  });

  it("preserves every catalog course, overview route, start route, and MIT source attribution", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    for (const course of COURSE_CATALOG) {
      const row = container.querySelector<HTMLElement>(
        `[data-course-slug="${course.slug}"]`,
      );
      expect(row).not.toBeNull();
      expect(row?.querySelector(`a[href="${course.href}"]`)).not.toBeNull();
      expect(
        row?.querySelector(`a[href="${course.startHref}"]`),
      ).not.toBeNull();
      const action = row?.querySelector<HTMLElement>("[data-course-action]");
      expect(action).not.toBeNull();
      expect(action?.closest("details")).toBeNull();
      // The row action is a text link, not a boxed button.
      expect(action?.querySelector("a")).toHaveClass(
        "min-h-11",
        "underline",
        "text-foreground",
      );
      expect(action?.querySelector("a")?.className).not.toMatch(
        /border-brand-orange|bg-paper|kupfer-mist/,
      );
      // No pastel wash on the row itself.
      expect(row?.className).not.toMatch(/bg-brand-|border-l-/);
      // No per-row progress meter: the teaser states duration only and the
      // progress affordances live on the account catalog.
      expect(
        screen.queryByTestId(`progress-dots-${course.slug}`),
      ).toBeNull();
      expect(row?.querySelector('[role="progressbar"]')).toBeNull();
      // The imported courses are MIT-licensed. This row is the only place the
      // repository and pinned commit render as page content anywhere on the
      // site, so attribution must be present and visible, not disclosed.
      if (course.sourceHref) {
        const source = row?.querySelector<HTMLElement>("[data-course-source]");
        expect(source, `${course.slug} source attribution`).not.toBeNull();
        expect(
          source?.querySelector(`a[href="${course.sourceHref}"]`),
        ).not.toBeNull();
        if (course.sourceCommitHref) {
          expect(
            source?.querySelector(`a[href="${course.sourceCommitHref}"]`),
          ).not.toBeNull();
        }
      }
    }

    for (const course of IMPORTED_COURSE_CATALOG) {
      const row = container.querySelector<HTMLElement>(
        `[data-course-slug="${course.slug}"]`,
      );
      expect(row).not.toBeNull();
      expect(row?.querySelector(`a[href="${course.href}"]`)).not.toBeNull();
      expect(
        row?.querySelector(`a[href="${course.launchHref}"]`),
      ).not.toBeNull();
      expect(row?.querySelector("[data-course-action]")).not.toBeNull();
      expect(screen.queryByTestId(`progress-dots-${course.slug}`)).toBeNull();
    }

    // Exactly the four imported courses carry visible source attribution.
    expect(container.querySelectorAll("[data-course-source]")).toHaveLength(
      COURSE_CATALOG.filter((course) => course.sourceHref).length,
    );
    // Below lg the four rows share one repository and commit, so the group
    // head prints the attribution once and each row's copy prints from lg.
    for (const source of container.querySelectorAll("[data-course-source]")) {
      expect(source).toHaveClass("max-lg:hidden");
    }
    const technicalHead = container.querySelectorAll("[data-group-source]");
    expect(technicalHead).toHaveLength(1);
    const groupSource = technicalHead[0] as HTMLElement;
    expect(groupSource.closest("#tiefer-gehen")).not.toBeNull();
    // A plain sans caption link on the phone, not a monospace commit line.
    expect(groupSource).toHaveClass("lg:hidden", "min-h-11", "text-caption");
    expect(groupSource).not.toHaveClass("font-mono");
    expect(groupSource).toHaveAttribute(
      "href",
      "https://github.com/Mavengence/interactive-courses/tree/0e5dfd327ce44663696b52eb6643bab147947101",
    );
    expect(groupSource).toHaveAccessibleName(
      /^interactive-courses auf GitHub: Quellcode aller Kurse zum visuellen Lernen \(Mavengence\/interactive-courses, Commit 0e5dfd3\)$/,
    );

    // Pictures only where a course has a people picture: the four
    // Grundlagenpfad rows, cropped to their subject in the 4:5 thumb box.
    // The four visual-learning courses keep their posters; their catalog screenshots
    // read as grey noise at thumbnail size and never render here.
    // (The next-course sheet may show the recommended course's picture
    // as well.)
    const images = Array.from(container.querySelectorAll("img"));
    expect(
      images.filter((image) => image.closest("#lernpfad") !== null),
    ).toHaveLength(4);
    expect(
      document.getElementById("tiefer-gehen")?.querySelectorAll("img"),
    ).toHaveLength(0);
    for (const image of images) {
      expect(decodeURIComponent(image.getAttribute("src") ?? "")).toMatch(
        /\/course-covers\/[a-z-]+-cover-v4\.webp/,
      );
      expect(image).toHaveAttribute("alt", "");
    }
    // No per-row disclosure at all. The facts it held are either on the row
    // (duration, source) or on the course's own landing page (description,
    // scope, structure, audience, badges).
    expect(container.querySelectorAll("details")).toHaveLength(0);
    expect(screen.queryByText("Fakten und Zugang")).toBeNull();
  });

  it("puts colour only in the thumbnails, grouped by track, with numerals only on the Grundlagenpfad", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);
    const foundation = document.getElementById("lernpfad") as HTMLElement;
    const technical = document.getElementById("tiefer-gehen") as HTMLElement;

    // Grundlagenpfad: the four people pictures, numbered 01 to 04 on an
    // Ultramarin tab, and no poster.
    const foundationThumbs = Array.from(
      foundation.querySelectorAll<HTMLElement>('[data-course-thumb="picture"]'),
    );
    expect(foundationThumbs).toHaveLength(4);
    expect(
      foundationThumbs.map(
        (thumb) => thumb.querySelector("[data-course-thumb-numeral]")?.textContent,
      ),
    ).toEqual(["01", "02", "03", "04"]);
    for (const thumb of foundationThumbs) {
      expect(thumb).toHaveAttribute("aria-hidden", "true");
      expect(thumb).toHaveClass("aspect-[4/5]", "w-[4.5rem]", "sm:w-20", "lg:w-24");
      expect(thumb.querySelector("img")).toHaveClass("object-cover");
      expect(thumb.querySelector("[data-course-thumb-numeral]")).toHaveClass(
        "bg-ultramarin",
        "text-butter",
      );
    }
    expect(foundation.querySelector("svg[data-poster]")).toBeNull();

    // Visual learning: IDEA ×1 then Bloom ×3, no numeral (D9).
    const technicalPosters = Array.from(
      technical.querySelectorAll<SVGElement>("[data-poster-thumb] svg[data-poster]"),
    );
    expect(technicalPosters.map((svg) => svg.dataset.poster)).toEqual([
      "idea",
      "bloom",
      "bloom",
      "bloom",
    ]);
    expect(technical.querySelector("[data-poster-numeral-text]")).toBeNull();
    // The colour change carries a label: each scene run inside visual learning
    // is its own list named by a quiet subhead (SPEC §2.2). The Grundlagenpfad
    // holds one scene and gets none. Rows stay untinted (checked below).
    const runs = Array.from(technical.querySelectorAll<HTMLElement>("[data-scene-run]"));
    expect(runs.map((run) => run.dataset.sceneRun)).toEqual(["idea", "bloom"]);
    expect(
      runs.map((run) => within(run).getByRole("list").getAttribute("aria-labelledby")),
    ).toEqual(["tiefer-gehen-idea", "tiefer-gehen-bloom"]);
    expect(within(technical).getByRole("list", { name: "KI-Betrieb" })).toBeInTheDocument();
    expect(within(technical).getByRole("list", { name: "Daten" })).toBeInTheDocument();
    expect(foundation.querySelectorAll("[data-scene-run] ol[aria-labelledby]")).toHaveLength(0);

    // "01" prints once on the page: the next-proof thumb has no numeral.
    const numerals = Array.from(
      container.querySelectorAll("[data-poster-numeral-text], [data-course-thumb-numeral]"),
      (node) => node.textContent,
    );
    expect(numerals.filter((text) => text === "01")).toHaveLength(1);
    const next = screen.getByTestId("next-proof");
    const nextThumb = next.querySelector("[data-poster-thumb], [data-course-thumb]");
    expect(nextThumb).toHaveAttribute("aria-hidden", "true");
    expect(nextThumb).toHaveClass("w-16");
    expect(
      nextThumb?.querySelector("[data-poster-numeral-text], [data-course-thumb-numeral]"),
    ).toBeNull();

    // Posters are decorative SVGs and pictures decorative images, never
    // focus stops.
    for (const svg of container.querySelectorAll("svg[data-poster]")) {
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("focusable", "false");
      expect(svg.closest("a, button")).toBeNull();
    }
    for (const image of container.querySelectorAll("img")) {
      expect(image).toHaveAttribute("alt", "");
      expect(image.closest("[aria-hidden='true']")).not.toBeNull();
      expect(image.closest("a, button")).toBeNull();
    }

    // No row tints, coloured rules or palette fills on paper (SPEC §2.4).
    for (const row of container.querySelectorAll<HTMLElement>("[data-course-slug]")) {
      expect(row.className).not.toMatch(
        /\bbg-(?:ultramarin|butter|kreide|kobalt|himbeere|sand|aubergine|terrakotta|rost|creme|ocker|scene-|kupfer-mist)|\bborder-l-|plakat-/,
      );
    }
  });

  it("shows the declared relationship between foundation and visual-learning courses", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);
    const foundation = document.getElementById("lernpfad") as HTMLElement;
    const technical = document.getElementById("tiefer-gehen") as HTMLElement;

    expect(within(foundation).getByText("Grundlagenpfad")).toBeInTheDocument();
    expect(within(technical).getByText("Visuelles Lernen")).toBeInTheDocument();
    expect(foundation.querySelectorAll("[data-course-slug]")).toHaveLength(4);
    expect(technical.querySelectorAll("[data-course-slug]")).toHaveLength(4);

    // A readable ladder: the group head sits one step above the row titles
    // at every width (22px over 17px on phones, 26px over 20px from sm),
    // under a Kopflinie.
    const groupHead = within(foundation).getByRole("heading", {
      level: 3,
      name: "Grundlagenpfad",
    });
    expect(groupHead).toHaveClass("text-[1.375rem]", "sm:text-[1.625rem]");
    // The Kopflinie is the scene line (Druckschwarz on this paper page).
    expect(groupHead.parentElement).toHaveClass("border-t-2", "border-scene-line");
    for (const title of within(foundation).getAllByRole("heading", { level: 4 })) {
      expect(title).toHaveClass("text-[1.0625rem]", "sm:text-[1.25rem]");
    }

    for (const slug of [
      "ki-fuehrerschein",
      "ki-und-gesellschaft",
      "eu-ai-act-kurs",
      "ai-native",
    ]) {
      expect(
        container.querySelector(`[data-course-slug="${slug}"]`),
      ).toHaveAttribute("data-in-path", "true");
    }
  });

  it("changes the path with semantic buttons and persists the goal in the URL", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);
    fireEvent.click(screen.getByRole("button", { name: "Ich baue mit KI" }));

    expect(window.location.search).toBe("?goal=build");
    expect(
      within(screen.getByTestId("selected-path-sequence")).getByRole("heading", {
        level: 3,
        name: "Dein Pfad · 2 Kurse: Ich baue mit KI",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ich baue mit KI" }),
    ).toHaveAttribute("aria-pressed", "true");
    const path = screen.getByTestId("selected-path-sequence");
    for (const title of [
      "Mit KI arbeiten",
      "The AI-Native Operator",
    ]) {
      expect(within(path).getByText(title)).toBeInTheDocument();
    }
    expect(
      within(screen.getByTestId("next-proof")).getByRole("link", {
        name: "Kurs starten · Lernkonto nötig: Mit KI arbeiten",
      }),
    ).toHaveAttribute("href", "/ai-native/kurs");
    expect(
      container.querySelector('[data-course-slug="ai-native-operator"]'),
    ).toHaveAttribute("data-in-path", "true");
    expect(
      container.querySelector('[data-course-slug="ki-fuehrerschein"]'),
    ).toHaveAttribute("data-in-path", "false");
  });

  it("restores a safe goal query and localizes every route in English", () => {
    window.history.replaceState({}, "", "/en/kurse?goal=data");
    const { container } = render(<LearningAtlas locale="en" access={getCourseAccess(true)} />);

    expect(
      screen.getByRole("button", { name: "I work with data" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(screen.getByTestId("next-proof")).getByRole("link", {
        name: "Start course: Data Engineering Fundamentals",
      }),
    ).toHaveAttribute(
      "href",
      "/en/kurse/open-source/data-engineering-fundamentals/home",
    );

    for (const course of COURSE_CATALOG) {
      const row = container.querySelector<HTMLElement>(
        `[data-course-slug="${course.slug}"]`,
      );
      expect(row?.querySelector(`a[href="/en${course.href}"]`)).not.toBeNull();
      expect(
        row?.querySelector(`a[href="/en${course.startHref}"]`),
      ).not.toBeNull();
    }
  });

  it("uses progress to advance the default path and keeps source provenance visible", () => {
    storeMock.getCompletedLessonsCount.mockImplementation((slug) =>
      slug === "ki-fuehrerschein" ? 18 : slug === "ki-und-gesellschaft" ? 3 : 0,
    );
    storeMock.isCertificateEligible.mockImplementation(
      (slug) => slug === "ki-fuehrerschein",
    );

    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    expect(
      within(screen.getByTestId("next-proof")).getByRole("link", {
        name: "Weiterlernen · Lernkonto nötig: KI und Gesellschaft",
      }),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-course-slug="ki-fuehrerschein"]'),
    ).toHaveAttribute("data-course-status", "complete");
    // A finished course states it with the pass pictogram plus a word.
    expect(
      container.querySelector('[data-course-slug="ki-fuehrerschein"]'),
    ).toHaveTextContent("Abgeschlossen");
    expect(
      screen
        .getByTestId("selected-path-sequence")
        .querySelector("[data-learning-path-stepper] > li"),
    ).toHaveAttribute("data-state", "past");
    expect(
      container.querySelector('[data-course-slug="ki-und-gesellschaft"]'),
    ).toHaveAttribute("data-course-status", "started");
    // Progress still DRIVES the atlas (status attribute above, next-proof pick
    // above) but is no longer DISPLAYED here: the numeric readouts moved to the
    // account catalog, so the teaser states a course's duration instead.
    expect(screen.queryByTestId("progress-pct-ki-fuehrerschein")).toBeNull();
    expect(
      screen.queryByTestId("course-progress-ki-fuehrerschein"),
    ).toBeNull();
    expect(container.querySelectorAll("[data-progress-fill]")).toHaveLength(0);
    expect(container.querySelectorAll('[role="progressbar"]')).toHaveLength(0);

    const dataInfra = container.querySelector<HTMLElement>(
      '[data-course-slug="data-infrastructure"]',
    );
    expect(
      dataInfra?.querySelector('a[href*="github.com/Mavengence"]'),
    ).not.toBeNull();
    expect(dataInfra).toHaveTextContent("#0e5dfd3");
  });

  it("links a course to its demo only where a demo actually exists", () => {
    const { container } = render(<LearningAtlas locale="de" access={getCourseAccess(true)} />);

    // The seven workshop demos practise for three of the eight courses. The
    // other rows must omit the teaser rather than borrow a demo from an
    // unrelated course.
    const withTeaser = Array.from(
      container.querySelectorAll<HTMLElement>("[data-course-slug]"),
    ).filter((row) => row.querySelector('a[href^="/demos/"]') !== null);

    expect(withTeaser.map((row) => row.dataset.courseSlug).sort()).toEqual([
      "ai-native",
      "data-engineering-fundamentals",
      "data-science",
    ]);

    const aiNative = container.querySelector<HTMLElement>(
      '[data-course-slug="ai-native"]',
    );
    // Five demos on this course, so the label carries the real count.
    expect(aiNative).toHaveTextContent("5 Demos ansehen");
    const single = container.querySelector<HTMLElement>(
      '[data-course-slug="data-science"]',
    );
    expect(single).toHaveTextContent("Demo ansehen");
    expect(single?.querySelector('a[href^="/demos/"]')).toHaveAttribute(
      "href",
      "/demos/ki-prognosen-einschaetzen?source=gallery",
    );
    // A phone prints the noun only, so the link fits beside the action; the
    // verb stays in the accessible name, which starts with the visible label.
    const demo = within(aiNative as HTMLElement).getByRole("link", {
      name: "5 Demos ansehen",
    });
    expect(demo.querySelector(".max-sm\\:sr-only")).toHaveTextContent(
      /^ansehen$/,
    );
  });
});

describe("LearningAtlas phone ledger", () => {
  it("offers level chips that narrow the ledger below lg and leave the desktop ledger complete", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    const chips = screen.getByRole("group", { name: "Kursstufe wählen" });
    const buttons = within(chips).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual([
      "Alle",
      "Einstieg",
      "Mittel",
      "Fortgeschritten",
    ]);
    expect(
      buttons.every((button) => button.className.includes("min-h-11")),
    ).toBe(true);
    expect(within(chips).getByRole("button", { name: "Alle" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // The bar sticks under the compact top bar, exists below lg only, and
    // leaves the no-script document rather than standing there inert.
    const bar = chips.closest("[data-course-level-filter]");
    expect(bar).toHaveClass(
      "sticky",
      "top-[var(--nav-h-compact)]",
      "lg:hidden",
      "js-shell-only",
    );

    const rows = Array.from(
      container.querySelectorAll<HTMLElement>("[data-course-slug]"),
    );
    expect(rows).toHaveLength(8);
    for (const row of rows) {
      expect(row).not.toHaveClass("hidden");
      expect(row.dataset.courseLevel).toMatch(/^(?:einstieg|mittel|fortg)$/);
    }
    expect(screen.getByText("8 von 8 Kursen")).toHaveAttribute(
      "aria-live",
      "polite",
    );

    fireEvent.click(within(chips).getByRole("button", { name: "Einstieg" }));

    expect(
      within(chips).getByRole("button", { name: "Einstieg" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(within(chips).getByRole("button", { name: "Alle" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    for (const row of rows) {
      if (row.dataset.courseLevel === "einstieg") {
        expect(row, row.dataset.courseSlug).not.toHaveClass("hidden");
      } else {
        // Hidden on the phone only: the desktop ledger stays complete.
        expect(row, row.dataset.courseSlug).toHaveClass(
          "hidden",
          "lg:list-item",
        );
      }
    }
    expect(
      rows.filter((row) => !row.classList.contains("hidden")),
    ).toHaveLength(2);
    // A group with no matching course leaves the phone list with its rows.
    expect(document.getElementById("tiefer-gehen")).toHaveClass(
      "hidden",
      "lg:block",
    );
    expect(document.getElementById("lernpfad")).not.toHaveClass("hidden");
    expect(screen.getByText("2 von 8 Kursen")).toBeInTheDocument();
    // The level is a phone view state, never a shareable URL state: only the
    // goal writes to the address bar.
    expect(window.location.search).toBe("");

    fireEvent.click(within(chips).getByRole("button", { name: "Alle" }));
    for (const row of rows) expect(row).not.toHaveClass("hidden");
    expect(document.getElementById("tiefer-gehen")).not.toHaveClass("hidden");
  });

  it("states level and duration on every row as plain text, with the number out of the accessibility tree", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    for (const course of [...COURSE_CATALOG, ...IMPORTED_COURSE_CATALOG]) {
      const row = container.querySelector<HTMLElement>(
        `[data-course-slug="${course.slug}"]`,
      );
      const levelLine = row?.querySelector<HTMLElement>(
        "[data-course-level-label]",
      );
      const level = { einstieg: "Einstieg", mittel: "Mittel", fortg: "Fortgeschritten" }[
        course.level
      ];
      expect(levelLine, course.slug).not.toBeNull();
      expect(levelLine).toHaveClass("lg:hidden");
      expect(levelLine).toHaveTextContent(course.duration);
      expect(levelLine).toHaveTextContent(level);

      // From lg the duration sits in its own column as plain text, never an
      // input-looking box.
      const meta = row?.querySelector<HTMLElement>("[data-course-meta]");
      expect(meta, course.slug).toHaveClass("hidden", "lg:block");
      expect(meta).toHaveTextContent(course.duration);
      expect(meta?.querySelector("[class*='border']")).toBeNull();

      // The thumbnail (picture or poster) replaced the number column: it is
      // the row's first element and out of the accessibility tree.
      const thumb = row?.querySelector<HTMLElement>(
        "[data-poster-thumb], [data-course-thumb]",
      );
      expect(thumb, course.slug).toHaveAttribute("aria-hidden", "true");
      expect(row?.querySelector("[aria-hidden='true']")).toBe(thumb);
      expect(row?.querySelector("[data-course-number]")).toBeNull();
    }
  });
  it("keeps the full repository path and commit in the attribution's accessible name", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);
    const dataInfra = container.querySelector<HTMLElement>(
      '[data-course-slug="data-infrastructure"]',
    ) as HTMLElement;

    const repository = within(dataInfra).getByRole("link", {
      name: "Mavengence/interactive-courses: Quellcode, Data Infrastructure",
    });
    expect(repository).toHaveAttribute(
      "href",
      expect.stringContaining("github.com/Mavengence/interactive-courses"),
    );
    // Below lg only the repository name is printed; the owner returns at lg.
    const owner = repository.querySelector(".sr-only.lg\\:not-sr-only");
    expect(owner).toHaveTextContent("Mavengence/");

    const commit = within(dataInfra).getByRole("link", { name: "Commit #0e5dfd3" });
    expect(commit.querySelector(".sr-only.lg\\:not-sr-only")).toHaveTextContent(
      "Commit",
    );
  });

  it("renders the goal decision as a chip rail below lg and one joined row of 56px tabs from lg", () => {
    render(<LearningAtlas access={getCourseAccess(true)} />);
    const goals = screen.getByRole("group", { name: "Lernziel auswählen" });
    // One horizontal row below lg that bleeds to the screen edge and
    // scrolls; the four-column grid returns at lg.
    expect(goals).toHaveClass("flex", "w-max", "gap-2", "lg:grid", "lg:grid-cols-4", "lg:gap-0");
    const rail = goals.closest("[data-learning-goal-rail]");
    expect(rail).toHaveClass("-mx-4", "overflow-x-auto", "snap-x", "lg:mx-0", "lg:overflow-visible");
    // The scrolling rail is exactly one chip row: no vertical padding (nor a
    // negative margin hiding it) for ring room, because the chips draw their
    // ring inset below lg.
    expect(rail?.className).not.toMatch(/(?:^|\s)(?:[a-z0-9-]+:)*(?:p[ytb]|-m[ytb])-/);

    const buttons = within(goals).getAllByRole("button");
    expect(buttons).toHaveLength(4);
    for (const button of buttons) {
      expect(button.className).toContain("min-h-11");
      expect(button.className).toContain("lg:min-h-14");
      expect(button).toHaveClass("max-lg:focus-visible:outline-offset-[-3px]");
      expect(button).toHaveClass("shrink-0", "snap-start", "whitespace-nowrap", "lg:whitespace-normal");
      expect(button.className).not.toMatch(/kupfer-mist|rounded/);
    }
    // Separate chips on a phone; shared hairlines from lg, where neighbours
    // overlap by 1px.
    expect(buttons[0]).not.toHaveClass("lg:-ml-px");
    for (const button of buttons.slice(1)) {
      expect(button).toHaveClass("lg:-ml-px");
      expect(button.className).not.toMatch(/(?:^|\s)-m[lt]-px/);
    }
    // The chosen goal is a Himmel fill with ink text inside an Ultramarin
    // edge and bottom bar: a shape cue besides the colour, and never an ink
    // (black) fill.
    expect(buttons[0]).toHaveClass(
      "bg-brand-sky",
      "text-foreground",
      "border-ultramarin",
      "shadow-[inset_0_-3px_0_var(--color-ultramarin)]",
    );
    for (const button of buttons) {
      expect(button.className).not.toMatch(/\bbg-(?:foreground|black|graphit)\b/);
    }
    expect(buttons[1]).not.toHaveClass("bg-brand-sky");
  });

  it("reveals a focused goal chip the rail cuts at the chip's own snap point", () => {
    render(<LearningAtlas access={getCourseAccess(true)} />);
    const goals = screen.getByRole("group", { name: "Lernziel auswählen" });
    const rail = goals.closest<HTMLElement>("[data-learning-goal-rail]")!;
    const [first, second] = within(goals).getAllByRole("button");
    // jsdom has neither the Tailwind CSS nor layout. Model the 320px phone:
    // the rail scrolls (overflow-x-auto), the first chip is whole and the
    // second starts inside the rail and ends past it.
    rail.style.overflowX = "auto";
    Object.defineProperty(rail, "clientWidth", { configurable: true, value: 320 });
    Object.defineProperty(rail, "scrollWidth", { configurable: true, value: 725 });
    const rect = (left: number, right: number) =>
      ({ left, right, top: 0, bottom: 44, width: right - left, height: 44, x: left, y: 0 }) as DOMRect;
    vi.spyOn(rail, "getBoundingClientRect").mockReturnValue(rect(0, 320));
    vi.spyOn(first, "getBoundingClientRect").mockReturnValue(rect(16, 182));
    vi.spyOn(second, "getBoundingClientRect").mockReturnValue(rect(190, 380));
    const scrollIntoView = vi.fn();
    first.scrollIntoView = scrollIntoView;
    second.scrollIntoView = scrollIntoView;

    // A whole chip takes the minimal scroll, which moves nothing sideways.
    fireEvent.focus(first);
    expect(scrollIntoView).toHaveBeenLastCalledWith(
      expect.objectContaining({ block: "nearest", inline: "nearest" }),
    );
    // A cut chip aligns its start, the rail's snap point for it: a minimal
    // scroll would stop between snap points and snap back to the first chip.
    fireEvent.focus(second);
    expect(scrollIntoView).toHaveBeenLastCalledWith(
      expect.objectContaining({ block: "nearest", inline: "start" }),
    );
    // Keyboard focus reveals instantly, like the browser's own focus scroll,
    // so a smooth scroll never races the next Tab.
    vi.spyOn(second, "matches").mockImplementation(
      (selector) => selector === ":focus-visible",
    );
    fireEvent.focus(second);
    expect(scrollIntoView).toHaveBeenLastCalledWith(
      expect.objectContaining({ inline: "start", behavior: "instant" }),
    );
  });

  it("keeps the phone path, sheet and rows compact and hands the reviewed layout back at sm and lg", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    // The Route puts title, duration and state on one 44px line on a phone
    // and stacks them again from sm.
    const station = screen
      .getByTestId("selected-path-sequence")
      .querySelector<HTMLElement>("[data-learning-path-stepper] > li");
    expect(station).toHaveClass("sm:pb-3");
    expect(station?.className).not.toMatch(/(?:^|\s)pb-3/);
    expect(station?.querySelector("a")).toHaveClass(
      "min-h-11",
      "flex-wrap",
      "items-baseline",
      "sm:flex-col",
      "sm:items-start",
    );

    // The sheet joins the duration to its kicker line on a phone and gives
    // the Mennige action the full width.
    const next = screen.getByTestId("next-proof");
    expect(next).toHaveClass("p-4", "sm:p-6");
    const kicker = next.querySelector("p");
    const phoneDuration = kicker?.querySelector(":scope > .sm\\:hidden:not([aria-hidden])");
    expect(phoneDuration).toHaveTextContent("ca. 45 Min.");
    expect(within(next).getAllByRole("link")[0]).toHaveClass(
      "w-full",
      "justify-between",
      "sm:w-auto",
    );

    // Rows: a short promise on a phone (the full one in the accessibility
    // tree), one wrapping line of links with the action moved first; from lg
    // the links take the second grid row under the promise.
    for (const row of container.querySelectorAll<HTMLElement>("[data-course-slug]")) {
      const slug = row.dataset.courseSlug ?? "";
      const promise = row.querySelector("h4 ~ p.text-pretty");
      expect(promise, slug).toHaveClass(
        "line-clamp-2",
        "sm:line-clamp-none",
        "sm:text-body",
      );
      const short = promise?.querySelector("[data-promise-short]");
      expect(short, slug).toHaveAttribute("aria-hidden", "true");
      expect(short).toHaveClass("sm:hidden");
      expect(short?.textContent?.length).toBeLessThanOrEqual(45);
      expect(short?.textContent).not.toMatch(/…|\.\.\.$/);
      expect(short?.nextElementSibling).toHaveClass("max-sm:sr-only");
      expect(row).toHaveClass("py-2.5", "sm:py-5");
      const action = row.querySelector("[data-course-action]");
      expect(action).toHaveClass("max-lg:order-first");
      const phoneLine = action?.parentElement?.parentElement;
      expect(phoneLine).toHaveClass(
        "col-start-2",
        "flex",
        "flex-wrap",
        "max-lg:-mt-1",
        "max-lg:-mb-2",
        "lg:contents",
      );
      const links = row.querySelector("[data-course-links]");
      if (links) {
        expect(links.parentElement).toBe(phoneLine);
        // DOM order follows the desktop reading order (WCAG 2.4.3): the
        // links under the promise come before the right-hand action.
        expect(
          links.compareDocumentPosition(action!) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(links).toHaveClass("contents", "lg:flex", "lg:col-start-2", "lg:row-start-2");
      }
    }

    // Every catalog duration is short enough to print at every width now
    // (the former long AI-Native label had a phone variant).
    const aiNative = container.querySelector('[data-course-slug="ai-native"] [data-course-level-label]');
    expect(aiNative).toHaveTextContent("ca. 70 Min.");
    expect(aiNative?.querySelector(".sm\\:hidden")).toBeNull();

    // The level chips run to the screen edge like the goal rail.
    const levels = screen.getByRole("group", { name: "Kursstufe wählen" });
    expect(levels).toHaveClass("-mx-4", "px-4", "scroll-px-4", "snap-x", "sm:-mx-6", "sm:px-6");
    for (const chip of within(levels).getAllByRole("button")) {
      expect(chip).toHaveClass("snap-start");
    }

    // The goal question is the chips' own label on a phone.
    expect(
      screen.getByRole("heading", { level: 2, name: "Womit fängst du an?" }),
    ).toHaveClass("max-sm:sr-only");

    // The level bar stops sticking on short phones, decided by the physical
    // screen height: the viewport height changes mid-scroll as the browser
    // toolbar collapses, and the bar must not flip with it.
    const levelBar = container.querySelector("[data-course-level-filter]");
    expect(levelBar).toHaveClass(
      "[@media(max-device-height:700px),(orientation:landscape)_and_(max-height:520px)]:static",
    );
    expect(levelBar?.className).not.toContain("[@media(max-height:");
    // The ledger head's account link leaves the phone; the Konto tab and the
    // cost note carry it there.
    expect(
      screen.getByRole("link", { name: "Fortschritt in deinem Konto ansehen" }),
    ).toHaveClass("max-lg:hidden");
  });

  it("localizes the level chips in English", () => {
    window.history.replaceState({}, "", "/en/kurse");
    render(<LearningAtlas locale="en" access={getCourseAccess(true)} />);

    const chips = screen.getByRole("group", { name: "Choose a course level" });
    expect(
      within(chips)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["All", "Entry", "Intermediate", "Advanced"]);

    fireEvent.click(within(chips).getByRole("button", { name: "Advanced" }));
    expect(screen.getByText("2 of 8 courses")).toBeInTheDocument();
  });

  it("gives every row one visible, addressable text-link action", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    for (const course of [...COURSE_CATALOG, ...IMPORTED_COURSE_CATALOG]) {
      const row = container.querySelector<HTMLElement>(
        `[data-course-slug="${course.slug}"]`,
      );
      expect(row?.querySelector("[data-course-plate]")).toBeNull();
      const actionCell = row?.querySelector<HTMLElement>(
        "[data-course-action]",
      );
      expect(actionCell, course.slug).not.toBeNull();
      const action = actionCell?.querySelector<HTMLElement>("a");
      expect(action, `${course.slug} action`).not.toBeNull();
      expect(action).toHaveClass("min-h-11");
      // The label is printed at every width.
      const label = action?.querySelector("span:not(.sr-only)");
      expect(label?.textContent?.trim().length).toBeGreaterThan(0);
    }

    const ledger = screen.getByRole("region", { name: "Alle Kurse" });
    expect(
      within(ledger).getByRole("link", {
        name: "Kurs starten · Lernkonto nötig: KI-Führerschein",
      }),
    ).toHaveAttribute("href", "/ki-fuehrerschein/kurs");
    expect(
      within(ledger).getByRole("link", {
        name: "Kurs starten: Data Infrastructure",
      }),
    ).toHaveAttribute(
      "href",
      "/kurse/open-source/data-infrastructure/kurs/mental-model",
    );
  });
  it("marks path courses with a Kobalt square and keeps the marker text in the accessibility tree", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    const marked = Array.from(
      container.querySelectorAll<HTMLElement>('[data-in-path="true"]'),
    );
    expect(marked.length).toBeGreaterThan(0);
    for (const row of marked) {
      // The square is the visible signal; the words stay for screen
      // readers only, and the ledger head prints the key once.
      const marker = within(row).getByText("Teil deines Pfads");
      expect(marker, row.dataset.courseSlug).toHaveClass("sr-only");
      expect(marker).not.toHaveClass("lg:not-sr-only");
      // A Kobalt square instead of an orange left edge, inline before the
      // title now that the thumbnail holds the first column (SPEC §3.4).
      const square = row.querySelector("[data-path-marker]");
      expect(square).toHaveClass("bg-brand-cobalt", "size-2.5");
      expect(square?.parentElement?.tagName).toBe("H4");
      expect(row.className).not.toMatch(/border-l-/);
    }
    const outside = container.querySelector<HTMLElement>('[data-in-path="false"]');
    expect(outside).not.toHaveTextContent("Teil deines Pfads");
    expect(outside?.querySelector("[data-path-marker]")).toBeNull();

    // The ledger head explains nothing the rows already show: no intro
    // paragraph on how to read the page.
    expect(
      screen.queryByText(/Jede Zeile sagt, was du nach dem Kurs kannst/),
    ).toBeNull();
    const legend = container.querySelector("[data-path-legend]");
    expect(legend).toHaveAttribute("aria-hidden", "true");
    expect(legend).toHaveTextContent("Teil deines Pfads");
  });
});
