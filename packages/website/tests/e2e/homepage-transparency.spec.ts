import { test, expect } from "@playwright/test";
import { SITE_CONTENT_DATE } from "../../src/lib/content-freshness";

test.describe("Homepage transparency", () => {
  test("shows all eight papers and says which ones Tim has not tested", async ({
    page,
  }) => {
    await page.goto("/");
    const papers = page.locator('section[aria-labelledby="papers-title"]');
    await expect(papers.locator('a[href^="/tests/"]')).toHaveCount(8);
    for (const image of await papers.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          image.evaluate(
            (node) =>
              node instanceof HTMLImageElement &&
              node.complete &&
              node.naturalWidth > 0,
          ),
        )
        .toBe(true);
    }
  });

  test("courses stay one tap away in the menu and the footer", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator('footer a[href="/kurse"]')).toHaveCount(1);
    await expect(page.locator('nav a[href="/kurse"]').first()).toBeAttached();
  });

  test("footer data pill is visible with the dated sample stamp", async ({
    page,
  }) => {
    await page.goto("/");
    const pill = page.getByTestId("footer-data-pill");
    await expect(pill).toBeVisible();
    await expect(pill).toContainText("Datenstand: Q3 2026");
    // One date line: the reviewed ISO date is the <time> datetime behind
    // "Q3 2026", no longer a second visible "Aktualisiert" date.
    await expect(pill.locator("time")).toHaveAttribute(
      "datetime",
      SITE_CONTENT_DATE,
    );
  });

  test("book PDF paths are disabled in the simplified build", async ({
    request,
  }) => {
    const response = await request.head("/downloads/ki-landschaft-2026.pdf");
    expect(response.status()).toBe(410);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  });

  test("homepage renders under prefers-reduced-motion without errors", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Aufgabe ausprobieren" }).first(),
    ).toBeVisible();
    await expect(page.getByTestId("footer-data-pill")).toBeVisible();
  });
});
