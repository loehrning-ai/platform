import { expect, test, type Page } from "@playwright/test";
import { isWebKitRscPrefetchCancellation } from "./fixtures/console";

/**
 * ScrollToTop resets the scroll position once the app hydrates. A click on a
 * row far down the hub before that can be scrolled out from under the tap,
 * so hub interactions wait for the hydration marker first.
 */
async function openHub(page: Page): Promise<void> {
  await page.goto("/workshops");
  await page
    .locator('[data-app-hydration-marker="true"][data-hydrated="true"]')
    .waitFor({ state: "attached" });
}

test.describe("workshop self-study journey", () => {
  test("lists and opens the annual-report self-study workshop", async ({
    page,
  }) => {
    await openHub(page);
    // Each hub row has exactly one link into its workshop page.
    const workshop = page.getByRole("link", {
      name: "Workshop ansehen: Geschäftsberichte mit KI lesen",
    });
    await expect(workshop).toBeVisible();
    await workshop.click();
    await expect(page).toHaveURL(
      /\/workshops\/geschaeftsberichte-mit-ki-lesen$/,
    );
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /Geschäftsberichte/i,
    );
    await expect(page.locator("body")).not.toContainText("No paid service");
    // Detail page: the band is the workshop's poster (IDEA for W02) and holds
    // no buttons; the stage right under it carries the two action cards: the
    // deck and the kit zip. There is no agenda section, no numbered red line,
    // no outcomes list and no visible case section. The material list, the
    // audience, needs, scope, the case and its figures sit behind one
    // disclosure, which starts collapsed.
    const cover = page.locator("[data-cover-band]");
    await expect(cover).toHaveAttribute("data-plakat", "idea");
    await expect(cover.locator("a:not([data-cover-back])")).toHaveCount(0);
    const stage = page.locator("[data-workshop-stage]");
    await expect(stage.getByRole("link", { name: /^Folien ansehen/ })).toHaveAttribute(
      "href",
      "/workshops/geschaeftsberichte-mit-ki-lesen/slides.html",
    );
    // The demo is one clear link away: card A's secondary link.
    await expect(stage.getByRole("link", { name: /^Demo öffnen/ })).toHaveAttribute(
      "href",
      "/demos/geschaeftsberichte-mit-ki-lesen?source=workshop",
    );
    const kit = stage.getByRole("link", { name: /^Kit herunterladen/ });
    await expect(kit).toHaveAttribute("href", /northwind-analyst-kit-de\.zip$/);
    await expect(kit).toHaveAttribute("download", "");
    await expect(page.getByRole("heading", { name: "Ablauf" })).toHaveCount(0);
    await expect(page.getByRole("list", { name: "Ablauf" })).toHaveCount(0);
    await expect(page.locator("[data-workshop-redline]")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Nach dem Workshop" })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 2, name: "Der Fall" })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 2, name: "Was ist das Kit?" })).toBeVisible();
    await expect(page.locator("main details, main summary")).toHaveCount(0);
  });

  test("serves the complete analyst kit as a ZIP", async ({ request }) => {
    const response = await request.get(
      "/workshops/geschaeftsberichte-mit-ki-lesen/northwind-analyst-kit.zip",
    );
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(
      /application\/(?:zip|octet-stream)/,
    );
    const body = await response.body();
    expect(body.byteLength).toBeGreaterThan(30_000);
    expect(body.subarray(0, 2).toString("ascii")).toBe("PK");
  });

  test("opens the third workshop guide and pairs its recorded-evidence deck", async ({ page, browserName }) => {
    const errors: string[] = [];
    const serviceRequests: string[] = [];
    page.on("pageerror", (error) => {
      // Leaving the workshop page for the guide can cancel a Link's RSC
      // prefetch, which WebKit reports as a page error (fixtures/console.ts).
      if (browserName === "webkit" && isWebKitRscPrefetchCancellation(error.message)) return;
      errors.push(error.message);
    });
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("request", (request) => {
      if (/^\/(?:health|api\/(?:manifest|replay))(?:\/|$)/.test(new URL(request.url()).pathname)) {
        serviceRequests.push(request.url());
      }
    });
    await page.goto("/en/workshops/datenbereitschaft-fuer-ki");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/data.*ready for AI/i);
    await page.goto("/workshops/datenbereitschaft-fuer-ki/guide.html");
    await page.getByText("Reveal the explanation", { exact: true }).click();
    await expect(page.locator("details").first()).toHaveAttribute("open", "");
    await page.getByRole("link", { name: "Open the interactive course", exact: true }).click();
    await expect(page.locator("#cover")).toHaveAttribute("data-deck-active", "");
    const popup = page.waitForEvent("popup");
    await page.keyboard.press("p");
    const presenter = await popup;
    presenter.on("pageerror", (error) => errors.push(error.message));
    presenter.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await expect(presenter.locator("html")).toHaveAttribute("data-pairing-state", "paired");
    await presenter.getByRole("button", { name: "Next scene", exact: true }).click();
    await expect(page.locator("#host")).toHaveAttribute("data-deck-active", "");
    const portrait = page.locator('#host img[src="./assets/tim-loehr.jpg"]');
    await expect(portrait).toBeVisible();
    await expect(portrait).toHaveAttribute("alt", "Portrait of workshop host Tim Löhr");
    await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth === 1100 && image.naturalHeight === 1100)).toBe(true);
    await presenter.close();
    expect(serviceRequests).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("sends the third workshop's retired lab to the demo's test beat and serves the kit", async ({ page, request }) => {
    const base = "/workshops/datenbereitschaft-fuer-ki";
    const lab = await request.get(`${base}/data-readiness-kit/readiness-lab.html`, { maxRedirects: 0 });
    expect(lab.status()).toBe(308);
    expect(lab.headers().location).toBe("/demos/datenbereitschaft-fuer-ki?beat=test");
    await page.goto(`${base}/data-readiness-kit/readiness-lab.html`);
    await expect(page).toHaveURL(/\/demos\/datenbereitschaft-fuer-ki\?beat=test$/);
    const response = await request.get(`${base}/data-readiness-kit.zip`);
    expect(response.status()).toBe(200);
    expect((await response.body()).subarray(0, 2).toString("ascii")).toBe("PK");
    const card = await request.get(`${base}/data-readiness-kit/FRAGEKARTE.md`);
    expect(card.status()).toBe(200);
  });

  test("lists the workshops as compact rows on a phone, each one tap target", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openHub(page);
    const rows = page.getByTestId("workshop-row");
    await expect(rows).toHaveCount(9);

    // A phone row is a list line, not a card: the poster tile (104px wide, 4:5,
    // so 130px tall), duration, title and one "you leave with" sentence. The
    // brand face measures 163px with the row's 16px padding; 190px leaves room
    // for the wider fallback face and stays far under a card.
    for (const row of await rows.all()) {
      const box = await row.boundingBox();
      expect(box, "row bounds").not.toBeNull();
      expect(box!.height).toBeLessThan(190);
      await expect(row.locator("[data-workshop-question]")).toHaveCount(0);
      await expect(row.locator("h3 + p")).toBeHidden();
      await expect(row.locator("[data-workshop-tile]")).toBeVisible();
      // The one link covers the whole row on a phone.
      const link = row.getByRole("link");
      await expect(link).toHaveCount(1);
      const target = await link.boundingBox();
      expect(target!.height).toBeGreaterThanOrEqual(Math.min(44, box!.height));
      expect(target!.width).toBeGreaterThanOrEqual(box!.width - 1);
      // The outcome runs the full text width: it never sits in a narrow
      // column beside its label.
      const facts = await row.locator("dl").boundingBox();
      const heading = await row.locator("h3").boundingBox();
      expect(facts!.x).toBeLessThanOrEqual(heading!.x + 1);
      expect(facts!.width).toBeGreaterThanOrEqual(heading!.width);
    }
    // No route rail between cover and list.
    await expect(page.locator("#workshop-route-heading")).toHaveCount(0);
    // The first workshop starts inside the first screen.
    const first = await rows.first().boundingBox();
    expect(first!.y).toBeLessThan(664);
    // Tapping the row body (not the arrow) opens the workshop.
    const outcome = rows.nth(7).locator("[data-workshop-output]");
    await outcome.scrollIntoViewIfNeeded();
    const spot = await outcome.boundingBox();
    await page.mouse.click(spot!.x + 20, spot!.y + spot!.height / 2);
    await expect(page).toHaveURL(/\/workshops\/geschaeftsberichte-mit-ki-lesen$/);
  });

  test("keeps every poster numeral whole inside its frame from 320 to 1440px", async ({ page }) => {
    // The glyphs' ink box (canvas metrics in the rendered face, whichever
    // face loaded) mapped through the SVG's screen transform must sit inside
    // every clipping ancestor: the nested poster viewport, the poster box and
    // the band. A numeral cut at an edge reads as a bug, not as a bleed.
    // Workshop 05's gate scene sits on the stage and holds no text; every band shows its poster numeral.
    const routes = [
      "/workshops",
      "/workshops/esg-berichte-mit-ki",
      "/workshops/datenbereitschaft-fuer-ki",
      "/workshops/audit-vorbereitung-mit-ki",
      "/workshops/angebote-mit-ki-vergleichen",
      "/workshops/ursachen-mit-ki-finden",
      "/workshops/apps-mit-claude-ausliefern",
      "/workshops/betrieb-kosten-stilllegung",
    ];
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(route, { waitUntil: "load" });
        await page.evaluate(() =>
          Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 5_000))]),
        );
        const cut = await page.evaluate(() => {
          const context = document.createElement("canvas").getContext("2d")!;
          const found: string[] = [];
          for (const text of document.querySelectorAll<SVGTextElement>("svg text")) {
            if (text.getBoundingClientRect().width === 0) continue;
            const style = getComputedStyle(text);
            if (style.visibility === "hidden" || text.closest("[hidden]")) continue;
            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            context.letterSpacing = style.letterSpacing;
            const metrics = context.measureText(text.textContent ?? "");
            const box = text.getBBox();
            const baseline = (text.y.baseVal.length ? text.y.baseVal[0].value : 0) +
              (text.dy.baseVal.length ? text.dy.baseVal[0].value : 0);
            const matrix = text.getScreenCTM();
            if (!matrix) continue;
            const topLeft = new DOMPoint(box.x - metrics.actualBoundingBoxLeft, baseline - metrics.actualBoundingBoxAscent).matrixTransform(matrix);
            const bottomRight = new DOMPoint(box.x + metrics.actualBoundingBoxRight, baseline + metrics.actualBoundingBoxDescent).matrixTransform(matrix);
            let clip = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };
            for (let node = text.parentElement; node && node !== document.documentElement; node = node.parentElement) {
              const nodeStyle = getComputedStyle(node);
              let rect: { left: number; top: number; right: number; bottom: number } | null = null;
              if (node instanceof SVGSVGElement && node.ownerSVGElement) {
                if (node.getAttribute("overflow") === "visible") continue;
                const parent = node.ownerSVGElement.getScreenCTM();
                if (!parent) continue;
                const a = new DOMPoint(node.x.baseVal.value, node.y.baseVal.value).matrixTransform(parent);
                const b = new DOMPoint(node.x.baseVal.value + node.width.baseVal.value, node.y.baseVal.value + node.height.baseVal.value).matrixTransform(parent);
                rect = { left: a.x, top: a.y, right: b.x, bottom: b.y };
              } else if (nodeStyle.overflowX !== "visible" || nodeStyle.overflowY !== "visible") {
                rect = node.getBoundingClientRect();
              }
              if (rect) {
                clip = {
                  left: Math.max(clip.left, rect.left),
                  top: Math.max(clip.top, rect.top),
                  right: Math.min(clip.right, rect.right),
                  bottom: Math.min(clip.bottom, rect.bottom),
                };
              }
            }
            const over = Math.max(
              clip.left - topLeft.x,
              clip.top - topLeft.y,
              bottomRight.x - clip.right,
              bottomRight.y - clip.bottom,
            );
            if (over > 1) found.push(`"${text.textContent}" cut by ${over.toFixed(1)}px`);
          }
          return found;
        });
        expect(cut, `${route} at ${width}px`).toEqual([]);
      }
    }
  });

  test("sets the nine workshops as nine posters in nine palettes", async ({ page }) => {
    await openHub(page);
    // The hub opens on a paper header (highlighted title, pastel geometry,
    // catalogue card); the nine posters are the rows.
    await expect(page.locator("[data-cover-band]")).toHaveCount(0);
    const hero = page.locator("[data-workshop-hero]");
    await expect(hero).toBeVisible();
    await expect(hero.locator("h1 span.box-decoration-clone")).toHaveText("mit Fall und Vorlage.");
    await expect(hero.locator("[data-workshop-geometry]")).toHaveCount(2);
    await expect(page.getByRole("complementary", { name: "Im Katalog" })).toBeVisible();
    const rows = page.getByTestId("workshop-row");
    await expect(rows).toHaveCount(9);
    // Each row shows its own poster; the nine palettes are distinct and in
    // the newest-first order of the list.
    const palettes = await rows.evaluateAll((elements) =>
      elements.map((row) => row.querySelector("svg[data-poster]")?.getAttribute("data-poster")),
    );
    expect(palettes).toEqual(["ash", "beacon", "tide", "kraft", "sage", "autumn", "bloom", "idea", "lemons"]);
    // The poster grounds really differ on screen: one computed fill per row.
    const grounds = await rows.evaluateAll((elements) =>
      elements.map((row) => {
        const ground = row.querySelector("svg[data-poster] .fill-scene-ground");
        return ground ? getComputedStyle(ground).fill : null;
      }),
    );
    expect(new Set(grounds).size).toBe(9);
    expect(grounds).not.toContain(null);

    // Each workshop page opens with the band in its own scene.
    const expected = {
      "ki-prognosen-einschaetzen": "lemons",
      "geschaeftsberichte-mit-ki-lesen": "idea",
      "datenbereitschaft-fuer-ki": "bloom",
      "esg-berichte-mit-ki": "autumn",
      "audit-vorbereitung-mit-ki": "sage",
      "angebote-mit-ki-vergleichen": "kraft",
      "ursachen-mit-ki-finden": "tide",
      "apps-mit-claude-ausliefern": "beacon",
      "betrieb-kosten-stilllegung": "ash",
    } as const;
    const bandGrounds = new Set<string>();
    for (const [slug, plakat] of Object.entries(expected)) {
      await page.goto(`/workshops/${slug}`);
      const band = page.locator("[data-cover-band]");
      await expect(band).toHaveAttribute("data-plakat", plakat);
      await expect(band).toHaveClass(new RegExp(`\\bplakat-${plakat}\\b`));
      bandGrounds.add(await band.evaluate((element) => getComputedStyle(element).backgroundColor));
      // No question card in the band, no agenda and no numbered red line on
      // the page; the case section is gone with the accordion.
      await expect(page.locator("[data-question-card]")).toHaveCount(0);
      await expect(band.locator("[data-case-question]")).toHaveCount(0);
      await expect(page.locator("[data-workshop-redline], #ablauf")).toHaveCount(0);
      await expect(page.getByRole("heading", { name: "Ablauf" })).toHaveCount(0);
      await expect(page.locator("[data-case-question]")).toHaveCount(0);
    }
    expect(bandGrounds.size).toBe(9);
  });
});
