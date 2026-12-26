import { test, expect, type Locator } from "@playwright/test";
import { COURSE_HUB_COPY } from "../../src/features/courses/catalog/course-hub-copy";

/**
 * Product target-size floor at the 390x844 mobile viewport. WCAG 2.2 SC 2.5.8
 * permits 24x24 CSS px with exceptions; the loehrning.ai interface contract is
 * deliberately stricter and requires 44x44 CSS px for independent controls.
 * This spec spot-checks the highest-traffic interactive
 * controls that axe cannot measure automatically: the nav hamburger toggle,
 * the book-overview links on /buecher, the chapter prev/next links in the
 * book reader, and the actions and course rows on /kurse.
 *
 * Every control measured here must clear 44px in BOTH dimensions outright. If
 * a control shrinks below the product floor this fails without relying on a
 * WCAG spacing exception.
 *
 * Locators target roles + accessible names so a copy refresh stays green. Only
 * the canonical book id `ki-landschaft` (from src/features/books/lib/books.ts) is hardcoded;
 * the chapter is reached through the table of contents, so no volatile chapter
 * slug is baked in.
 */

const MIN = 44;
const BOOK_OVERVIEW_LINK_NAME =
  /^(?:Kapitel 1 lesen|Read chapter 1|Zum Buch|Open the book): .+$/i;

async function expectMinTargetSize(
  locator: Locator,
  label: string,
): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  expect(box, `${label}: element has no layout box`).not.toBeNull();
  if (!box) return;
  expect(
    box.width,
    `${label}: width ${Math.round(box.width)}px < ${MIN}px (product floor)`,
  ).toBeGreaterThanOrEqual(MIN);
  expect(
    box.height,
    `${label}: height ${Math.round(box.height)}px < ${MIN}px (product floor)`,
  ).toBeGreaterThanOrEqual(MIN);
}

test.describe("a11y: 44px product target floor at 390x844", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("nav hamburger toggle is a large-enough touch target", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Below lg the hamburger is the sole nav control; its closed-state label.
    const hamburger = page.getByRole("button", { name: "Menü öffnen" });
    await expect(hamburger).toBeVisible();
    await expectMinTargetSize(hamburger, "nav hamburger toggle");
  });

  test("book-overview links on /buecher are large-enough touch targets", async ({
    page,
  }) => {
    // Reduced motion so any transition settles to its final, measurable layout.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/buecher", { waitUntil: "domcontentloaded" });

    const readerLinks = page.getByRole("link", {
      name: BOOK_OVERVIEW_LINK_NAME,
    });
    await expect(readerLinks.first()).toBeVisible();
    const count = await readerLinks.count();
    expect(
      count,
      "expected at least one book-card reader link",
    ).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expectMinTargetSize(readerLinks.nth(i), `Reader-Link #${i + 1}`);
    }
  });

  test("book reader prev/next chapter links are large-enough touch targets", async ({
    page,
  }) => {
    await page.goto("/buecher/ki-landschaft", {
      waitUntil: "domcontentloaded",
    });
    // Enter the first chapter via the visible chapter list (no chapter slug hardcoded).
    await page
      .getByRole("navigation", { name: "Alle Kapitel des Buchs" })
      .getByRole("link")
      .first()
      .click();
    await expect(page).toHaveURL(/\/buecher\/ki-landschaft\/.+/);
    const firstChapterUrl = page.url();

    const nextLink = page
      .getByRole("navigation", { name: "Kapitelnavigation" })
      .getByRole("link", { name: /^Weiter:/i });
    await expect(nextLink).toBeVisible();
    await expectMinTargetSize(nextLink, "reader next-chapter link");

    // Advance one chapter so a previous-chapter link exists, then measure it.
    await nextLink.click();
    await expect(page).not.toHaveURL(firstChapterUrl);
    const prevLink = page
      .getByRole("navigation", { name: "Kapitelnavigation" })
      .getByRole("link", { name: /^Zurück:/i });
    await expect(prevLink).toBeVisible();
    await expectMinTargetSize(prevLink, "reader prev-chapter link");
  });

  test("the actions and course rows on /kurse are large-enough touch targets", async ({
    page,
  }) => {
    await page.goto("/kurse", { waitUntil: "domcontentloaded" });
    const main = page.getByRole("main");
    const copy = COURSE_HUB_COPY.de;
    // Two actions and eight courses, four of them behind the summary.
    await expectMinTargetSize(main.locator("summary"), "technical courses summary");
    await main.locator("summary").click();
    for (const name of [copy.action, copy.deckAction]) {
      await expectMinTargetSize(main.getByRole("link", { name, exact: true }), name);
    }
    const rows = main.getByRole("listitem").getByRole("link");
    await expect(rows).toHaveCount(8);
    for (let i = 0; i < 8; i++) {
      await expectMinTargetSize(rows.nth(i), `course row #${i + 1}`);
    }
  });

  test("AI-Native course navigation clears the target floor", async ({
    page,
  }) => {
    // The course reader is intentionally account-gated. Measure the public
    // landing and public companion navigation instead of asserting against the
    // provider-free login fallback.
    await page.goto("/ai-native", { waitUntil: "domcontentloaded" });
    await expectMinTargetSize(
      page.getByRole("link", { name: /Mit Lektion 1 beginnen/i }),
      "AI-Native start-lesson link",
    );
    await expectMinTargetSize(
      page.getByRole("link", { name: /Kursübersicht öffnen/i }),
      "AI-Native course-hub link",
    );
    await expectMinTargetSize(
      page.getByRole("link", { name: "AI-Native Operator" }),
      "AI-Native scope link to the Operator course",
    );

    await page.goto("/ai-native/glossar", {
      waitUntil: "domcontentloaded",
    });
    const glossaryBreadcrumb = page.getByRole("navigation", {
      name: "Brotkrümelnavigation",
    });
    await expectMinTargetSize(
      glossaryBreadcrumb.getByRole("link", { name: "Kurs" }),
      "AI-Native glossary breadcrumb",
    );
  });
});
