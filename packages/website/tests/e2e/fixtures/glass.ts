import { expect, type Page } from "@playwright/test";

/**
 * Elements in view that blur what lies behind them without being a surface of
 * the demos' Glas (`.glas`, src/features/workshops/demos/components/glas). There must be none:
 * the site's own bars and panels are opaque. Live Glas layers have their own
 * budget (glas-budget.ts).
 *
 * One evaluate, no waits: call it after the page settled, at each scroll
 * position you care about.
 */
export async function visibleForeignGlass(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .filter((element) => {
        const style = getComputedStyle(element);
        if (!style.backdropFilter || style.backdropFilter === "none" || element.matches(".glas")) return false;
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
        const box = element.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) return false;
        return box.bottom > 0 && box.right > 0 && box.top < window.innerHeight && box.left < window.innerWidth;
      })
      .map((element) => `${element.tagName.toLowerCase()}.${element.className}`.slice(0, 80)),
  );
}

/** Fails when anything but a Glas surface blurs its background. */
export async function expectGlassBudget(page: Page, where = "this view"): Promise<void> {
  expect(await visibleForeignGlass(page), `glass outside Glas on ${where}`).toEqual([]);
}
