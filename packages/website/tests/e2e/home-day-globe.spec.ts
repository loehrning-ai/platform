import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * The homepage's globe: a 24-hour ring with the sun on it, and the task that
 * belongs to the hour. The globe stands still until the visitor moves the sun,
 * so there is no pause control and nothing to pause.
 */

const HYDRATED = '[data-app-hydration-marker="true"][data-hydrated="true"]';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

async function openHome(page: Page, path = "/"): Promise<void> {
  await page.goto(path);
  await page.locator(HYDRATED).waitFor({ state: "attached" });
}

const sun = (page: Page) => page.getByRole("slider");
const band = (page: Page) => page.locator("[data-day]").first();
const openTask = (page: Page) =>
  page.getByRole("link", { name: "Aufgabe ausprobieren" }).first();

test.describe("homepage globe", () => {
  test("the first response already holds a time, a task and the still globe", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();
    for (const part of [
      encodeURIComponent("/lab/globe/still.webp"),
      'role="slider"',
      'href="/tests/speisekarte"',
    ]) {
      expect(html.includes(part), part).toBe(true);
    }
  });

  test("starts at the time in Germany, wherever the visitor is", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      timezoneId: "America/New_York",
    });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2027-01-12T16:05:00Z"));
    await openHome(page);
    await expect(sun(page)).toHaveAttribute("aria-valuetext", /^17:05, /);
    await expect(openTask(page)).toHaveAttribute("href", "/tests/fahrplan");
    await context.close();
  });

  test("a stop, the arrow keys and a drag all move the sun, the band and the task", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await openHome(page);

    await page.getByRole("button", { name: /^22 Uhr/ }).click();
    await expect(sun(page)).toHaveAttribute("aria-valuetext", /^22:00, /);
    await expect(band(page)).toHaveAttribute("data-day", "abend");
    await expect(openTask(page)).toHaveAttribute("href", "/tests/nachrichten");

    await sun(page).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(sun(page)).toHaveAttribute("aria-valuetext", /^21:00, /);

    // Drag to the top of the ring, which is noon.
    const stage = (await page.locator("figure > div").first().boundingBox())!;
    const from = (await sun(page).boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(stage.x + stage.width / 2, stage.y + 10, {
      steps: 8,
    });
    await page.mouse.up();
    await expect(sun(page)).toHaveAttribute("aria-valuetext", /^1[12]:[05]/);
    await expect(band(page)).toHaveAttribute("data-day", "mittag");
    expect(errors).toEqual([]);
  });

  test("every stop on the ring can be hit on a small phone, wherever the sun is", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openHome(page);
    await page.getByRole("button", { name: /^22 Uhr/ }).click();
    await sun(page).focus();
    // One arrow key is one hour, so this passes and meets every stop.
    for (let hour = 0; hour < 24; hour++) {
      await page.keyboard.press("ArrowLeft");
      const { violations } = await new AxeBuilder({ page })
        .include("figure")
        .withRules(["target-size"])
        .analyze();
      const time = await sun(page).getAttribute("aria-valuetext");
      expect(violations, `sun at ${time}`).toEqual([]);
    }
  });

  test("nothing moves on its own", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-01-12T08:00:00Z"));
    await openHome(page);
    const before = await sun(page).getAttribute("style");
    await page.waitForTimeout(1_000);
    expect(await sun(page).getAttribute("style")).toBe(before);
    expect(
      await page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation.playState === "running").length,
      ),
    ).toBe(0);
  });

  test("jumps without a transition when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openHome(page);
    // Read in the same task as the click: no frame may lie between.
    const steps = await page.evaluate(async () => {
      const slider = document.querySelector('[role="slider"]')!;
      const values: (string | null)[] = [];
      new MutationObserver(() =>
        values.push(slider.getAttribute("aria-valuenow")),
      ).observe(slider, { attributeFilter: ["aria-valuenow"] });
      const stop = [...document.querySelectorAll("button")].find((button) =>
        button.getAttribute("aria-label")?.startsWith("7 Uhr"),
      );
      stop?.click();
      await new Promise((resolve) => setTimeout(resolve, 400));
      return values;
    });
    expect(steps).toEqual(["420"]);
  });
});

test.describe("homepage without scripting", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps the globe, the task link and the whole menu", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(openTask(page)).toBeVisible();
    await expect(page.locator("figure img").first()).toBeVisible();
    await expect(
      page.locator('.no-js-mobile-nav a[href="/tests"]'),
    ).toBeVisible();
  });
});
