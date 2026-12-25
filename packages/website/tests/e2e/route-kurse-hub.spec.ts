import { test, expect } from "@playwright/test";
import {
  collectBrowserErrors,
  formatBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";

/**
 * /kurse hub smoke + interaction (regression coverage). The unified course hub:
 * a learning-goal decision with one recommended course, and the list of all
 * eight courses. Assertions target roles
 * and stable test IDs so a wording refresh stays green while a real regression
 * (missing rows, dead start link, mobile overflow) fails.
 *
 * Complementary to courses.spec.ts, which already covers the imported
 * open-source lane, link visibility, and axe - this file adds the console-error
 * smoke, a real navigation click into a track, and the goal interaction.
 */

const ROUTE = "/kurse";
const OPEN_WORKSHOP = "/workshops/datenbereitschaft-fuer-ki";
const OPEN_WORKSHOP_ACTION = "Workshop öffnen: Sind deine Daten bereit für KI?";
const OPERATOR_START = "/kurse/open-source/ai-native-operator/mindset/1";

// Native course tracks (h3 card headings) - source of truth: features/courses/catalog/catalog.ts.
const NATIVE_TRACKS = [
  "KI-Führerschein",
  "KI und Gesellschaft",
  "EU AI Act Kurs",
  "Mit KI arbeiten",
] as const;

test.describe("/kurse hub", () => {
  test("loads without login, shows the hero h1, and logs no console error", async ({
    page,
  }) => {
    const errors = collectBrowserErrors(page);
    const response = await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    expect(response?.status(), `status for ${ROUTE}`).toBe(200);
    await expect(page).not.toHaveURL(/\/login/);

    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toHaveText("Kostenlose KI-Kurse für den Arbeitsalltag");

    const noise = meaningfulBrowserErrors(errors);
    expect(
      noise,
      `console errors on ${ROUTE}\n${formatBrowserErrors(noise)}`,
    ).toEqual([]);
  });

  test("renders all four foundation courses without a progress meter", async ({
    page,
  }) => {
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    // The recommendation at the top repeats one course of the complete list.
    // Scope these assertions to the list, so the locators stay strict.
    const allCourses = page.getByRole("region", { name: "Alle Kurse" });

    for (const title of NATIVE_TRACKS) {
      await expect(
        allCourses.getByRole("heading", { name: title, exact: true }),
      ).toBeVisible();
    }

    await expect(
      allCourses.getByRole("heading", {
        level: 2,
        name: "Grundlagenpfad",
        exact: true,
      }),
    ).toBeVisible();

    // The teaser carries no progress meter: progress affordances live on the
    // account catalog. What each row states instead is the course duration.
    await expect(allCourses.getByRole("progressbar")).toHaveCount(0);
  });

  test("primary CTA offers an open workshop beside the course that fits", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.clear());
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    await page
      .locator('[data-app-hydration-marker="true"][data-hydrated="true"]')
      .waitFor({ state: "attached" });

    // Without a provider the fitting course cannot be started. The page says so
    // and offers something open for the same reader. Direct gated route
    // protection is covered separately in route-ki-fuehrerschein.spec.ts.
    const proof = page.getByTestId("next-proof");
    await expect(
      proof.getByRole("heading", { name: "KI-Führerschein", exact: true }),
    ).toBeVisible();
    await expect(proof).toContainText("die Anmeldung ist hier nicht verfügbar");
    await expect(
      proof.getByText("Ohne Konto kannst du hiermit anfangen", { exact: true }),
    ).toBeVisible();
    await expect(proof.getByRole("link")).toHaveCount(2);
    const startCta = proof.locator("[data-open-course-alternative]");
    await expect(startCta).toHaveAccessibleName(OPEN_WORKSHOP_ACTION);
    await expect(startCta).toHaveAttribute("href", OPEN_WORKSHOP);

    await startCta.click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === OPEN_WORKSHOP && url.search === "" && url.hash === "",
    );
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("learning goals retain their course and disclose its available actions", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.clear());
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    // The goal buttons are server-rendered but inert until React attaches
    // their handlers, and a click that lands first is swallowed with no error,
    // leaving the URL without its goal param. Wait for the hydration marker
    // before clicking rather than racing it.
    await page
      .locator('[data-app-hydration-marker="true"][data-hydrated="true"]')
      .waitFor({ state: "attached" });

    const goals = page.getByRole("group", { name: "Lernziel auswählen" });
    await expect(goals).toBeVisible();
    await expect(goals.getByRole("button")).toHaveCount(4);

    const decisions = [
      {
        label: "Ich nutze KI im Job",
        goal: "start",
        course: "KI-Führerschein",
        href: "/ki-fuehrerschein",
        alternative: { action: OPEN_WORKSHOP_ACTION, href: OPEN_WORKSHOP },
      },
      {
        label: "Ich bewerte KI-Risiken",
        goal: "judge",
        course: "KI und Gesellschaft",
        href: "/ki-und-gesellschaft",
        alternative: {
          action: "Kurs starten: Data Science Fundamentals",
          href: "/kurse/open-source/data-science",
        },
      },
      {
        label: "Ich baue mit KI",
        goal: "build",
        course: "Mit KI arbeiten",
        href: "/ai-native",
        alternative: {
          action: "Kurs starten: The AI-Native Operator",
          href: OPERATOR_START,
        },
      },
      {
        label: "Ich arbeite mit Daten",
        goal: "data",
        course: "Data Engineering Fundamentals",
        href: "/kurse/open-source/data-engineering-fundamentals/home",
        alternative: null,
      },
    ] as const;

    const proof = page.getByTestId("next-proof");
    for (const { label, goal, course, href, alternative } of decisions) {
      const button = goals.getByRole("button", { name: label });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(goals.locator('[aria-pressed="true"]')).toHaveCount(1);
      await expect(page).toHaveURL(new RegExp(`[?&]goal=${goal}(?:&|$)`));
      await expect(
        proof.getByRole("heading", { name: course, exact: true }),
      ).toBeVisible();

      // One primary action remains strict even when a separate open alternative
      // is valid. Never turn a selected unavailable course into another course.
      const primary = proof.locator("a:not([data-open-course-alternative])");
      const actionLabel = alternative ? "Kurs ansehen" : "Kurs starten";
      await expect(primary).toHaveCount(1);
      await expect(primary).toBeVisible();
      await expect(primary).toHaveAttribute("href", href);
      await expect(primary).toContainText(actionLabel);
      // The access is stated in words before the action.
      await expect(proof).toContainText(
        alternative
          ? "die Anmeldung ist hier nicht verfügbar"
          : "Du brauchst kein Konto.",
      );
      await expect(primary).toHaveAccessibleName(
        new RegExp(`^${actionLabel}\\s*:\\s*${course}$`),
      );

      const openAlternative = proof.locator("[data-open-course-alternative]");
      await expect(proof.getByRole("link")).toHaveCount(alternative ? 2 : 1);
      await expect(openAlternative).toHaveCount(alternative ? 1 : 0);
      if (alternative) {
        await expect(openAlternative).toBeVisible();
        await expect(openAlternative).toHaveAccessibleName(
          alternative.action,
        );
        await expect(openAlternative).toHaveAttribute("href", alternative.href);
      }
    }
  });
});

test.describe("/kurse mobile", () => {
  test("has no horizontal overflow at 390px and keeps content visible", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const allCourses = page.getByRole("region", { name: "Alle Kurse" });
    await expect(
      allCourses.getByRole("heading", {
        name: "KI-Führerschein",
        exact: true,
      }),
    ).toBeVisible();

    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.scrollingElement?.scrollWidth ?? 0,
      innerWidth: window.innerWidth,
    }));
    expect(
      scrollWidth,
      `horizontal overflow at 390px: scrollWidth ${scrollWidth} > innerWidth ${innerWidth}`,
    ).toBeLessThanOrEqual(innerWidth + 1);
  });
});

// Phone density. The shell's fixed chrome is the 48px top bar and the 56px
// tab bar (plus the device inset, zero here), so the free screen ends at
// viewport height - 56. Measured 2026-12-25 in the brand face: the first goal
// starts at 418 / 349 / 352, the page is 10.0 / 6.1 / 5.5 screens long and the
// tallest row 310 / 276 / 276. The bounds leave room for a copy edit or a cold
// load in the fallback face.
const PHONES = [
  { width: 320, height: 568, goalsTop: 480, maxScreens: 10.6, maxRow: 360 },
  { width: 390, height: 844, goalsTop: 450, maxScreens: 6.6, maxRow: 320 },
  { width: 430, height: 932, goalsTop: 410, maxScreens: 5.9, maxRow: 320 },
] as const;

for (const phone of PHONES) {
  test(`/kurse keeps the choice first and the list compact at ${phone.width}x${phone.height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: phone.width, height: phone.height });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    await page
      .locator('[data-app-hydration-marker="true"][data-hydrated="true"]')
      .waitFor({ state: "attached" });

    const metrics = await page.evaluate(() => {
      const boxes = (selector: string) =>
        Array.from(document.querySelectorAll(selector), (element) => {
          const rect = element.getBoundingClientRect();
          return {
            top: rect.top + scrollY,
            bottom: rect.bottom + scrollY,
            height: rect.height,
          };
        });
      return {
        documentHeight: document.scrollingElement?.scrollHeight ?? 0,
        scrollWidth: document.scrollingElement?.scrollWidth ?? 0,
        goals: boxes("[data-learning-goal]"),
        nextTitle: boxes('[data-testid="next-proof"] h3')[0],
        rows: boxes("[data-course-slug]").map((row) => row.height),
      };
    });

    expect(metrics.scrollWidth).toBeLessThanOrEqual(phone.width + 1);
    expect(metrics.goals).toHaveLength(4);
    expect(metrics.goals[0]?.top).toBeLessThanOrEqual(phone.goalsTop);
    for (const goal of metrics.goals) {
      expect(goal.height).toBeGreaterThanOrEqual(44);
    }
    // On every phone but the smallest, all four statements and the course
    // that fits stand on the first screen, above the tab bar.
    if (phone.height >= 800) {
      expect(metrics.nextTitle?.bottom).toBeLessThanOrEqual(phone.height - 56);
    }
    expect(metrics.rows).toHaveLength(8);
    for (const height of metrics.rows) {
      expect(height).toBeLessThanOrEqual(phone.maxRow);
    }
    expect(metrics.documentHeight / phone.height).toBeLessThanOrEqual(
      phone.maxScreens,
    );
  });
}

test("/kurse opens a shared goal with its course and does not scroll the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${ROUTE}?goal=data`, { waitUntil: "domcontentloaded" });
  await page
    .locator('[data-app-hydration-marker="true"][data-hydrated="true"]')
    .waitFor({ state: "attached" });

  await expect(page.locator('[data-learning-goal="data"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    page.getByTestId("next-proof").getByRole("heading", {
      name: "Data Engineering Fundamentals",
      exact: true,
    }),
  ).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

for (const phone of PHONES) {
  test(`/kurse gives each focused goal a whole ring at ${phone.width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: phone.width, height: phone.height });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    await page
      .locator('[data-app-hydration-marker="true"][data-hydrated="true"]')
      .waitFor({ state: "attached" });

    const goals = page.locator("[data-learning-goal]");
    await expect(goals).toHaveCount(4);
    await goals.first().focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");

    for (let index = 0; index < 4; index += 1) {
      if (index > 0) await page.keyboard.press("Tab");
      const goal = goals.nth(index);
      await expect(goal).toBeFocused();
      await expect
        .poll(() =>
          goal.evaluate((element) => {
            const style = getComputedStyle(element);
            const reach =
              parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
            const box = element.getBoundingClientRect();
            return {
              focusVisible: element.matches(":focus-visible"),
              ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2,
              height: box.height >= 44,
              inside:
                box.left - reach >= 0 &&
                box.right + reach <= document.documentElement.clientWidth,
            };
          }),
        )
        .toEqual({ focusVisible: true, ring: true, height: true, inside: true });
    }
  });
}

test("/kurse opens a course's page from anywhere in its row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
  const row = page.locator('[data-course-slug="data-science"]');
  await row.scrollIntoViewIfNeeded();
  // The picture is no link itself: the title's link lies over the whole row.
  await row.click({ position: { x: 40, y: 40 } });
  await expect(page).toHaveURL(/\/kurse\/open-source\/data-science$/);
});

for (const width of [390, 1280] as const) {
  test(`/kurse shows the source and licence of the imported courses at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    const source = page.locator("[data-group-source]");
    await expect(source).toHaveCount(1);
    await expect(source.getByRole("link", { name: /GitHub/ })).toBeVisible();
    await expect(source.getByRole("link", { name: "MIT-Lizenz" })).toBeVisible();
  });
}

for (const route of ["/kurse", "/en/kurse"] as const) {
  test(`${route} renders all eight courses`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const atlas = page.getByTestId("learning-atlas");
    await expect(atlas).toBeVisible();
    await expect(atlas.locator("[data-course-slug]")).toHaveCount(8);
    // Workshops are linked once at the end.
    await expect(
      page.locator("[data-kurse-workshops]").getByRole("link"),
    ).toHaveAttribute(
      "href",
      route.startsWith("/en/") ? "/en/workshops" : "/workshops",
    );
    // Drawn covers only in the foundation group. The visual-learning courses
    // keep their posters; their site screenshots never render in the list.
    const pictures = atlas.locator('#lernpfad [data-course-thumb="picture"] img');
    await expect(pictures).toHaveCount(4);
    for (const picture of await pictures.all()) {
      await expect(picture).toHaveAttribute("alt", "");
      await expect(picture).toHaveAttribute("src", /cover-v4\.webp/);
    }
    await expect(atlas.locator("#tiefer-gehen img")).toHaveCount(0);
    await expect(
      page.getByRole("group", {
        name: route.startsWith("/en/")
          ? "Choose a learning goal"
          : "Lernziel auswählen",
      }),
    ).toBeVisible();
  });
}
