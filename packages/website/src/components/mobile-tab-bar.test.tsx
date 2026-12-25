import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

const { getRequestLocaleMock, cookieState } = vi.hoisted(() => ({
  getRequestLocaleMock: vi.fn(),
  cookieState: { names: [] as string[] },
}));

const pathnameState = vi.hoisted(() => ({ value: "/" as string | null }));

vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: getRequestLocaleMock,
}));

// The cookie store stays mocked even though the bar no longer reads it. It is
// the live half of the cache-variance guard below: put a session cookie in the
// request, and every destination must still be the signed-out one.
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => cookieState.names.map((name) => ({ name, value: "x" })),
  }),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameState.value,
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

import { MobileTabBar, buildMobileTabs } from "./mobile-tab-bar";
import { isActiveTab } from "./mobile-tab-bar-links";
import {
  ACCOUNT_ROUTES,
  LAB_ROUTES,
  LEARNING_ROUTES,
  WORKSHOP_ROUTES,
} from "@/lib/navigation/site-sections";

const SESSION_COOKIE = "sb-abcdefghijklmnopqrst-auth-token";

async function renderTabBar({
  locale = "de",
  cookieNames = [] as readonly string[],
  pathname = "/" as string | null,
}: {
  readonly locale?: "de" | "en";
  readonly cookieNames?: readonly string[];
  readonly pathname?: string | null;
} = {}) {
  getRequestLocaleMock.mockResolvedValueOnce(locale);
  cookieState.names = [...cookieNames];
  pathnameState.value = pathname;
  render(await MobileTabBar());
}

function tabBar(): HTMLElement {
  const bar = document.querySelector<HTMLElement>("[data-mobile-tab-bar]");
  expect(bar).not.toBeNull();
  return bar as HTMLElement;
}

beforeEach(() => {
  getRequestLocaleMock.mockReset();
  cookieState.names = [];
  pathnameState.value = "/";
});

afterEach(() => {
  cleanup();
});

describe("mobile tab bar destinations and copy", () => {
  it("renders five German tabs on unprefixed destinations for a signed-out visitor", async () => {
    await renderTabBar({ locale: "de" });

    const bar = screen.getByRole("navigation", { name: "Schnellnavigation" });
    const links = within(bar).getAllByRole("link");

    // The three middle tabs are places the header names with the same words.
    expect(links.map((link) => link.textContent)).toEqual([
      "Start",
      "Tests",
      "Workshops",
      "Lernen",
      "Konto",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/",
      "/tests",
      "/workshops",
      "/kurse",
      "/konto",
    ]);
  });

  it("renders reviewed English copy and keeps every destination under /en", async () => {
    await renderTabBar({ locale: "en" });

    const bar = screen.getByRole("navigation", { name: "Quick navigation" });
    const links = within(bar).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "Home",
      "Tests",
      "Workshops",
      "Learning",
      "Account",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/en",
      "/en/tests",
      "/en/workshops",
      "/en/kurse",
      "/en/konto",
    ]);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^\/en(?:\/|#|$)/);
    }
  });

  it("carries an accessible name distinct from the site navigation", async () => {
    await renderTabBar({ locale: "de" });

    expect(
      screen.queryByRole("navigation", { name: "Hauptnavigation" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Schnellnavigation" }),
    ).toBe(tabBar());
  });

  it("lands every tab on a page of its own, never on an anchor", async () => {
    // `/konto#werkzeuge` was an earlier signed-in destination and no element
    // on the account page carries that id, so it resolved to the top of
    // `/konto` - the Konto tab's own destination.
    await renderTabBar({ locale: "de" });

    for (const link of within(tabBar()).getAllByRole("link")) {
      expect(link.getAttribute("href")).not.toContain("#");
    }
  });
});

describe("mobile tab bar cache variance", () => {
  // Public documents carry `public, max-age=3600, s-maxage=3600` from
  // `src/proxy.ts` without `Vary: Cookie`, and this bar is in every one of
  // them. Anything here that varies by cookie makes one shared-cache entry
  // serve either audience the other's variant.
  const VARIANCE_COOKIES = [
    SESSION_COOKIE,
    `${SESSION_COOKIE}.0`,
    `${SESSION_COOKIE}.1`,
    `${SESSION_COOKIE}-code-verifier`,
    "loehrning-locale",
  ];

  it("renders the same German destinations with a session cookie present", async () => {
    await renderTabBar({ locale: "de", cookieNames: VARIANCE_COOKIES });

    const links = within(tabBar()).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/",
      "/tests",
      "/workshops",
      "/kurse",
      "/konto",
    ]);
  });

  it("renders the same English destinations with a session cookie present", async () => {
    await renderTabBar({ locale: "en", cookieNames: VARIANCE_COOKIES });

    const links = within(tabBar()).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/en",
      "/en/tests",
      "/en/workshops",
      "/en/kurse",
      "/en/konto",
    ]);
  });

  it("reads no cookie at all, so the cached document cannot fragment", () => {
    // The behavioural guards above only catch a cookie that changes an href.
    // A cookie read that merely personalizes an attribute or a label would
    // fragment the same cached document just as badly, so the source itself is
    // pinned: `Vary: Cookie` belongs to route-level auth and protected paths,
    // never to a public document.
    const code = readFileSync(join(__dirname, "mobile-tab-bar.tsx"), "utf8")
      // Comments are stripped so the rule can be explained in the file it
      // governs without the explanation tripping the rule.
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");

    expect(code).not.toContain("next/headers");
    expect(code).not.toMatch(/\bcookies\s*\(/);
  });
});

describe("mobile tab bar active state", () => {
  it("marks exactly one tab as the current page inside a course tree", async () => {
    await renderTabBar({
      locale: "de",
      pathname: "/kurse/open-source/data-infrastructure",
    });

    const current = within(tabBar()).getAllByRole("link", { current: "page" });
    expect(current.map((link) => link.textContent)).toEqual(["Lernen"]);
    // The active tab is a scene-line rule plus weight, so the state is not
    // carried by colour alone and the persistent chrome spends no Mennige.
    expect(current[0]).toHaveClass("border-scene-line", "font-bold");
    expect(current[0]).toHaveAttribute("aria-current", "page");
    expect(current[0]).not.toHaveClass("border-foreground");
    expect(current[0].className).not.toContain("brand-orange");
  });

  it("resolves the locale prefix before deciding the active tab", async () => {
    await renderTabBar({ locale: "en", pathname: "/en/konto" });

    const current = within(tabBar()).getAllByRole("link", { current: "page" });
    expect(current.map((link) => link.textContent)).toEqual(["Account"]);
  });

  it("keeps the Konto tab alone on the account page", async () => {
    await renderTabBar({
      locale: "de",
      pathname: "/konto",
    });

    const current = within(tabBar()).getAllByRole("link", { current: "page" });
    expect(current.map((link) => link.textContent)).toEqual(["Konto"]);
  });

  it("matches the start tab exactly and never as a prefix", () => {
    expect(isActiveTab(["/"], "/")).toBe(true);
    expect(isActiveTab(["/"], "/en")).toBe(true);
    expect(isActiveTab(["/"], "/kurse")).toBe(false);
    expect(isActiveTab(["/kurse"], "/kurse")).toBe(true);
    expect(isActiveTab(["/kurse"], "/kurse/open-source")).toBe(true);
    expect(isActiveTab(["/kurse"], "/kursebesteller")).toBe(false);
    expect(isActiveTab(["/kurse", "/demos"], "/en/demos/ki-prognosen-einschaetzen")).toBe(true);
    expect(isActiveTab(["/kurse", "/demos"], "/demosammlung")).toBe(false);
  });

  // Each row: a route a reader lands on, and the one tab that has to say so.
  const SECTION_CASES = [
    ["/", "Start"],
    ["/en", "Home"],
    ["/tests", "Tests"],
    ["/tests/fahrplan", "Tests"],
    ["/so-teste-ich", "Tests"],
    ["/en/tests/mail", "Tests"],
    ["/kurse", "Lernen"],
    ["/kurse/open-source/data-infrastructure/kurs/mental-model", "Lernen"],
    ["/ki-fuehrerschein", "Lernen"],
    ["/ki-fuehrerschein/kurs", "Lernen"],
    ["/eu-ai-act-kurs", "Lernen"],
    ["/ki-und-gesellschaft", "Lernen"],
    ["/ai-native/kurs", "Lernen"],
    ["/buecher/ki-landschaft", "Lernen"],
    ["/ki-check", "Lernen"],
    ["/en/kurse", "Learning"],
    ["/workshops", "Workshops"],
    ["/workshops/esg-berichte-mit-ki", "Workshops"],
    ["/en/workshops", "Workshops"],
    ["/demos", "Lernen"],
    ["/demos/ki-prognosen-einschaetzen", "Lernen"],
    ["/en/demos/esg-berichte-mit-ki", "Learning"],
    ["/blog", "Lernen"],
    ["/konto", "Konto"],
    ["/login", "Konto"],
  ] as const;

  for (const [pathname, label] of SECTION_CASES) {
    it(`marks ${label} and only ${label} on ${pathname}`, async () => {
      await renderTabBar({
        locale: pathname.startsWith("/en") ? "en" : "de",
        pathname,
      });

      const current = within(tabBar()).getAllByRole("link", {
        current: "page",
      });
      expect(current.map((link) => link.textContent)).toEqual([label]);
      expect(
        tabBar().querySelectorAll('[data-active="true"]'),
      ).toHaveLength(1);
    });
  }

  it("marks no tab on pages outside the five sections", async () => {
    for (const pathname of ["/open-source", "/ueber-mich", "/impressum", "/hilfe"]) {
      await renderTabBar({ locale: "de", pathname });
      expect(
        within(tabBar()).queryAllByRole("link", { current: "page" }),
        pathname,
      ).toHaveLength(0);
      cleanup();
    }
  });

  it("derives every section from the table the header menus use, with no path in two tabs", () => {
    const tabs = buildMobileTabs("de");
    const byId = Object.fromEntries(tabs.map((tab) => [tab.id, tab]));

    // Lernen is exactly the header's Lernen menu, so the tab bar, the header
    // and the menu sheet group every page the same way.
    expect(byId.tests.matchPaths).toEqual([...LAB_ROUTES]);
    expect(byId.workshops.matchPaths).toEqual([...WORKSHOP_ROUTES]);
    expect(byId.lernen.matchPaths).toEqual([...LEARNING_ROUTES]);
    expect(byId.konto.matchPaths).toEqual([...ACCOUNT_ROUTES]);
    for (const route of [
      ...LAB_ROUTES,
      ...WORKSHOP_ROUTES,
      ...LEARNING_ROUTES,
    ]) {
      expect(
        tabs.filter((tab) => isActiveTab(tab.matchPaths, route)),
        route,
      ).toHaveLength(1);
    }

    // Every section path, and a page below it, resolves to exactly one tab.
    for (const tab of tabs) {
      for (const route of tab.matchPaths) {
        for (const pathname of [route, `${route}/unterseite`]) {
          if (route === "/" && pathname !== "/") continue;
          const owners = tabs
            .filter((candidate) =>
              isActiveTab(candidate.matchPaths, pathname),
            )
            .map((candidate) => candidate.id);
          expect(owners, pathname).toEqual([tab.id]);
        }
      }
    }
  });

  it("marks no tab when the router has no pathname yet", async () => {
    await renderTabBar({ locale: "de", pathname: null });

    expect(
      within(tabBar()).queryAllByRole("link", { current: "page" }),
    ).toHaveLength(0);
  });
});

describe("mobile tab bar shell contract", () => {
  it("hides itself from lg upwards and in both forms of reader focus mode", async () => {
    await renderTabBar({ locale: "de" });
    const className = tabBar().className;

    expect(className).toContain("lg:hidden");
    expect(className).toContain("[:root[data-reader=focus]_&]:hidden");
    expect(className).toContain("[body:has([data-reader=focus])_&]:hidden");
  });

  it("pads itself with the device insets and takes its height from the token", async () => {
    await renderTabBar({ locale: "de" });
    const bar = tabBar();

    expect(bar.className).toContain("pb-safe");
    expect(bar.className).toContain("px-safe");
    expect(bar.className).toContain("fixed inset-x-0 bottom-0 z-40");
    expect(bar.querySelector("[data-mobile-tab-row]")?.className).toContain(
      "h-[var(--tabbar-h)]",
    );
  });

  it("draws its hairline inside the band, so it is exactly the reserved height", async () => {
    await renderTabBar({ locale: "de" });
    const className = tabBar().className;

    // A border-t would add 1px on top of --tabbar-h and cover the last pixel
    // of every page, which reserves only --tabbar-band-h.
    expect(className).not.toMatch(/\bborder-t\b/);
    expect(className).toContain("shadow-[inset_0_1px_0_var(--color-hairline)]");
  });

  it("fades behind the open menu sheet, where it is inert", async () => {
    await renderTabBar({ locale: "de" });
    // The row fades, never the bar: a translucent bar would let the page
    // show through its paper.
    expect(tabBar().className).not.toMatch(/opacity-/);
    const row = tabBar().querySelector("[data-mobile-tab-row]");
    expect(row?.className).toContain("[body:has(#mobile-menu)_&]:opacity-50");
    expect(row?.className).toContain("motion-reduce:transition-none");
  });

  it("gives every tab the 44px product target floor", async () => {
    await renderTabBar({ locale: "de" });

    for (const link of within(tabBar()).getAllByRole("link")) {
      expect(link.className).toContain("min-h-11");
      expect(link.className).toContain("min-w-11");
    }
  });

  it("keeps tab icons decorative and labels visible above the 12px floor", async () => {
    await renderTabBar({ locale: "de" });
    const bar = tabBar();

    const icons = bar.querySelectorAll("svg");
    expect(icons).toHaveLength(5);
    for (const icon of icons) {
      expect(icon).toHaveAttribute("aria-hidden", "true");
    }
    for (const link of within(bar).getAllByRole("link")) {
      expect(link.querySelector("span")?.className).toContain("text-xs");
    }
  });

  it("does not prefetch its destinations from every route in the site", async () => {
    await renderTabBar({ locale: "de" });

    for (const link of within(tabBar()).getAllByRole("link")) {
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
  });

  it("builds one tab per destination with a stable identity", () => {
    expect(buildMobileTabs("de").map((tab) => tab.id)).toEqual([
      "start",
      "tests",
      "workshops",
      "lernen",
      "konto",
    ]);
    // Every destination is the first path of the tab's own section, locale
    // prefix aside, so a tab always lands inside the section it marks.
    for (const tab of buildMobileTabs("de")) {
      expect(tab.href).toBe(tab.matchPaths[0]);
    }
    expect(buildMobileTabs("en").map((tab) => tab.href)).toEqual([
      "/en",
      "/en/tests",
      "/en/workshops",
      "/en/kurse",
      "/en/konto",
    ]);
  });
});
