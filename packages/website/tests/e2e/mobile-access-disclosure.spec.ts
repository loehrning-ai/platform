import { expect, test, type Locator, type Page } from "@playwright/test";
import { COURSE_HUB_COPY } from "../../src/features/courses/catalog/course-hub-copy";
import { settleFontsAndFrame } from "./fixtures/settle";
import {
  collectBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";

/** Provider-free build contract; no authentication or provider responses are mocked. */

async function openHydrated(page: Page, route: string): Promise<void> {
  const response = await page.goto(route, { waitUntil: "domcontentloaded" });
  expect(response?.status(), route).toBe(200);
  await page
    .locator('[data-app-hydration-marker="true"][data-hydrated="true"]')
    .waitFor({ state: "attached" });
  await settleFontsAndFrame(page);
}

/** Visibility alone does not detect clipped text or a fixed bar covering a link. */
async function expectReadable(target: Locator): Promise<void> {
  await expect(target).toBeVisible();
  const geometry = await target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(element);
    const text = range.getBoundingClientRect();
    const header = document
      .querySelector("[data-nav-header-row]")
      ?.getBoundingClientRect();
    const bar = document
      .querySelector("[data-mobile-tab-bar]")
      ?.getBoundingClientRect();
    const point = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    return {
      left: box.left,
      right: box.right,
      top: box.top,
      bottom: box.bottom,
      textLeft: text.left,
      textRight: text.right,
      textTop: text.top,
      textBottom: text.bottom,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
      viewportWidth: document.documentElement.clientWidth,
      headerBottom: header && header.height > 0 ? header.bottom : 0,
      visibleBottom: bar && bar.height > 0 ? bar.top : window.innerHeight,
      unobscured: point === element || element.contains(point),
    };
  });
  expect(geometry.left).toBeGreaterThanOrEqual(0);
  expect(geometry.right).toBeLessThanOrEqual(geometry.viewportWidth + 1);
  expect(geometry.top).toBeGreaterThanOrEqual(geometry.headerBottom);
  // Scrolling into view may stop on a fraction of a pixel.
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.visibleBottom + 1);
  expect(geometry.textLeft).toBeGreaterThanOrEqual(geometry.left - 1);
  expect(geometry.textRight).toBeLessThanOrEqual(geometry.right + 1);
  expect(geometry.textTop).toBeGreaterThanOrEqual(geometry.top - 1);
  expect(geometry.textBottom).toBeLessThanOrEqual(geometry.bottom + 1);
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
  expect(geometry.unobscured).toBe(true);
}

async function expectTapTarget(target: Locator): Promise<void> {
  const box = await target.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
}

async function expectDestination(page: Page, pathname: string): Promise<void> {
  await expect(page).toHaveURL(
    (url) => url.pathname === pathname && url.search === "" && url.hash === "",
  );
  await expect(page.locator("main")).toBeVisible();
}

for (const locale of ["de", "en"] as const) {
  for (const width of [320, 390] as const) {
    test.describe(`provider-free access: ${locale} at ${width}px`, () => {
      const prefix = locale === "en" ? "/en" : "";
      const overview = `${prefix}/ki-fuehrerschein`;

      // The spec sets its own phone so it runs in any project, including the
      // full desktop Chromium suite.
      test.use({
        viewport: { width, height: 844 },
        isMobile: true,
        hasTouch: true,
      });

      test("the course page says that sign-in is missing and still opens the course overview", async ({
        page,
      }) => {
        test.setTimeout(90_000);
        const errors = collectBrowserErrors(page);
        await openHydrated(page, `${prefix}/kurse`);

        // One sentence for all four courses, in the text above them.
        const note = page.getByText(COURSE_HUB_COPY[locale].aloneUnavailable);
        await expect(note).toHaveCount(1);
        await note.scrollIntoViewIfNeeded();
        await settleFontsAndFrame(page);
        await expectReadable(note);

        const course = page.getByRole("main").locator(`a[href="${overview}"]`);
        await course.scrollIntoViewIfNeeded();
        await settleFontsAndFrame(page);
        await expectReadable(course);
        await expectTapTarget(course);
        await course.tap();
        await expectDestination(page, overview);
        await expect(page.locator("main h1")).toBeVisible();
        expect(meaningfulBrowserErrors(errors)).toEqual([]);
      });
    });
  }
}
