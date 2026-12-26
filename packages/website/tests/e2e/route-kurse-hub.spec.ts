import { test, expect } from "@playwright/test";
import { COURSE, DECK } from "../../src/features/courses/ai-native-firma/program";
import { COURSE_CATALOG } from "../../src/features/courses/catalog/catalog";
import { COURSE_HUB_COPY } from "../../src/features/courses/catalog/course-hub-copy";
import { courseGroupFor } from "../../src/features/courses/catalog/tracks";
import {
  collectBrowserErrors,
  formatBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";

/**
 * /kurse smoke: one course for the whole company, one presentation, then the
 * courses for one person. Names and links come from the registries, so a
 * wording refresh stays green. axe, reflow and target sizes of this page are
 * covered in courses.spec.ts, a11y.spec.ts and a11y-target-size.spec.ts.
 */

const hrefsOf = (group: "spine" | "deeper") =>
  COURSE_CATALOG.filter((course) => courseGroupFor(course.slug) === group).map(
    (course) => course.href,
  );

for (const locale of ["de", "en"] as const) {
  const prefix = locale === "en" ? "/en" : "";
  const route = `${prefix}/kurse`;
  const copy = COURSE_HUB_COPY[locale];

  test(`${route} names the course, the presentation and all other courses`, async ({
    page,
  }) => {
    const errors = collectBrowserErrors(page);
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status(), `status for ${route}`).toBe(200);
    await expect(page).not.toHaveURL(/\/login/);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.heading);
    const main = page.getByRole("main");
    await expect(
      main.getByRole("link", { name: copy.deckAction, exact: true }),
    ).toHaveAttribute("href", `${prefix}${DECK.href}`);

    for (const href of hrefsOf("spine")) {
      await expect(main.locator(`a[href="${prefix}${href}"]`)).toBeVisible();
    }
    for (const href of hrefsOf("deeper")) {
      await expect(main.locator(`a[href="${prefix}${href}"]`)).toBeHidden();
    }
    await main.getByText(copy.technicalHeading, { exact: true }).click();
    for (const href of hrefsOf("deeper")) {
      await expect(main.locator(`a[href="${prefix}${href}"]`)).toBeVisible();
    }

    const noise = meaningfulBrowserErrors(errors);
    expect(
      noise,
      `console errors on ${route}\n${formatBrowserErrors(noise)}`,
    ).toEqual([]);
  });

  test(`${route} opens the course from its main action`, async ({ page }) => {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await page
      .getByRole("main")
      .getByRole("link", { name: copy.action, exact: true })
      .click();
    await expect(page).toHaveURL((url) => url.pathname === `${prefix}${COURSE.href}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

for (const width of [320, 390] as const) {
  test(`/kurse has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/kurse", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.scrollingElement?.scrollWidth ?? 0,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  });
}
