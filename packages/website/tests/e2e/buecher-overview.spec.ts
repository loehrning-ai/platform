import { test, expect } from "@playwright/test";
import {
  collectBrowserErrors,
  formatBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";
import { BOOK, chapters } from "./fixtures/book";

/**
 * /buecher/[slug] book overview deep-dive (regression coverage). For the data
 * book it opens with one band that holds the title, the way into chapter 1 and
 * the headline number over a field of 1.000 squares, then the visible chapter
 * list (nothing collapses). Assertions
 * target ROLES, stable manifest data (chapter titles/slugs, counts) and fixed
 * UI strings - never book prose - so a content refresh stays green while a real
 * regression (miscounted TOC, dead first-chapter link, dropped source or limits
 * section, mobile overflow) fails. Sibling buecher.spec.ts covers the library, the
 * auth-gated PDF route, and /api/books.json; this file does not duplicate that
 * surface.
 *
 * Only ki-landschaft is in the published catalog (src/features/books/lib/books.ts) — the
 * other two books are pending re-review and their /buecher/<slug> routes 404.
 */

// The chapter list comes from the manifest on disk, so a content refresh cannot desync this spec.
const BOOKS = [
  {
    slug: BOOK,
    title: "Von außen gesehen",
    chapterCount: chapters().length,
    firstChapter: chapters()[0] as { slug: string; title: string },
  },
] as const;

test.describe("/buecher/[slug] book overview", () => {
  for (const book of BOOKS) {
    test.describe(book.slug, () => {
      test("loads with h1, a visible chapter list matching the manifest, and hints", async ({
        page,
      }) => {
        const errors = collectBrowserErrors(page);
        const res = await page.goto(`/buecher/${book.slug}`, {
          waitUntil: "domcontentloaded",
        });

        expect(res?.status(), `status for /buecher/${book.slug}`).toBe(200);
        await expect(page).not.toHaveURL(/\/login/);

        const h1 = page.getByRole("heading", { level: 1 });
        await expect(h1).toBeVisible();
        await expect(h1).toContainText(book.title);

        // The chapter list is visible, one link per manifest chapter, and nothing collapses.
        const toc = page.getByRole("navigation", { name: "Alle Kapitel des Buchs" });
        await expect(toc).toBeVisible();
        await expect(toc.getByRole("listitem")).toHaveCount(book.chapterCount);
        await expect(page.locator("main details, main summary")).toHaveCount(0);

        // One band with the headline number, the squares and the unit line.
        const stage = page.locator("[data-book-stage]");
        await expect(stage).toBeVisible();
        await expect(stage.locator("[data-book-numeral]")).toContainText("%");
        await expect(stage.locator("svg.cr-field")).toHaveAttribute("data-cover-squares", /^\d+$/);
        await expect(stage.getByText(/^Jedes der 1\.000 Quadrate steht für 0,1\s% der Firmen\.$/)).toBeVisible();

        // The way into chapter 1.
        await expect(stage.locator("[data-book-start]")).toHaveAttribute(
          "href",
          `/buecher/${book.slug}/${book.firstChapter.slug}`,
        );

        // Sources and limits + provider-free PDF truth. This build deliberately
        // has no account backend, so it must not advertise an impossible login.
        await expect(
          page.getByRole("heading", { level: 2, name: "Woher die Zahlen kommen" }),
        ).toBeVisible();
        await expect(
          page.getByRole("heading", { level: 2, name: "Was die Zahlen nicht zeigen" }),
        ).toBeVisible();
        await expect(page.locator("[data-book-pdf]")).toHaveCount(0);

        // Back-to-library affordance.
        await expect(
          page.getByRole("link", { name: "Zur Buchübersicht" }),
        ).toHaveAttribute("href", "/buecher");

        const noise = meaningfulBrowserErrors(errors);
        expect(
          noise,
          `console errors on /buecher/${book.slug}\n${formatBrowserErrors(noise)}`,
        ).toEqual([]);
      });

      test("first-chapter link navigates into the reader", async ({ page }) => {
        test.setTimeout(45_000);
        const response = await page.goto(`/buecher/${book.slug}`, {
          waitUntil: "load",
        });
        expect(response?.status()).toBe(200);

        const toc = page.getByRole("navigation", { name: "Alle Kapitel des Buchs" });
        const firstLink = toc.locator(
          `a[href="/buecher/${book.slug}/${book.firstChapter.slug}"]`,
        );
        await expect(firstLink).toBeVisible();

        const escaped = `${book.slug}/${book.firstChapter.slug}`.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&",
        );
        const readerUrl = new RegExp(`/buecher/${escaped}$`);
        await Promise.all([page.waitForURL(readerUrl), firstLink.click()]);
        await expect(page).toHaveURL(readerUrl);

        // Reader chrome confirms we opened chapter 1, not just any route.
        await expect(page.getByRole("heading", { level: 1 })).toContainText(
          book.firstChapter.title,
        );
        // The "Kapitel 1 von N" counter is the phone reader bar's; on a laptop it is in the DOM but the bar is hidden.
        await expect(page.getByText(/Kapitel 1 von/).first()).toBeAttached();
      });

      test("has no horizontal overflow at 390px", async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(`/buecher/${book.slug}`, {
          waitUntil: "domcontentloaded",
        });

        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(
          page.getByRole("navigation", { name: "Alle Kapitel des Buchs" }),
        ).toBeVisible();

        const { scrollWidth, innerWidth } = await page.evaluate(() => ({
          scrollWidth: document.scrollingElement?.scrollWidth ?? 0,
          innerWidth: window.innerWidth,
        }));
        expect(
          scrollWidth,
          `horizontal overflow at 390px on /buecher/${book.slug}: ${scrollWidth} > ${innerWidth}`,
        ).toBeLessThanOrEqual(innerWidth + 1);
      });
    });
  }

  test("hidden/unpublished book slugs show the not-found experience", async ({
    page,
  }) => {
    // Asserts on rendered content, not the raw HTTP status. These slugs are
    // excluded from generateStaticParams and dynamicParams is false, so
    // Next.js renders its real not-found() UI — but a pre-existing Next.js
    // App Router quirk (present on plain `next start`, not just Vercel) can
    // report status 200 for that response instead of 404 even though the
    // page content is correct. Confirmed real, confirmed not caused by this
    // book catalog change, out of scope to fix here.
    for (const slug of ["ki-arbeitsalltag", "ki-tools-selbststaendige"]) {
      await page.goto(`/buecher/${slug}`, { waitUntil: "domcontentloaded" });
      await expect(page.getByText("Seite nicht gefunden")).toBeVisible();
    }
  });
});
