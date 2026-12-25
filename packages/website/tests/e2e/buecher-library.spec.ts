import { test, expect, type Page } from "@playwright/test";
import {
  collectBrowserErrors,
  formatBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";
import { chapters } from "./fixtures/book";

/**
 * /buecher library index deep-dive (regression coverage). The existing
 * buecher.spec.ts is a light gate (login-free access, auth-gated PDF route,
 * API shape). This spec covers the page rendered by
 * src/features/books/library/buecher-content.tsx from the src/features/books/lib/books.ts catalog: the
 * band with the H1 and the chart of one finding with its source, the two
 * buttons that open chapter 1 and the book in one tap, no collapsible UI, and
 * no horizontal overflow on a phone. The chapter list is on the page of the
 * book, one tap away, and is checked there. Assertions target roles, test IDs
 * and stable catalog strings, so a prose refresh stays green while a real
 * regression (a missing chart, a dead button, a hidden chapter list) fails.
 *
 * Only ki-landschaft is in the published catalog (src/features/books/lib/books.ts); the
 * other two books are pending re-review and don't show.
 */

const ROUTE = "/buecher";

const BOOKS = [
  {
    slug: "ki-landschaft",
    title: "Von außen gesehen",
  },
] as const;

const HERO_HEADLINE = "Ein Buch über KI auf Firmenwebsites";

// Scope to one book via its testid + the title its lead names.
function cardFor(page: Page, title: string) {
  return page
    .getByTestId("book-card")
    .filter({ has: page.locator("[data-book-lead]", { hasText: title }) });
}

test.describe("/buecher library index", () => {
  test(`loads without login, shows the h1 in the band and exactly ${BOOKS.length} book(s)`, async ({
    page,
  }) => {
    const errors = collectBrowserErrors(page);
    const response = await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    expect(response?.status(), `status for ${ROUTE}`).toBe(200);
    await expect(page).not.toHaveURL(/\/login/);

    const band = page.locator("main [data-band]");
    const h1 = band.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toHaveText(HERO_HEADLINE);

    await expect(page.getByTestId("book-card")).toHaveCount(BOOKS.length);
    await expect(page.locator("main details, main summary, main dialog")).toHaveCount(0);

    const noise = meaningfulBrowserErrors(errors);
    expect(
      noise,
      `console errors on ${ROUTE}\n${formatBrowserErrors(noise)}`,
    ).toEqual([]);
  });

  for (const book of BOOKS) {
    test(`"${book.title}" shows its finding with the source and both buttons`, async ({
      page,
    }) => {
      await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
      const card = cardFor(page, book.title);
      await expect(card).toBeVisible();

      const finding = card.locator("[data-book-finding]");
      await expect(finding.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(finding.locator("[data-finding-bar]")).toHaveCount(5);
      await expect(finding.locator("[data-book-source]")).toContainText(/^Quelle: .+ 2026/);

      await expect(
        card.getByRole("link", { name: `Kapitel 1 lesen: ${book.title}` }),
      ).toHaveAttribute("href", `/buecher/${book.slug}/${chapters("de")[0]!.slug}`);
      await expect(
        card.getByRole("link", { name: `Zum Buch: ${book.title}` }),
      ).toHaveAttribute("href", `/buecher/${book.slug}`);
    });

    test(`"Kapitel 1 lesen" on "${book.title}" opens the first chapter`, async ({
      page,
    }) => {
      await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
      const link = cardFor(page, book.title).getByRole("link", {
        name: `Kapitel 1 lesen: ${book.title}`,
      });
      await link.scrollIntoViewIfNeeded();
      await link.click();

      const first = chapters("de")[0]!;
      await expect(page).toHaveURL(
        new RegExp(`/buecher/${book.slug}/${first.slug}$`),
        { timeout: 10_000 },
      );
    });

    test(`"Zum Buch" on "${book.title}" opens /buecher/${book.slug} with every chapter`, async ({
      page,
    }) => {
      await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
      const link = cardFor(page, book.title).getByRole("link", {
        name: `Zum Buch: ${book.title}`,
      });
      await link.scrollIntoViewIfNeeded();
      await link.click();

      await expect(page).toHaveURL(new RegExp(`/buecher/${book.slug}$`), {
        timeout: 10_000,
      });
      await expect(
        page.getByRole("heading", { level: 1, name: book.title }),
      ).toBeVisible();
      await expect(
        page
          .getByRole("navigation", { name: "Alle Kapitel des Buchs" })
          .getByRole("link"),
      ).toHaveCount(chapters("de").length);
    });
  }
});

test.describe("/buecher mobile", () => {
  test(`no horizontal overflow at 390px, all ${BOOKS.length} book(s) present, chapter 1 on the first screen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("book-card")).toHaveCount(BOOKS.length);

    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.scrollingElement?.scrollWidth ?? 0,
      innerWidth: window.innerWidth,
    }));
    expect(
      scrollWidth,
      `horizontal overflow at 390px: scrollWidth ${scrollWidth} > innerWidth ${innerWidth}`,
    ).toBeLessThanOrEqual(innerWidth + 1);

    // The way in sits above the tab bar without scrolling.
    const start = await page
      .getByRole("link", { name: /^Kapitel 1 lesen: / })
      .first()
      .boundingBox();
    expect(start, "Kapitel 1 lesen has a layout box").not.toBeNull();
    expect((start?.y ?? 0) + (start?.height ?? 0)).toBeLessThanOrEqual(780);
  });
});
