import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticleToc } from "./article-toc";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const ITEMS = [
  { id: "one", label: "One" },
  { id: "two", label: "Two", children: [{ id: "two-a", label: "A. First group" }] },
  { id: "three", label: "Three" },
];

function placeAt(tops: Record<string, number>) {
  for (const [id, top] of Object.entries(tops)) {
    vi.spyOn(
      document.getElementById(id)!,
      "getBoundingClientRect",
    ).mockReturnValue({ top } as DOMRect);
  }
}

function renderToc() {
  render(
    <>
      <ArticleToc label="Contents" items={ITEMS} />
      <section id="one" />
      <section id="two" />
      <h4 id="two-a">First group</h4>
      <section id="three" />
    </>,
  );
}

describe("ArticleToc", () => {
  it("links every section and group with an ordinary fragment link", () => {
    renderToc();
    const nav = screen.getByRole("navigation", { name: "Contents" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["#one", "#two", "#two-a", "#three"]);
  });

  it("marks only the part on screen with aria-current", () => {
    renderToc();
    placeAt({ one: 900, two: 1800, "two-a": 2000, three: 3000 });
    act(() => void window.dispatchEvent(new Event("scroll")));
    expect(document.querySelector("[aria-current]")).toBeNull();

    placeAt({ one: -900, two: 90, "two-a": 300, three: 1300 });
    act(() => void window.dispatchEvent(new Event("scroll")));
    expect(screen.getByRole("link", { name: "Two" })).toHaveAttribute(
      "aria-current",
      "location",
    );

    placeAt({ one: -1200, two: -300, "two-a": 10, three: 900 });
    act(() => void window.dispatchEvent(new Event("scroll")));
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "A. First group" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });
});
