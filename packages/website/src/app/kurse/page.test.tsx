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

// The board draws on a canvas, which jsdom does not have.
vi.mock("@/features/courses/ai-native-firma/stage/slip-stage", () => ({
  SlipStage: ({ alt }: { readonly alt: string }) => <div role="img" aria-label={alt} />,
}));

import KursePage from "./page";
import { COURSE, DECK } from "@/features/courses/ai-native-firma/program";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { localizeCatalog } from "@/features/courses/catalog/catalog-copy";
import { COURSE_HUB_COPY } from "@/features/courses/catalog/course-hub-copy";
import { courseGroupFor } from "@/features/courses/catalog/tracks";

const hrefs = (container: HTMLElement) =>
  [...container.querySelectorAll("a")].map((link) => link.getAttribute("href"));

describe("course overview", () => {
  beforeEach(() => {
    localeState.value = "de";
    runtime.account = true;
  });

  it("has one h1 and leads to the course and the presentation", async () => {
    render(await KursePage());
    const copy = COURSE_HUB_COPY.de;

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: copy.heading })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: copy.action })).toHaveAttribute("href", COURSE.href);
    expect(screen.getByRole("link", { name: copy.deckAction })).toHaveAttribute("href", DECK.href);
  });

  it("lists the four foundation courses in the open and the technical ones behind them", async () => {
    render(await KursePage());
    const alone = screen.getByRole("region", { name: COURSE_HUB_COPY.de.aloneHeading });
    const [foundation, technical] = within(alone).getAllByRole("list", { hidden: true });
    const coursesOf = (group: string) =>
      localizeCatalog(COURSE_CATALOG, "de")
        .filter((course) => courseGroupFor(course.slug) === group)
        .map((course) => course.href);

    expect(coursesOf("spine")).toHaveLength(4);
    expect(hrefs(foundation!)).toEqual(coursesOf("spine"));
    expect(foundation!.closest("details")).toBeNull();
    expect(hrefs(technical!)).toEqual(coursesOf("deeper"));
    expect(technical!.closest("details")).not.toHaveAttribute("open");
  });

  it.each([true, false])("says that sign-in is missing only where it is (accounts: %s)", async (account) => {
    runtime.account = account;
    render(await KursePage());

    expect(screen.queryAllByText(new RegExp(COURSE_HUB_COPY.de.aloneUnavailable))).toHaveLength(account ? 0 : 1);
  });

  it("keeps every link of the English page under /en", async () => {
    localeState.value = "en";
    const { container } = render(await KursePage());

    expect(screen.getByRole("heading", { level: 1, name: COURSE_HUB_COPY.en.heading })).toBeInTheDocument();
    expect(hrefs(container)).toHaveLength(2 + COURSE_CATALOG.length);
    for (const href of hrefs(container)) expect(href).toMatch(/^\/en\//);
  });
});
