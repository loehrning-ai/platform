import { expect, test } from "@playwright/test";
import { expectGlassBudget } from "./fixtures/glass";

/**
 * Glass on a phone: the fixed top bar stays opaque and white like the page (a
 * backdrop blur on a fixed bar flickers in iOS WebKit), and the demo chrome
 * stays within its glass budget wherever the page is scrolled.
 */

const PHONE = { width: 390, height: 844 };

test.describe("Werkglas on a phone", () => {
  test.use({ viewport: PHONE });

  test("keeps the fixed top bar opaque and the demo chrome within its glass budget", async ({ page }) => {
    for (const path of ["/demos", "/demos/audit-vorbereitung-mit-ki?beat=alle-acht", "/demos/geschaeftsberichte-mit-ki-lesen?beat=deine-kennzahl"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      // The bar carries the ground; the row inside it only sets the columns.
      const bar = page.locator("nav.no-js-primary-nav");
      await expect(bar, path).toHaveCSS("background-color", "rgb(255, 255, 255)");
      for (const part of [bar, page.locator("[data-nav-header-row]")]) {
        const filter = await part.evaluate((element) => getComputedStyle(element).backdropFilter);
        expect(filter === "none" || filter === "", path).toBe(true);
      }
      for (const y of [0, 700, 1400]) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await expectGlassBudget(page, `${path} at y=${y}`);
      }
    }
  });
});
