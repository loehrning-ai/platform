import { expect, type Page, test } from "@playwright/test";

/**
 * Workshop 08 deck, both editions, on the shared deck engine: every ArrowRight press walks the 18 main slides step by
 * step and never enters the appendix, r returns to the cover, Escape leaves an appendix page, P opens this edition's
 * presenter view, the five live slides carry the replay chip (no take is recorded yet, so the chip says so), nobody is
 * asked to vote, and a phone never scrolls sideways.
 */
const SLUG = "apps-mit-claude-ausliefern";
const EDITIONS = [
  { lang: "de", deck: `/workshops/${SLUG}/slides.html`, presenter: `/workshops/${SLUG}/presenter.html`, none: "Noch nicht aufgezeichnet", slide: "Folie" },
  { lang: "en", deck: `/workshops/${SLUG}/en/slides.html`, presenter: `/workshops/${SLUG}/en/presenter.html`, none: "Not recorded yet", slide: "Slide" },
] as const;
const MAIN_IDS = ["cover", "case", "company", "request", "host", "plan", "method", "paper", "facts", "setup", "step1", "step2", "step3", "step4", "step5", "limits", "measured", "takehome"] as const;
const APPENDIX_IDS = ["a-quellen", "a-zahlen", "a-claude", "a-schluessel", "a-fall2017", "a-windows", "a-recht", "a-step1", "a-step2", "a-step3", "a-step4", "a-step5", "a-takes"] as const;
const LIVE = ["step1", "step2", "step3", "step4", "step5"] as const;

test.use({ viewport: { width: 1280, height: 720 }, contextOptions: { reducedMotion: "reduce" } });

const active = (page: Page) => page.evaluate(() => document.querySelector("deck-stage > section[data-deck-active]")?.id ?? "");

async function open(page: Page, url: string) {
  await page.goto(url);
  const target = new URL(url, "http://deck").hash.slice(1).split("/")[0] || "cover";
  await expect(page.locator(`#${target}`)).toHaveAttribute("data-deck-active", "");
}

for (const edition of EDITIONS) {
  test.describe(`${edition.lang} edition`, () => {
    test("pins the 18 main slides and the 13 appendix pages by id", async ({ page }) => {
      await open(page, edition.deck);
      const ids = await page.evaluate(() => Array.from(document.querySelectorAll("deck-stage > section.slide")).map((s) => `${s.getAttribute("data-kind")}:${s.id}`));
      expect(ids).toEqual([...MAIN_IDS.map((id) => `main:${id}`), ...APPENDIX_IDS.map((id) => `appendix:${id}`)]);
    });

    test("ArrowRight walks every main slide in order and never enters the appendix, r returns to the cover", async ({ page }) => {
      await open(page, edition.deck);
      const seen: string[] = [await active(page)];
      for (let press = 0; press < 160; press += 1) {
        await page.keyboard.press("ArrowRight");
        const now = await active(page);
        if (now !== seen[seen.length - 1]) seen.push(now);
        if (now === "takehome") {
          const total = await page.evaluate(() => Number(document.querySelector("#takehome")?.getAttribute("data-step-total") ?? 0));
          if (await page.evaluate(() => document.querySelector("#takehome")?.getAttribute("data-step-current")) === String(total)) break;
        }
      }
      expect(seen).toEqual([...MAIN_IDS]);
      await page.keyboard.press("ArrowRight");
      expect(await active(page)).toBe("takehome");
      await page.keyboard.press("r");
      await expect.poll(() => active(page)).toBe("cover");
    });

    test("the five live slides carry the replay chip with the empty state while no take is recorded", async ({ page }) => {
      for (const id of LIVE) {
        await open(page, `${edition.deck}#${id}/0`);
        const chip = page.locator(`#${id} [data-rec-label]`);
        await expect(chip, id).toHaveCount(1);
        await expect(chip, id).toHaveText(edition.none);
        await expect(page.locator(`#${id} [data-prompt-file]`), id).toHaveCount(1);
      }
    });

    test("Escape leaves an appendix page for the slide it came from", async ({ page }) => {
      await open(page, `${edition.deck}#step2/0`);
      await page.evaluate(() => { location.hash = "a-step2/0"; });
      await expect(page.locator("#a-step2")).toHaveAttribute("data-deck-active", "");
      await page.keyboard.press("Escape");
      await expect.poll(() => active(page)).not.toBe("a-step2");
    });

    test("asks nobody to vote and shows no poll control", async ({ page }) => {
      await open(page, edition.deck);
      await expect(page.locator("deck-stage input, deck-stage [role=slider], deck-stage [data-poll], deck-stage [data-vote]")).toHaveCount(0);
    });

    test("P opens this edition's presenter view, which follows the deck", async ({ page }) => {
      await open(page, edition.deck);
      const [popup] = await Promise.all([page.waitForEvent("popup"), page.keyboard.press("p")]);
      await popup.waitForLoadState("domcontentloaded");
      expect(new URL(popup.url()).pathname).toBe(edition.presenter);
      await expect(popup.locator("#pv-conn")).toHaveAttribute("data-state", "live");
      await expect(popup.locator("#pv-pos")).toContainText(`${edition.slide} 01 / 18`);
      await page.bringToFront();
      await page.keyboard.press("ArrowRight");
      await expect(popup.locator("#pv-pos")).toContainText(`${edition.slide} 02 / 18`);
      await popup.close();
    });

    test("a phone never scrolls sideways", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 664 });
      await open(page, edition.deck);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  });
}
