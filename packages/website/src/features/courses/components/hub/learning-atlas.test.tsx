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
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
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

const row = (container: HTMLElement, slug: string) => {
  const element = container.querySelector<HTMLElement>(
    `[data-course-slug="${slug}"]`,
  );
  if (!element) throw new Error(`no row for ${slug}`);
  return element;
};
const nextProof = () => screen.getByTestId("next-proof");
const nextLinks = () => within(nextProof()).getAllByRole("link");
const OPEN_START = {
  href: "/workshops/offen",
  title: "Offener Workshop",
  text: "Ein Fall ohne Konto.",
  facts: "Etwa 75 Minuten.",
} as const;

describe("LearningAtlas recommendation", () => {
  it.each(["de", "en"] as const)("names the course that fits and offers something open in provider-free %s", (locale) => {
    const prefix = locale === "en" ? "/en" : "";
    render(
      <LearningAtlas locale={locale} access={getCourseAccess(false)} openStart={OPEN_START} />,
    );
    // The fitting course stays the recommendation, and the page says that it
    // cannot be started here.
    expect(
      within(nextProof()).getByRole("heading", {
        level: 3,
        name: locale === "de" ? "KI-Führerschein" : "Everyday AI Literacy",
      }),
    ).toBeInTheDocument();
    expect(nextProof()).toHaveTextContent(
      locale === "de"
        ? "die Anmeldung ist hier nicht verfügbar"
        : "sign-in isn't available here",
    );
    expect(nextLinks()).toHaveLength(2);
    expect(nextLinks()[0]).toHaveAttribute("href", `${prefix}/ki-fuehrerschein`);

    expect(nextProof()).toHaveTextContent(
      locale === "de" ? "Ohne Konto kannst du hiermit anfangen" : "You can start here without an account",
    );
    const offer = nextLinks()[1] as HTMLElement;
    expect(offer).toHaveAttribute("data-open-course-alternative");
    expect(offer).toHaveAttribute("href", OPEN_START.href);
    expect(offer).toHaveAccessibleName(
      locale === "de" ? "Workshop öffnen: Offener Workshop" : "Open the workshop: Offener Workshop",
    );
    expect(nextProof()).toHaveTextContent(OPEN_START.text);
    expect(nextProof()).toHaveTextContent(OPEN_START.facts);

    const path = screen.getByTestId("selected-path-sequence").querySelectorAll("li");
    expect(path[0]).toHaveAttribute("data-state", "current");
    expect(path[0]?.querySelector("a")).toHaveAttribute("aria-current", "step");
  });

  it.each([false, true])("never offers a course outside the chosen path (accounts %s)", (accounts) => {
    render(<LearningAtlas access={getCourseAccess(accounts)} openStart={OPEN_START} />);
    for (const button of within(
      screen.getByRole("group", { name: "Lernziel auswählen" }),
    ).getAllByRole("button")) {
      fireEvent.click(button);
      const path = within(screen.getByTestId("selected-path-sequence"))
        .getAllByRole("link")
        .map((link) => link.textContent);
      for (const link of nextLinks()) {
        const name = link.getAttribute("aria-label") ?? link.textContent;
        const title = name?.split(": ").at(-1);
        expect([...path, OPEN_START.title]).toContain(title);
      }
    }
  });

  it("recommends the first foundation course, and nothing beside it, when accounts are on", () => {
    render(<LearningAtlas access={getCourseAccess(true)} openStart={OPEN_START} />);
    expect(nextLinks()).toHaveLength(1);
    expect(nextLinks()[0]).toHaveAccessibleName("Kurs starten: KI-Führerschein");
    expect(nextProof()).not.toHaveTextContent(OPEN_START.title);
  });

  it.each(["de", "en"] as const)("preserves an explicit unavailable goal and target in %s", (locale) => {
    const prefix = locale === "en" ? "/en" : "";
    const url = `${prefix}/kurse?goal=build&thread=retained#selected-learning-path`;
    window.history.replaceState({}, "", url);
    const { container } = render(
      <LearningAtlas locale={locale} access={getCourseAccess(false)} openStart={OPEN_START} />,
    );
    const links = nextLinks();
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", `${prefix}/ai-native`);
    expect(links[0]).toHaveAccessibleName(
      locale === "de" ? "Kurs ansehen: Mit KI arbeiten" : "View course: Working with AI",
    );
    expect(nextProof()).toHaveTextContent(
      locale === "de"
        ? "die Anmeldung ist hier nicht verfügbar"
        : "sign-in isn't available here",
    );
    expect(links[1]).toHaveAttribute("data-open-course-alternative");
    expect(links[1]).toHaveAttribute("href", `${prefix}/kurse/open-source/ai-native-operator/mindset/1`);
    // An open course of the same path comes before the open start.
    expect(links[1]).toHaveAccessibleName(
      locale === "de" ? "Kurs starten: The AI-Native Operator" : "Start course: The AI-Native Operator",
    );
    expect(nextProof()).not.toHaveTextContent(OPEN_START.title);
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(url);
    expect(container.querySelector('[data-learning-goal="build"]')).toHaveAttribute("aria-pressed", "true");
  });

  it("honors a selected goal even when the learner explicitly chooses the default", () => {
    render(<LearningAtlas access={getCourseAccess(false)} openStart={OPEN_START} />);
    fireEvent.click(screen.getByRole("button", { name: "Ich nutze KI im Job" }));
    expect(nextLinks()[0]).toHaveAttribute("href", "/ki-fuehrerschein");
    expect(nextLinks()[1]).toHaveAttribute("data-open-course-alternative");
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
      expect(nextLinks()[0]).toHaveAttribute("href", prefix + href);
      expect(container.querySelector(`[data-learning-goal="${goal}"]`)).toHaveAttribute("aria-pressed", "true");
      expect(window.location.search).toBe(`?goal=${goal}`);
      unmount();
    }
  });

  it("keeps an unavailable course selected by real progress instead of replacing it", () => {
    storeMock.getCompletedLessonsCount.mockImplementation((slug) => slug === "ki-und-gesellschaft" ? 3 : 0);
    storeMock.isCertificateEligible.mockImplementation((slug) => slug === "ki-fuehrerschein");
    render(<LearningAtlas access={getCourseAccess(false)} />);
    expect(nextLinks()[0]).toHaveAttribute("href", "/ki-und-gesellschaft");
    expect(nextLinks()[0]).toHaveAccessibleName(/: KI und Gesellschaft$/);
  });

  it("drops a prior progress recommendation when the subscribed owner snapshot resets", () => {
    storeMock.getCompletedLessonsCount.mockImplementation((slug) => slug === "ki-und-gesellschaft" ? 3 : 0);
    storeMock.isCertificateEligible.mockImplementation((slug) => slug === "ki-fuehrerschein");
    render(<LearningAtlas access={getCourseAccess(false)} />);
    expect(nextLinks()[0]).toHaveAttribute("href", "/ki-und-gesellschaft");
    act(() => {
      storeMock.getCompletedLessonsCount.mockReturnValue(0);
      storeMock.isCertificateEligible.mockReturnValue(false);
      storeMock.subscribe.mock.calls.at(-1)?.[0](storeMock.progressState.current);
    });
    expect(nextLinks()).toHaveLength(1);
    expect(nextLinks()[0]).toHaveAttribute("href", "/ki-fuehrerschein");
  });

  it.each([
    ["de", "Du brauchst dafür ein kostenloses Konto.", "/ki-fuehrerschein/kurs"],
    ["en", "You need a free account for it.", "/en/ki-fuehrerschein/kurs"],
  ] as const)("states the account requirement before the start link in %s", (locale, words, href) => {
    render(<LearningAtlas locale={locale} access={getCourseAccess(true)} />);
    expect(nextLinks()).toHaveLength(1);
    const action = nextLinks()[0] as HTMLElement;
    expect(action).toHaveAttribute("href", href);
    const statement = within(nextProof()).getByText(words, { exact: false });
    expect(
      statement.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("keeps server-rendered discovery independent of browser auth cookies", () => {
    const access = getCourseAccess(true);
    document.cookie = "access-test-owner=anonymous; path=/";
    const anonymous = renderToString(<LearningAtlas access={access} />);
    document.cookie = "access-test-owner=account; path=/";
    expect(renderToString(<LearningAtlas access={access} />)).toBe(anonymous);
    document.cookie = "access-test-owner=; Max-Age=0; path=/";
  });

  it("starts with four toggle buttons and one course that fits", () => {
    render(<LearningAtlas access={getCourseAccess(true)} />);

    const goals = screen.getByRole("group", { name: "Lernziel auswählen" });
    const buttons = within(goals).getAllByRole("button");
    expect(buttons).toHaveLength(4);
    for (const button of buttons) {
      expect(button).toHaveClass("min-h-12");
      expect(button.className).toContain("focus-visible:outline-3");
    }
    const pressed = within(goals).getByRole("button", { name: "Ich nutze KI im Job" });
    expect(pressed).toHaveAttribute("aria-pressed", "true");
    // The state shows as a filled ring and a bold label, never by colour alone.
    expect(pressed).toHaveClass("font-bold");
    expect(pressed.querySelectorAll("[aria-hidden='true'] > span")).toHaveLength(1);
    const open = within(goals).getByRole("button", { name: "Ich baue mit KI" });
    expect(open).toHaveAttribute("aria-pressed", "false");
    expect(open).not.toHaveClass("font-bold");
    expect(open.querySelectorAll("[aria-hidden='true'] > span")).toHaveLength(0);

    expect(within(nextProof()).getByRole("heading", { level: 3, name: "KI-Führerschein" })).toBeInTheDocument();
    expect(
      within(nextProof()).getByRole("link", { name: "Kurs starten: KI-Führerschein" }),
    ).toHaveAttribute("href", "/ki-fuehrerschein/kurs");
    expect(
      within(nextProof()).getByText(COURSE_PROMISES.de["ki-fuehrerschein"] as string),
    ).toBeInTheDocument();
    expect(nextProof()).toHaveAttribute("aria-live", "polite");

    const path = screen.getByTestId("selected-path-sequence");
    expect(
      Array.from(path.querySelectorAll("li"), (item) => item.getAttribute("data-state")),
    ).toEqual(["current", "future", "future", "future"]);
    expect(within(path).getByRole("link", { name: "KI-Führerschein" })).toHaveAttribute("aria-current", "step");
    expect(screen.queryByText(/XP|Serie/)).not.toBeInTheDocument();
  });

  it("changes the path with the buttons and persists the goal in the URL", () => {
    render(<LearningAtlas access={getCourseAccess(true)} />);
    fireEvent.click(screen.getByRole("button", { name: "Ich baue mit KI" }));

    expect(window.location.search).toBe("?goal=build");
    expect(screen.getByRole("button", { name: "Ich baue mit KI" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Ich nutze KI im Job" })).toHaveAttribute("aria-pressed", "false");
    expect(
      within(screen.getByTestId("selected-path-sequence"))
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Mit KI arbeiten", "The AI-Native Operator"]);
    expect(
      within(nextProof()).getByRole("link", { name: "Kurs starten: Mit KI arbeiten" }),
    ).toHaveAttribute("href", "/ai-native/kurs");
  });

  it("restores a safe goal query and localizes every route in English", () => {
    window.history.replaceState({}, "", "/en/kurse?goal=data");
    const { container } = render(<LearningAtlas locale="en" access={getCourseAccess(true)} />);

    expect(screen.getByRole("button", { name: "I work with data" })).toHaveAttribute("aria-pressed", "true");
    expect(
      within(nextProof()).getByRole("link", { name: "Start course: Data Engineering Fundamentals" }),
    ).toHaveAttribute("href", "/en/kurse/open-source/data-engineering-fundamentals/home");

    for (const course of COURSE_CATALOG) {
      const entry = row(container, course.slug);
      expect(entry.querySelector(`a[href="/en${course.href}"]`)).not.toBeNull();
      expect(entry.querySelector(`a[href="/en${course.startHref}"]`)).not.toBeNull();
    }
  });

  it("uses progress to advance the default path", () => {
    storeMock.getCompletedLessonsCount.mockImplementation((slug) =>
      slug === "ki-fuehrerschein" ? 18 : slug === "ki-und-gesellschaft" ? 3 : 0,
    );
    storeMock.isCertificateEligible.mockImplementation((slug) => slug === "ki-fuehrerschein");

    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    expect(
      within(nextProof()).getByRole("link", { name: "Weiterlernen: KI und Gesellschaft" }),
    ).toBeInTheDocument();
    const finished = row(container, "ki-fuehrerschein");
    expect(finished).toHaveAttribute("data-course-status", "complete");
    expect(finished).toHaveTextContent("Abgeschlossen");
    expect(within(finished).getByRole("link", { name: "Abschluss ansehen: KI-Führerschein" })).toBeInTheDocument();
    const started = row(container, "ki-und-gesellschaft");
    expect(started).toHaveAttribute("data-course-status", "started");
    expect(started).toHaveTextContent("Begonnen");
    const first = screen.getByTestId("selected-path-sequence").querySelector("li");
    expect(first).toHaveAttribute("data-state", "past");
    expect(first).toHaveTextContent("KI-Führerschein (abgeschlossen)");
    // Progress drives the page, but its numbers live in the account.
    expect(container.querySelectorAll('[role="progressbar"]')).toHaveLength(0);
  });

  it("says so when every course of the path is completed", () => {
    storeMock.isCertificateEligible.mockReturnValue(true);
    render(<LearningAtlas access={getCourseAccess(true)} />);
    expect(nextProof()).toHaveTextContent("Diese Kurse hast du alle abgeschlossen");
    expect(within(nextProof()).getByRole("link", { name: "Abschluss ansehen: Mit KI arbeiten" })).toBeInTheDocument();
  });
});

describe("LearningAtlas course list", () => {
  it("lists every course with its page, its start and its facts in words", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);
    const list = screen.getByRole("region", { name: "Alle Kurse" });
    expect(list.querySelectorAll("[data-course-slug]")).toHaveLength(8);

    const words: Readonly<Record<string, string>> = {
      "ki-fuehrerschein": "Etwa 45 Minuten, für den Einstieg",
      "ki-und-gesellschaft": "Etwa 40 Minuten, für den Einstieg",
      "eu-ai-act-kurs": "Etwa 1 Stunde, mittleres Niveau",
      "ai-native": "Etwa 70 Minuten, mittleres Niveau",
      "data-engineering-fundamentals": "Etwa 90 Minuten, mittleres Niveau",
      "data-infrastructure": "Etwa 3 Stunden, für Fortgeschrittene",
      "data-science": "Etwa 2 Stunden, mittleres Niveau",
      "ai-native-operator": "Etwa 4 Stunden, für Fortgeschrittene",
    };
    for (const course of COURSE_CATALOG) {
      const entry = row(container, course.slug);
      const title = within(entry).getByRole("heading", { level: 3, name: course.title });
      const page = within(title).getByRole("link");
      expect(page).toHaveAttribute("href", course.href);
      // The title link covers the whole entry; the action lies above it.
      expect(entry).toHaveClass("relative");
      expect(page).toHaveClass("after:absolute", "after:inset-0");
      const action = within(entry).getByRole("link", { name: `Kurs starten: ${course.title}` });
      expect(action).toHaveAttribute("href", course.startHref);
      expect(action).toHaveClass("relative", "z-10", "min-h-11");
      expect(entry).toHaveTextContent(COURSE_PROMISES.de[course.slug] as string);
      expect(entry.querySelector("[data-course-facts]")).toHaveTextContent(words[course.slug] as string);
    }
  });

  it("keeps the two groups with their anchors and orders the second from the fundamentals up", () => {
    render(<LearningAtlas access={getCourseAccess(true)} />);
    const slugs = (id: string) =>
      Array.from(
        (document.getElementById(id) as HTMLElement).querySelectorAll<HTMLElement>("[data-course-slug]"),
        (entry) => entry.dataset.courseSlug,
      );
    expect(slugs("lernpfad")).toEqual([
      "ki-fuehrerschein",
      "ki-und-gesellschaft",
      "eu-ai-act-kurs",
      "ai-native",
    ]);
    expect(slugs("tiefer-gehen")).toEqual([
      "data-engineering-fundamentals",
      "data-infrastructure",
      "data-science",
      "ai-native-operator",
    ]);
    expect(screen.getByRole("region", { name: "Grundlagenpfad" })).toHaveAttribute("id", "lernpfad");
    expect(screen.getByRole("region", { name: "Visuelles Lernen" })).toHaveAttribute("id", "tiefer-gehen");
    expect(screen.getByRole("heading", { level: 2, name: "Grundlagenpfad" })).toBeInTheDocument();
  });

  it.each([
    [true, "de", "Du brauchst dafür ein kostenloses Konto", "Du brauchst dafür kein Konto."],
    [true, "en", "You need a free account", "You don't need an account."],
    [false, "de", "die Anmeldung ist hier nicht verfügbar", "Du brauchst dafür kein Konto."],
    [false, "en", "sign-in isn't available here", "You don't need an account."],
  ] as const)("says once per group whether an account is needed (accounts %s, %s)", (ready, locale, foundation, open) => {
    const { container } = render(<LearningAtlas locale={locale} access={getCourseAccess(ready)} />);
    expect(container.querySelector("#lernpfad [data-group-access]")).toHaveTextContent(foundation);
    expect(container.querySelector("#tiefer-gehen [data-group-access]")).toHaveTextContent(open);
    expect(container.querySelectorAll("[data-course-access-label]")).toHaveLength(0);
    expect(row(container, "ai-native")).toHaveAttribute(
      "data-course-access",
      ready ? "account-required" : "unavailable",
    );
  });

  it("states the access per course when a group holds both kinds", () => {
    const access = { ...getCourseAccess(true), "ai-native": "open" as const };
    const { container } = render(<LearningAtlas access={access} />);
    expect(container.querySelector("#lernpfad [data-group-access]")).toBeNull();
    expect(row(container, "ai-native")).toHaveTextContent("Du brauchst kein Konto.");
    expect(row(container, "ki-fuehrerschein")).toHaveTextContent("Du brauchst dafür ein kostenloses Konto.");
  });

  it("never offers to start a course that is unavailable", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(false)} />);
    for (const entry of container.querySelectorAll<HTMLElement>("#lernpfad [data-course-slug]")) {
      expect(within(entry).queryByRole("link", { name: /^Kurs starten/ })).toBeNull();
      const links = within(entry).getAllByRole("link", { name: /^Kurs ansehen: / });
      expect(links).toHaveLength(1);
      expect(links[0]?.getAttribute("href")).toBe(
        COURSE_CATALOG.find((course) => course.slug === entry.dataset.courseSlug)?.href,
      );
    }
    expect(
      within(row(container, "data-infrastructure")).getByRole("link", { name: "Kurs starten: Data Infrastructure" }),
    ).toHaveAttribute(
      "href",
      "/kurse/open-source/data-infrastructure/kurs/mental-model",
    );
  });

  it("names the source, the pinned commit and the licence of the imported courses once", () => {
    // This line is the only place on the site that shows the repository and
    // the commit as page content, so it has to stay visible at every width.
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);
    const sources = container.querySelectorAll<HTMLElement>("[data-group-source]");
    expect(sources).toHaveLength(1);
    const source = sources[0] as HTMLElement;
    expect(source.closest("#tiefer-gehen")).not.toBeNull();
    expect(source.className).not.toMatch(/hidden|sr-only|font-mono/);
    expect(source).toHaveTextContent(
      "Der Quellcode dieser Kurse liegt auf GitHub (Stand 0e5dfd3) und steht unter der MIT-Lizenz.",
    );
    const root =
      "https://github.com/Mavengence/interactive-courses/tree/0e5dfd327ce44663696b52eb6643bab147947101";
    expect(within(source).getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", root);
    for (const course of COURSE_CATALOG.filter((candidate) => candidate.sourceHref)) {
      expect(course.sourceHref?.startsWith(`${root}/`), course.slug).toBe(true);
    }
    expect(within(source).getByRole("link", { name: "MIT-Lizenz" })).toHaveAttribute(
      "href",
      "/imported-courses/licenses/interactive-courses-MIT-LICENSE.txt",
    );
  });

  it("shows the drawn covers and the posters as decoration", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);
    // The catalogue's screenshots of the imported courses never render here.
    const covers = container.querySelectorAll('#lernpfad [data-course-thumb="picture"] img');
    expect(covers).toHaveLength(4);
    expect(container.querySelectorAll("#tiefer-gehen img")).toHaveLength(0);
    expect(
      Array.from(
        container.querySelectorAll<SVGElement>("#tiefer-gehen svg[data-poster]"),
        (svg) => svg.dataset.poster,
      ),
    ).toEqual(["bloom", "bloom", "bloom", "idea"]);
    for (const image of container.querySelectorAll("img")) {
      expect(decodeURIComponent(image.getAttribute("src") ?? "")).toMatch(
        /\/course-covers\/[a-z-]+-cover-v4\.webp/,
      );
      expect(image).toHaveAttribute("alt", "");
    }
    for (const picture of container.querySelectorAll("[data-course-thumb]")) {
      expect(picture).toHaveAttribute("aria-hidden", "true");
      expect(picture.closest("a, button")).toBeNull();
      expect(picture.querySelector("[data-poster-numeral-text]")).toBeNull();
    }
  });

  it("links a course to its demo only where a demo actually exists", () => {
    const { container } = render(<LearningAtlas access={getCourseAccess(true)} />);

    // The seven workshop demos practise for three of the eight courses. The
    // other rows leave the link out rather than borrow an unrelated demo.
    const withDemo = Array.from(
      container.querySelectorAll<HTMLElement>("[data-course-slug]"),
    ).filter((entry) => entry.querySelector('a[href^="/demos/"]') !== null);
    expect(withDemo.map((entry) => entry.dataset.courseSlug).sort()).toEqual([
      "ai-native",
      "data-engineering-fundamentals",
      "data-science",
    ]);
    expect(
      within(row(container, "ai-native")).getByRole("link", { name: "5 Demos ansehen" }),
    ).toHaveClass("min-h-11");
    expect(
      within(row(container, "data-science")).getByRole("link", { name: "Demo ansehen" }),
    ).toHaveAttribute("href", "/demos/ki-prognosen-einschaetzen?source=gallery");
  });
});
