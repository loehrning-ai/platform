import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

const { getRequestLocaleMock } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
}));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

vi.mock("next/link", () => ({
  default: ({
    prefetch,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    readonly prefetch?: boolean;
    readonly children?: ReactNode;
  }) => (
    <a {...props} data-prefetch={String(prefetch)}>
      {children}
    </a>
  ),
}));

import { Footer } from "./footer";

async function renderFooter(locale: "de" | "en" = "de") {
  getRequestLocaleMock.mockResolvedValueOnce(locale);
  render(await Footer());
}

describe("Footer locale and information architecture", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
  });

  it("renders the German task groups and unprefixed internal links", async () => {
    await renderFooter("de");

    expect(
      screen.getByRole("navigation", { name: "Navigation in der Fußzeile" }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["Tests", "Workshops und Apps", "Lernen", "Kontakt"]);
    expect(screen.getByRole("link", { name: "Alle Kurse" })).toHaveAttribute(
      "href",
      "/kurse",
    );
    expect(
      screen.getByRole("link", { name: "Alle acht Aufgaben" }),
    ).toHaveAttribute("href", "/tests");
    expect(screen.getByRole("link", { name: "So teste ich" })).toHaveAttribute(
      "href",
      "/so-teste-ich",
    );
    expect(screen.getByRole("link", { name: "Blog" })).toHaveAttribute(
      "href",
      "/blog",
    );
    expect(screen.getByRole("link", { name: "KI-Check" })).toHaveAttribute(
      "href",
      "/ki-check",
    );
    expect(screen.getByRole("link", { name: "Über mich" })).toHaveAttribute(
      "href",
      "/ueber-mich",
    );

    for (const link of document.querySelectorAll<HTMLAnchorElement>(
      "a[href^='/']",
    )) {
      expect(link.getAttribute("href")).not.toMatch(/^\/en(?:\/|$)/);
    }
  });

  it("renders reviewed English copy and preserves /en on every internal link", async () => {
    await renderFooter("en");

    expect(
      screen.getByRole("navigation", { name: "Footer navigation" }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["Tests", "Workshops and apps", "Learning", "Contact"]);
    expect(
      screen.queryByText(/Free courses, workshops, and open-source materials/),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All courses" })).toHaveAttribute(
      "href",
      "/en/kurse",
    );
    // The test pages exist in German only, and the link says so.
    expect(
      screen.getByRole("link", { name: "All eight tasks (German)" }),
    ).toHaveAttribute("href", "/en/tests");
    expect(screen.getByRole("link", { name: "AI check" })).toHaveAttribute(
      "href",
      "/en/ki-check",
    );

    for (const link of document.querySelectorAll<HTMLAnchorElement>(
      "a[href^='/']",
    )) {
      expect(link.getAttribute("href")).toMatch(/^\/en(?:\/|#|$)/);
    }
    expect(
      screen.queryByText("Datenstand", { exact: false }),
    ).not.toBeInTheDocument();
  });

  it("keeps legal destinations separate and localized", async () => {
    await renderFooter("en");
    const legal = screen.getByRole("navigation", { name: "Legal information" });

    expect(
      within(legal).getByRole("link", { name: "Legal notice" }),
    ).toHaveAttribute("href", "/en/impressum");
    expect(
      within(legal).getByRole("link", { name: "Privacy" }),
    ).toHaveAttribute("href", "/en/datenschutz");
    expect(
      within(legal).getByRole("link", { name: "Licence policy" }),
    ).toHaveAttribute("href", "/en/open-source/lizenzrichtlinie");
  });
});

describe("Footer semantics and stable public dates", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
  });

  it("renders semantic external links with visible labels and new-tab context", async () => {
    await renderFooter("en");

    const github = screen.getByRole("link", {
      name: "GitHub (opens in a new tab)",
    });
    const linkedIn = screen.getByRole("link", {
      name: "LinkedIn (opens in a new tab)",
    });
    expect(github).toHaveAttribute("href", "https://github.com/loehrning-ai");
    expect(linkedIn).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/tim-loehr-821ba8188/",
    );
    for (const link of [github, linkedIn]) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      expect(link.className).toContain("min-h-11");
    }
  });

  it("mirrors the header's task groups and never heads a group with its only link", async () => {
    await renderFooter("de");

    const nav = screen.getByRole("navigation", {
      name: "Navigation in der Fußzeile",
    });
    for (const section of nav.querySelectorAll("section")) {
      const heading = section.querySelector("h2")?.textContent;
      const links = Array.from(section.querySelectorAll("a")).map(
        (link) => link.textContent,
      );
      expect(links.length).toBeGreaterThan(1);
      expect(links[0]).not.toBe(heading);
    }
  });

  it("sits on the same page column as the header", async () => {
    await renderFooter("de");

    const inner = document.querySelector("footer > div");
    expect(inner).toHaveClass("max-w-[80rem]", "px-5", "sm:px-8", "lg:px-12");
  });

  it("sets the wordmark in ink with the .ai in the accent", async () => {
    await renderFooter("de");

    const home = screen.getByRole("link", { name: "loehrning.ai - Startseite" });
    expect(home).toHaveTextContent(/^loehrning\.ai$/);
    expect(home).toHaveClass("font-headline", "text-foreground");
    const suffix = home.querySelector("span");
    expect(suffix).toHaveTextContent(".ai");
    expect(suffix).toHaveClass("text-brand-orange");
  });

  it("continues the page's own ground and is never black or graphit", async () => {
    await renderFooter("de");

    const footer = document.querySelector("footer");
    expect(footer).toHaveClass("bg-background", "text-foreground", "border-t");
    expect(footer?.innerHTML).not.toMatch(/text-\[(?:9|10|11)px\]/);
    expect(footer?.outerHTML).not.toMatch(
      /\bbg-(?:foreground|black|graphit|dark-bg|neutral-9\d\d|zinc-9\d\d|stone-9\d\d)\b|#141414|#111111|#1a1a1a/,
    );
    // Column heads are plain words, not small capitals.
    for (const heading of footer?.querySelectorAll("h2") ?? []) {
      expect(heading).toHaveClass("text-base", "font-bold");
      expect(heading).not.toHaveClass("uppercase");
    }
  });

  it("derives the copyright year from reviewed content instead of the wall clock", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2042-01-01T00:00:00.000Z"));
    try {
      await renderFooter("de");
      expect(screen.getByTestId("footer-copyright")).toHaveTextContent(
        "© 2026 loehrning.ai · Tim Löhr",
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("marks the reviewed update date as machine-readable in both locales", async () => {
    await renderFooter("en");
    const pill = screen.getByTestId("footer-data-pill");

    expect(pill).toHaveTextContent("Content date: Q3 2026");
    // One date line: no second "Updated" date beside it.
    expect(pill).not.toHaveTextContent(/Updated/);
    expect(within(pill).getByText("Q3 2026")).toHaveAttribute(
      "datetime",
      expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    );
  });

  it("disables below-the-fold prefetch for every internal destination", async () => {
    await renderFooter("de");

    for (const link of document.querySelectorAll("a[href^='/']")) {
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
  });
});

describe("Footer link disclosure below lg", () => {
  beforeEach(() => {
    getRequestLocaleMock.mockReset();
  });

  it("collapses the four link columns into a disclosure that starts closed", async () => {
    await renderFooter("de");

    const disclosure = screen.getByTestId("footer-group-disclosure");
    expect(disclosure.tagName).toBe("DETAILS");
    // Closed markup is what the first paint of a phone gets. An `open`
    // attribute here would restore the roughly 450px column stack the
    // disclosure exists to remove.
    expect(disclosure).not.toHaveAttribute("open");

    const summary = disclosure.querySelector("summary");
    expect(summary).not.toBeNull();
    expect(summary?.parentElement).toBe(disclosure);
    expect(summary).toHaveTextContent("Alle Bereiche");
    // The summary is the only way into the columns on a phone: 44px floor,
    // and a label at 14px (the text-label token, 0.875rem) rather than
    // anything below the 12px typography floor.
    expect(summary?.className).toContain("min-h-11");
    expect(summary?.className).toContain("text-label");

    const indicator = summary?.querySelector("[aria-hidden='true']");
    expect(indicator).toHaveTextContent("+");
  });

  it("labels the disclosure in reviewed English copy", async () => {
    await renderFooter("en");

    const disclosure = screen.getByTestId("footer-group-disclosure");
    expect(disclosure.querySelector("summary")).toHaveTextContent(
      "All sections",
    );
  });

  it("keeps every column destination inside the disclosure and the legal row outside it", async () => {
    await renderFooter("de");

    const disclosure = screen.getByTestId("footer-group-disclosure");
    for (const name of [
      "Alle acht Aufgaben",
      "So teste ich",
      "Workshops",
      "Apps",
      "Alle Kurse",
      "KI-Check",
      "Lernbücher",
      "Praxisbeispiele",
      "Blog",
      "Über mich",
      "Schreib mir",
      "Hilfe",
    ]) {
      expect(disclosure).toContainElement(screen.getByRole("link", { name }));
    }
    for (const heading of screen.getAllByRole("heading", { level: 2 })) {
      expect(disclosure).toContainElement(heading);
    }

    // Legal reachability never depends on opening anything.
    const legal = screen.getByRole("navigation", {
      name: "Rechtliche Informationen",
    });
    expect(disclosure).not.toContainElement(legal);
    for (const name of ["Impressum", "Datenschutz", "Lizenzrichtlinie"]) {
      expect(disclosure).not.toContainElement(
        screen.getByRole("link", { name }),
      );
    }
    expect(disclosure).not.toContainElement(
      screen.getByTestId("footer-copyright"),
    );
  });

  it("hands the desktop grid back unchanged from lg", async () => {
    await renderFooter("de");

    const disclosure = screen.getByTestId("footer-group-disclosure");
    // ::details-content is the only handle CSS has on a closed <details>.
    // Lifting the user-agent content-visibility there is what makes the grid
    // render at lg exactly as it did before the wrapper existed.
    expect(disclosure.className).toContain(
      "lg:[&::details-content]:[content-visibility:visible]",
    );
    expect(disclosure.className).toContain(
      "lg:[&::details-content]:[block-size:auto]",
    );

    // The summary disappears at lg only where that same pseudo-element is
    // supported. Without the @supports guard an older engine would hide the
    // summary and leave the columns unreachable.
    const summary = disclosure.querySelector("summary");
    expect(summary?.className).toContain(
      "lg:supports-[selector(::details-content)]:hidden",
    );

    const grid = disclosure.querySelector("summary + div");
    expect(grid?.className).toContain("grid-cols-2");
    expect(grid?.className).toContain("md:grid-cols-4");
    // Open-state breathing room below lg only; desktop spacing is untouched.
    expect(grid?.className).toContain("lg:pt-0");
  });

  it("sets the wordmark and two profile squares on one phone row and restores the column from sm", async () => {
    await renderFooter("de");

    const brandColumn = screen
      .getByRole("link", { name: "loehrning.ai - Startseite" })
      .closest("div");
    expect(brandColumn).toHaveClass(
      "flex",
      "items-center",
      "justify-between",
      "sm:block",
    );

    for (const name of [
      "GitHub (öffnet in einem neuen Tab)",
      "LinkedIn (öffnet in einem neuen Tab)",
    ]) {
      const link = screen.getByRole("link", { name });
      expect(brandColumn as HTMLElement).toContainElement(link);
      // A 44px square below sm; the visible word returns from sm, and the
      // accessible name never depends on it.
      expect(link.className).toContain("min-h-11");
      expect(link.className).toContain("min-w-11");
      expect(link.className).toContain("sm:px-3");
      const word = Array.from(link.querySelectorAll("span")).find(
        (span) => !span.classList.contains("sr-only"),
      );
      expect(word).toHaveClass("hidden", "sm:inline");
    }
  });

  it("keeps the phone caption to the holder and one date, and restores the domain from sm", async () => {
    await renderFooter("de");

    const copyright = screen.getByTestId("footer-copyright");
    const pill = screen.getByTestId("footer-data-pill");
    const caption = copyright.parentElement as HTMLElement;
    expect(caption).toContainElement(pill);
    expect(caption).toHaveClass("flex-wrap", "sm:flex-col", "md:flex-row");
    // The pill's own box only exists from sm; below it the content date joins
    // the copyright's line.
    expect(pill).toHaveClass("contents", "sm:flex");

    // Below sm the caption reads "© 2026 Tim Löhr  Datenstand: Q3 2026": the
    // domain repeats the wordmark. One date line at every width.
    const domain = within(copyright).getByText("loehrning.ai").parentElement;
    expect(domain).toHaveClass("hidden", "sm:inline");
    expect(pill).not.toHaveTextContent(/Aktualisiert|\d{4}-\d{2}-\d{2}/);

    // "Q3 2026" is a label in the site face; mono would widen its space.
    const stand = within(pill).getByText("Q3 2026");
    expect(stand).not.toHaveClass("font-ui-mono");
  });

  it("sizes the wordmark like the header's", async () => {
    await renderFooter("de");

    const home = screen.getByRole("link", { name: "loehrning.ai - Startseite" });
    expect(home).toHaveClass("text-[1.375rem]", "sm:text-[1.625rem]");
  });

  it("opens and closes without any JavaScript in the footer", () => {
    const source = readFileSync(join(__dirname, "footer.tsx"), "utf8");

    expect(source).toMatch(/<details\b/);
    expect(source).toMatch(/<summary\b/);
    expect(source).not.toMatch(/["']use client["']/);
    expect(source).not.toMatch(/\buseState\b|\buseEffect\b|\buseRef\b/);
    expect(source).not.toMatch(/\son[A-Z][A-Za-z]*=/);
  });
});
