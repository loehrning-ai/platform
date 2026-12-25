import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * A workshop page: the poster band with the first actions, the case, the
 * steps, what you practise and need, then the material (`data-workshop-stage`)
 * with the workshop's own motion scene and its one CSS-only pause control.
 */

const WORKSHOPS = [
  // A workshop is its slides, its demo and its kit. Workshop 01 has no slide
  // deck: its labs stand there instead, and its kit is the band's main action.
  { slug: "ki-prognosen-einschaetzen", a: ["Labor öffnen", "Open the lab"], b: ["Kit herunterladen", "Download the kit"], download: true, kitPage: true },
  { slug: "geschaeftsberichte-mit-ki-lesen", a: ["Folien ansehen", "View the slides"], b: ["Kit herunterladen", "Download the kit"], download: true, kitPage: false },
  { slug: "datenbereitschaft-fuer-ki", a: ["Folien ansehen", "View the slides"], b: ["Kit herunterladen", "Download the kit"], download: true, kitPage: false },
  { slug: "esg-berichte-mit-ki", a: ["Folien ansehen", "View the slides"], b: ["Kit herunterladen", "Download the kit"], download: true, kitPage: true },
  { slug: "audit-vorbereitung-mit-ki", a: ["Folien ansehen", "View the slides"], b: ["Kit herunterladen", "Download the kit"], download: true, kitPage: true },
  { slug: "angebote-mit-ki-vergleichen", a: ["Folien ansehen", "View the slides"], b: ["Kit herunterladen", "Download the kit"], download: true, kitPage: true },
  { slug: "ursachen-mit-ki-finden", a: ["Folien ansehen", "View the slides"], b: ["Kit herunterladen", "Download the kit"], download: true, kitPage: true },
] as const;

const LOCALES = [
  { prefix: "", index: 0, more: "Mehr Details", headings: ["Schritt für Schritt", "Das übst du", "Für wen", "Was du brauchst", "Das Material"] },
  { prefix: "/en", index: 1, more: "More details", headings: ["Step by step", "What you practise", "Who this is for", "What you need", "The material"] },
] as const;

async function open(page: Page, route: string): Promise<void> {
  await page.goto(route, { waitUntil: "load" });
  await expect(page.locator("[data-workshop-stage]")).toBeVisible();
}

async function animationName(locator: Locator): Promise<string> {
  return locator.evaluate((element) => getComputedStyle(element).animationName);
}

test.describe("workshop page anatomy", () => {
  for (const locale of LOCALES) {
    for (const workshop of WORKSHOPS) {
      test(`${locale.prefix || "/de"}/${workshop.slug}: band with the actions, the page's sections, the material with its facts, nothing collapsible`, async ({ page }) => {
        await open(page, `${locale.prefix}/workshops/${workshop.slug}`);
        const band = page.locator("[data-cover-band]");
        const stage = page.locator("[data-workshop-stage]");
        const demoHref = `${locale.prefix}/demos/${workshop.slug}?source=workshop`;
        const demoName = ["Demo öffnen", "Open the demo"][locale.index];

        // The band is the poster and the way in: every material is one link away.
        await expect(band.locator("svg[data-hero-motion]")).toHaveCount(0);
        await expect(band.locator("svg[data-poster]")).toHaveCount(1);
        await expect(band.locator("[data-band-actions] a")).toHaveCount(3);
        await expect(band.getByRole("link", { name: demoName, exact: true })).toHaveAttribute("href", demoHref);

        for (const name of locale.headings) {
          await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
        }
        await expect(page.locator("[data-workshop-steps] > li")).not.toHaveCount(0);
        await expect(page.locator("[data-kit-sheet]")).toBeVisible();

        // Below, each material again with one action; the kit downloads.
        const first = stage.getByRole("link", { name: workshop.a[locale.index], exact: true });
        await expect(first).toHaveCount(1);
        await expect(first).not.toHaveAttribute("download", /.*/);
        const kit = stage.getByRole("link", { name: workshop.b[locale.index], exact: true });
        await expect(kit).toHaveCount(1);
        if (workshop.download) await expect(kit).toHaveAttribute("download", "");
        else await expect(kit).not.toHaveAttribute("download", /.*/);
        await expect(stage.getByRole("link", { name: demoName, exact: true })).toHaveAttribute("href", demoHref);
        const kitPage = stage.locator(`a[href="${locale.prefix}/workshops/${workshop.slug}/kit"]`);
        await expect(kitPage).toHaveCount(workshop.kitPage ? 1 : 0);
        await expect(stage.locator("[data-stage-kit-files] li")).not.toHaveCount(0);

        // Nothing on the page collapses.
        await expect(page.getByText(locale.more, { exact: true })).toHaveCount(0);
        await expect(page.locator("main details, main summary, main [aria-expanded]")).toHaveCount(0);
      });
    }
  }
});

// The fixed phone tab bar is 56px high: title, sentence and the main action
// end above it.
test.describe("workshop page first screen", () => {
  const PHONES = [
    { width: 360, height: 780 },
    { width: 390, height: 664 },
    { width: 430, height: 932 },
  ] as const;

  for (const phone of PHONES) {
    for (const workshop of WORKSHOPS) {
      for (const locale of LOCALES) {
        test(`${phone.width}x${phone.height} ${locale.prefix || "/de"}/${workshop.slug}: the main action ends above the tab bar`, async ({ browser }) => {
          const context = await browser.newContext({ viewport: phone, isMobile: true, hasTouch: true });
          const page = await context.newPage();
          await open(page, `${locale.prefix}/workshops/${workshop.slug}`);
          const action = (await page.locator("[data-band-actions] a").first().boundingBox())!;
          expect(action.y + action.height).toBeLessThanOrEqual(phone.height - 56);
          expect(action.height).toBeGreaterThanOrEqual(44);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(overflow).toBeLessThanOrEqual(0);
          await context.close();
        });
      }
    }
  }

  for (const workshop of WORKSHOPS) {
    test(`1440x900 ${workshop.slug}: the whole band is on the first screen`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await open(page, `/workshops/${workshop.slug}`);
      const band = (await page.locator("[data-cover-band]").boundingBox())!;
      expect(band.y + band.height).toBeLessThanOrEqual(900);
      await context.close();
    });
  }

  test("the pause control sits in the scene's top-right corner, inside the frame, and is a switch with one stable name", async ({ browser }) => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await open(page, "/workshops/esg-berichte-mit-ki");
      const scene = (await page.locator("[data-workshop-scene]").boundingBox())!;
      const pause = (await page.locator("label.ws-pause").boundingBox())!;
      // Top right, inside the frame, and a 44px target.
      expect(pause.y, `pause top at ${viewport.width}`).toBeGreaterThanOrEqual(scene.y);
      expect(pause.y + pause.height, `pause bottom at ${viewport.width}`).toBeLessThanOrEqual(scene.y + scene.height / 2);
      expect(pause.x + pause.width, `pause right at ${viewport.width}`).toBeLessThanOrEqual(scene.x + scene.width);
      expect(pause.x, `pause left at ${viewport.width}`).toBeGreaterThan(scene.x + scene.width / 2);
      expect(pause.width).toBeGreaterThanOrEqual(44);
      expect(pause.height).toBeGreaterThanOrEqual(44);
      await expect(page.getByRole("switch", { name: "Bewegung pausieren" })).toBeAttached();
      await context.close();
    }
  });

  test("at 360 the wordmark ends before the language pill", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await open(page, "/workshops/ki-prognosen-einschaetzen");
    const mark = (await page.locator("[data-wordmark]:visible").first().boundingBox())!;
    const pill = (await page.locator("[data-language-switch]:visible").first().boundingBox())!;
    expect(mark.x + mark.width + 4).toBeLessThanOrEqual(pill.x);
    await context.close();
  });
});

test.describe("workshop stage motion and pause", () => {
  test("the pause control stops the scene, and starts it again", async ({ page }) => {
    await open(page, "/workshops/audit-vorbereitung-mit-ki");
    const stage = page.locator("[data-workshop-stage]");
    const pause = stage.locator("label.ws-pause");
    await expect(pause).toBeVisible();
    const box = (await pause.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(pause).toContainText("Bewegung anhalten");

    // Playing: the links' sweep moves.
    const sweep = stage.locator(".hk-scan");
    await expect(stage).toHaveAttribute("data-stage-scene", "links");
    expect(await animationName(sweep)).not.toBe("none");

    await pause.click();
    await expect(stage.locator("input.ws-pause-input")).toBeChecked();
    await expect(pause).toContainText("Bewegung starten");
    expect(await animationName(sweep)).toBe("none");
    // Still frame: the broken links stay broken.
    await expect(stage.locator(".hk-fail-5")).toHaveCSS("opacity", "1");

    await pause.click();
    await expect(pause).toContainText("Bewegung anhalten");
    expect(await animationName(sweep)).not.toBe("none");
  });

  test("the pause control is reachable by keyboard with a visible ring and toggles with Space", async ({ page }) => {
    await open(page, "/workshops/audit-vorbereitung-mit-ki");
    const input = page.locator("input.ws-pause-input");
    await input.focus();
    await expect(input).toBeFocused();
    const outline = await page.locator("label.ws-pause").evaluate((element) => getComputedStyle(element).outlineWidth);
    expect(outline).toBe("3px");
    await page.keyboard.press("Space");
    await expect(input).toBeChecked();
    await page.keyboard.press("Space");
    await expect(input).not.toBeChecked();
  });

  test("a keyboard focus on the band's main action draws one 3px ring in the scene's ink", async ({ page }) => {
    await open(page, "/workshops/esg-berichte-mit-ki");
    const back = page.locator("[data-cover-back]");
    await back.focus();
    await page.keyboard.press("Tab");
    const link = page.locator("[data-band-actions] a").first();
    await expect(link).toBeFocused();
    const ring = await link.evaluate((element) => {
      const style = getComputedStyle(element);
      return { width: style.outlineWidth, style: style.outlineStyle, ink: style.outlineColor === getComputedStyle(element.closest("[data-cover-band]")!).color };
    });
    expect(ring).toEqual({ width: "3px", style: "solid", ink: true });
  });

  test("under reduced motion nothing animates and the pause control is hidden", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await open(page, "/workshops/audit-vorbereitung-mit-ki");
    await expect(page.locator("label.ws-pause")).toBeHidden();
    for (const selector of [".hk-scan", ".hk-links", ".hk-far"]) {
      expect(await animationName(page.locator(selector).first()), selector).toBe("none");
    }
    await context.close();
  });

  test("the scene fills the frame of the stage at every width and never overflows the page", async ({ page }) => {
    for (const width of [390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, "/workshops/audit-vorbereitung-mit-ki");
      const scene = page.locator("[data-workshop-scene]");
      await scene.scrollIntoViewIfNeeded();
      const box = (await scene.boundingBox())!;
      const svg = (await scene.locator("svg").boundingBox())!;
      expect(box.width, `scene width at ${width}`).toBeGreaterThan(300);
      // The 6:5 art is scaled to fill the 4:3 box (workshop-stage.css, --ws-fit):
      // it covers the frame with no empty strip, and the crop stays under 15%
      // (the box clips the overflow, so it never reaches the page width).
      expect(svg.width, `art covers the frame at ${width}`).toBeGreaterThanOrEqual(box.width - 4 - 1);
      expect(svg.height, `art covers the frame at ${width}`).toBeGreaterThanOrEqual(box.height - 4 - 1);
      expect(svg.width, `art crop at ${width}`).toBeLessThanOrEqual(box.width * 1.15);
      expect(svg.height, `art crop at ${width}`).toBeLessThanOrEqual(box.height * 1.15);
      // Never squashed below 4:3.
      if (width >= 1024) expect(box.height).toBeGreaterThanOrEqual(box.width * 0.74);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `horizontal overflow at ${width}`).toBeLessThanOrEqual(0);
    }
  });
});
