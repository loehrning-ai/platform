import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** One task page: copy the question, take the picture, compare the answer. */

const HYDRATED = '[data-app-hydration-marker="true"][data-hydrated="true"]';

test.describe("test task page", () => {
  test("gives the picture as a file and keeps the answer closed until asked", async ({
    page,
  }) => {
    await page.goto("/tests/fahrplan");
    await page.locator(HYDRATED).waitFor({ state: "attached" });

    const pending = page.waitForEvent("download");
    await page.getByRole("link", { name: "Bild speichern" }).click();
    expect((await pending).suggestedFilename()).toBe("fahrplan.png");

    const answer = page.getByText("Er ist um 17:56 Uhr in Neustadt.");
    await expect(answer).toHaveCount(0);
    await page.locator("summary", { hasText: "Lösung zeigen" }).focus();
    await page.keyboard.press("Enter");
    await expect(answer).toBeVisible();

    const boxes = page.getByRole("checkbox");
    for (const box of await boxes.all()) await box.check();
    await expect(
      page.getByText("Alles richtig. Deine KI hat die Aufgabe gelöst."),
    ).toBeVisible();
  });

  // An AI app with web search reads the response, not the opened page.
  test("the response holds no readable solution", async ({ request }) => {
    for (const [path, secret] of [
      ["/tests/nachschlagen", "27,60"],
      ["/tests/mail", "22. Januar"],
      ["/tests/fahrplan", "17:26"],
    ] as const) {
      const html = await (await request.get(path)).text();
      expect(html, path).toContain("Lösung zeigen");
      expect(html.includes(secret), `${secret} in ${path}`).toBe(false);
      expect(html, path).not.toContain("in die Irre führt");
    }
  });

  for (const path of ["/tests", "/tests/mathe", "/so-teste-ich"]) {
    test(`${path} is accessible and contained at phone width`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(path);
      await page.locator(HYDRATED).waitFor({ state: "attached" });
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
    });
  }

  test("the English route serves the German page and says so to machines", async ({
    page,
  }) => {
    await page.goto("/en/tests/fahrplan");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/tests\/fahrplan$/,
    );
    await expect(page.locator('main [lang="de"]').first()).toBeVisible();
  });
});

test.describe("test task page without scripting", () => {
  test.use({ javaScriptEnabled: false });

  test("says why the solution stays closed", async ({ page }) => {
    await page.goto("/tests/fahrplan");
    await page.locator("summary", { hasText: "Lösung zeigen" }).click();
    // Text locators skip everything inside <noscript>.
    const note = page.locator("details noscript p");
    await expect(note).toBeVisible();
    await expect(note).toContainText("Dein Browser muss JavaScript erlauben");
  });
});
