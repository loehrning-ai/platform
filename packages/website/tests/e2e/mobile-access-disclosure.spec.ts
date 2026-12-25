import { expect, test, type Locator, type Page } from "@playwright/test";
import { settleFontsAndFrame } from "./fixtures/settle";
import {
  collectBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";

/** Provider-free build contract; no authentication or provider responses are mocked. */
const COPY = {
  de: {
    recommendation: "Ohne Konto kannst du hiermit anfangen",
    groupUnavailable: "die Anmeldung ist hier nicht verfügbar",
    overviewAction: "Kurs ansehen",
    alternative: "Workshop öffnen: Sind deine Daten bereit für KI?",
    foundation: "KI-Führerschein",
  },
  en: {
    recommendation: "You can start here without an account",
    groupUnavailable: "sign-in isn't available here",
    overviewAction: "View course",
    alternative: "Open the workshop: Are your data ready for AI?",
    foundation: "Everyday AI Literacy",
  },
} as const;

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
      const copy = COPY[locale];
      const prefix = locale === "en" ? "/en" : "";
      const workshop = `${prefix}/workshops/datenbereitschaft-fuer-ki`;
      const overview = `${prefix}/ki-fuehrerschein`;
      const atlasRoute = `${prefix}/kurse`;

      // The spec sets its own phone so it runs in any project, including the
      // weekly desktop Chromium suite.
      test.use({
        viewport: { width, height: 844 },
        isMobile: true,
        hasTouch: true,
      });

      test.beforeEach(async ({ page }) => {
        test.setTimeout(90_000);
        await page.addInitScript(() => localStorage.clear());
      });

      test("the unchosen atlas default names its course and offers an open workshop", async ({
        page,
      }, testInfo) => {
        const errors = collectBrowserErrors(page);
        await openHydrated(page, atlasRoute);
        const proof = page.getByTestId("next-proof");
        await expect(
          proof.getByRole("heading", { name: copy.foundation, exact: true }),
        ).toBeVisible();
        await expect(
          proof.getByText(copy.recommendation, { exact: true }),
        ).toBeVisible();
        const unavailable = page.locator(
          '[data-course-slug="ki-fuehrerschein"]',
        );
        await expect(unavailable).toHaveAttribute(
          "data-course-access",
          "unavailable",
        );
        // Every course in this group shares the state, so the group head
        // discloses it once instead of each row repeating it.
        await expect(
          unavailable.locator("[data-course-access-label]"),
        ).toHaveCount(0);
        const groupAccess = unavailable
          .locator("xpath=ancestor::section[1]")
          .locator("[data-group-access]");
        await expect(groupAccess).toBeVisible();
        await expect(groupAccess).toContainText(copy.groupUnavailable);
        await groupAccess.scrollIntoViewIfNeeded();
        await settleFontsAndFrame(page);
        // The paragraph around it: a wrapped inline element has gaps between
        // its lines.
        await expectReadable(groupAccess.locator("xpath=.."));
        const action = proof.locator("[data-open-course-alternative]");
        await expect(action).toHaveAccessibleName(copy.alternative);
        await expect(action).toHaveAttribute("href", workshop);
        const recommendation = proof.getByText(copy.recommendation, {
          exact: true,
        });
        await recommendation.scrollIntoViewIfNeeded();
        await settleFontsAndFrame(page);
        await expectReadable(recommendation);
        await action.scrollIntoViewIfNeeded();
        await settleFontsAndFrame(page);
        await expectReadable(action);
        await expectTapTarget(action);
        await page.screenshot({
          path: testInfo.outputPath("atlas-default-before-tap.png"),
        });
        await testInfo.attach("atlas-default-before-tap", {
          path: testInfo.outputPath("atlas-default-before-tap.png"),
          contentType: "image/png",
        });
        await action.tap();
        await expectDestination(page, workshop);
        await expect(page.locator("main h1")).toBeVisible();
        expect(meaningfulBrowserErrors(errors)).toEqual([]);
      });

      test("an explicit start goal retains its course and names the open alternative", async ({
        page,
      }, testInfo) => {
        const errors = collectBrowserErrors(page);
        const explicitRoute = `${atlasRoute}?goal=start`;
        await openHydrated(page, explicitRoute);
        await expect(
          page.locator('[data-learning-goal="start"]'),
        ).toHaveAttribute("aria-pressed", "true");
        const proof = page.getByTestId("next-proof");
        await expect(
          proof.getByRole("heading", { name: copy.foundation, exact: true }),
        ).toBeVisible();
        const action = proof.getByRole("link").first();
        await expect(action).toHaveAttribute("href", overview);
        await expect(action).toContainText(copy.overviewAction);
        const alternative = proof.locator("[data-open-course-alternative]");
        await expect(alternative).toHaveAccessibleName(copy.alternative);
        await expect(alternative).toHaveAttribute("href", workshop);
        await action.scrollIntoViewIfNeeded();
        await settleFontsAndFrame(page);
        await expectReadable(action);
        await alternative.scrollIntoViewIfNeeded();
        await settleFontsAndFrame(page);
        await expectReadable(alternative);
        await expectTapTarget(action);
        await expectTapTarget(alternative);
        await page.screenshot({
          path: testInfo.outputPath("atlas-explicit-before-tap.png"),
        });
        await testInfo.attach("atlas-explicit-before-tap", {
          path: testInfo.outputPath("atlas-explicit-before-tap.png"),
          contentType: "image/png",
        });

        await action.tap();
        await expectDestination(page, overview);
        await expect(page.locator("main h1")).toBeVisible();
        await openHydrated(page, explicitRoute);
        await expect(
          proof.getByRole("heading", { name: copy.foundation, exact: true }),
        ).toBeVisible();
        await alternative.tap();
        await expectDestination(page, workshop);
        await expect(page.locator("main h1")).toBeVisible();
        expect(meaningfulBrowserErrors(errors)).toEqual([]);
      });
    });
  }
}
