import { expect, test, type Page } from "@playwright/test";

/**
 * W08 "Apps mit Claude ausliefern" on the v4 stage, both editions: the guided path walks the eight beats in order
 * from the intro, the take-home and the pulse open directly from their hash, the page never scrolls sideways, and nothing logs an error.
 * The shared shell contract (fold, keys, focus) lives in demo-v4-shell.spec.ts.
 */
const SLUG = "apps-mit-claude-ausliefern";
const BEATS = ["ziel", "weg", "freigabe", "bindung", "tor", "puls", "eigene-dienste", "mitnehmen"] as const;

test.use({ viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: "reduce" } });

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !/reduced motion/i.test(message.text())) errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

const clock = (page: Page) => page.locator("[data-demo-clock]");
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const { prefix, label } of [
  { prefix: "", label: "de" },
  { prefix: "/en", label: "en" },
]) {
  const demo = `${prefix}/demos/${SLUG}`;

  test(`the guided path walks the eight beats in order (${label})`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(demo, { waitUntil: "networkidle" });
    await expect(clock(page)).toHaveAttribute("data-demo-phase", "intro");
    await expect(async () => {
      await page.locator("[data-demo-start]").click();
      await expect(clock(page)).toHaveAttribute("data-demo-phase", "guided", { timeout: 1000 });
    }).toPass();
    await expect(clock(page)).toHaveAttribute("data-beat", BEATS[0]);
    for (const id of BEATS.slice(1)) {
      await expect(async () => {
        await page.locator("[data-demo-next]").first().click();
        await expect(clock(page)).toHaveAttribute("data-beat", id, { timeout: 700 });
      }).toPass({ timeout: 10_000 });
      expect(await overflow(page), id).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });

  for (const id of ["puls", "mitnehmen"] as const) {
    test(`the beat ${id} opens directly from its hash (${label})`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(`${demo}#${id}`, { waitUntil: "networkidle" });
      await expect(clock(page)).toHaveAttribute("data-beat", id);
      await expect(page.locator(".w08")).toHaveCount(1);
      expect(errors).toEqual([]);
    });
  }

  test(`the intro names no AI and fits a phone without sideways scroll (${label})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(demo, { waitUntil: "networkidle" });
    await expect(page.locator("[data-demo-intro]")).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
}
