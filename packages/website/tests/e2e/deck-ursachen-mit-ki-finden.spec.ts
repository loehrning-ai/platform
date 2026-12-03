import { expect, type Locator, test } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 720 }, contextOptions: { reducedMotion: "reduce" } });

const editions = ["/workshops/ursachen-mit-ki-finden/slides.html", "/workshops/ursachen-mit-ki-finden/en/slides.html"];

async function expectSwitches(popover: Locator, on: boolean[]) {
  await expect(popover).toBeVisible();
  const read = () => popover.locator(".w07-nx__tgl").evaluateAll((switches) => switches.map((track) => {
    const trackStyle = getComputedStyle(track);
    const fill = getComputedStyle(track, "::before");
    const thumb = getComputedStyle(track, "::after");
    const mv = new DOMMatrix(thumb.transform === "none" ? undefined : thumb.transform);
    const left = parseFloat(thumb.left) + mv.m41;
    const top = parseFloat(thumb.top) + mv.m42;
    const right = parseFloat(trackStyle.width) - left - parseFloat(thumb.width);
    const bottom = parseFloat(trackStyle.height) - top - parseFloat(thumb.height);
    return { on: fill.opacity === "1", rightSide: right < left, centered: Math.abs(top - bottom) < 0.1, inside: Math.min(left, top, right, bottom) >= 2 };
  }));
  await expect.poll(read).toEqual(on.map((state) => ({ on: state, rightSide: state, centered: true, inside: true })));
}

for (const deck of editions) {
  test(`evidence replay preserves the reveal and returns to the exact press in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#step5/2`);
    const dialog = page.getByRole("dialog");
    const austria = dialog.locator('[data-replay-before="step5/2"]');
    const active = page.locator("deck-stage > section[data-deck-active]");
    await page.keyboard.press("e");
    await expect(dialog).toBeVisible();
    await expect(austria).toBeDisabled();
    await page.keyboard.press("ArrowRight");
    await expect(active).toHaveAttribute("data-step-current", "2");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await expect(active).toHaveAttribute("data-step-current", "3");
    await page.evaluate(() => { location.hash = "notes/2"; });
    await expect(active).toHaveAttribute("id", "notes");
    await expect(active).toHaveAttribute("data-step-current", "2");

    await page.locator(".w07-replay-open").click();
    await expect(austria).toBeEnabled();
    await austria.click();
    await expect(page).toHaveURL(/#step5\/2$/);
    const reveal = page.locator('[data-replay-side="after"]');
    const rewind = page.locator('[data-replay-side="before"]');
    await expect(rewind).toHaveAttribute("aria-pressed", "true");
    await reveal.click();
    await expect(active).toHaveAttribute("data-step-current", "3");
    await expect(reveal).toHaveAttribute("aria-pressed", "true");
    await rewind.click();
    await expect(active).toHaveAttribute("data-step-current", "2");
    await page.keyboard.press("Escape");
    await expect(active).toHaveAttribute("id", "notes");
    await expect(active).toHaveAttribute("data-step-current", "2");
    await expect(page.locator(".w07-replay-controls")).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await expect(active).toHaveAttribute("data-step-current", "3");
  });

  test(`Cloudflare stages the outage, possible causes and recovery in ${deck}`, async ({ page }) => {
    const response = await page.goto(`${deck}#cloudflare/0`);
    expect(response?.ok()).toBe(true);
    const slide = page.locator("#cloudflare[data-deck-active]");
    const chapter = (step: number) => slide.locator(`.cf-rail [data-cf-chapter="${step}"]`);
    const possibilities = slide.locator(".cf-hypotheses");
    const finding = slide.locator('[data-id="finding"]');
    const tailClip = slide.locator("#cf-tail-reveal rect");
    const tailScale = () => tailClip.evaluate((rect) => new DOMMatrix(getComputedStyle(rect).transform).a);

    await expect(slide).toHaveAttribute("data-step-total", "2");
    await expect(slide.locator(".cf-main-chart")).toBeVisible();
    await expect(slide.locator(".cf-flicker")).toHaveCount(0);
    await expect(slide.locator(".cf-rail button")).toHaveCount(3);
    await expect(slide.locator("input, .cf-probe")).toHaveCount(0);
    // The signal is still the published curve, not a flat or synthetic square wave.
    const trace = await slide.locator('[clip-path="url(#cf-open-reveal)"] .cf-trace').getAttribute("d");
    expect(trace?.match(/L/g)).toHaveLength(264);
    expect(new Set(trace?.match(/\d+\.?\d*(?=[LM]|$)/g)).size).toBeGreaterThan(100);

    await expect(chapter(0)).toHaveAttribute("aria-current", "step");
    await expect(possibilities).toBeHidden();
    await expect(finding).toBeHidden();
    await expect.poll(tailScale).toBe(0);

    await chapter(1).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#cloudflare\/1$/);
    await expect(chapter(1)).toBeFocused();
    await expect(chapter(1)).toHaveAttribute("aria-current", "step");
    await expect(possibilities).toBeVisible();
    await expect(finding).toBeHidden();
    await expect.poll(tailScale).toBe(0);

    await chapter(2).click();
    await expect(chapter(2)).toHaveAttribute("aria-current", "step");
    await expect(finding).toBeVisible();
    await expect(possibilities).toBeHidden();
    await expect.poll(tailScale).toBe(1);

    await chapter(0).click();
    await expect(page).toHaveURL(/#cloudflare\/0$/);
    await expect(finding).toBeHidden();
    await expect.poll(tailScale).toBe(0);
    await page.keyboard.press("ArrowRight");
    await expect(chapter(1)).toHaveAttribute("aria-current", "step");
    await page.keyboard.press("ArrowRight");
    await expect(chapter(2)).toHaveAttribute("aria-current", "step");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#sivec")).toHaveAttribute("data-deck-active", "");
  });

  test(`named chapters support deep links and accessible navigation in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#silos/0`);
    const current = page.locator("deck-stage > section[data-deck-active]");
    const rail = current.locator("nav.w07-rail");
    const station = (hash: string) => rail.locator(`a[href="#${hash}/0"]`);
    await expect(rail.getByRole("link")).toHaveCount(4);
    await expect(station("silos")).toHaveAttribute("aria-current", "location");
    await expect(rail.locator(".w07-rail__caption")).toContainText("02");
    await station("setup").focus();
    await expect(station("setup").locator(".w07-rail__hint")).toBeVisible();
    await station("setup").press("Enter");
    await expect(current).toHaveAttribute("id", "setup");
    await expect(current).toHaveAttribute("data-step-current", "0");
    await expect(station("setup")).toHaveAttribute("aria-current", "location");
    await station("digest").click();
    await expect(page).toHaveURL(/#digest\/0$/);
    await expect(station("digest")).toHaveAttribute("aria-current", "location");
    await page.keyboard.press("ArrowRight");
    await expect(current).toHaveAttribute("data-step-current", "1");
  });

  test(`three checks build before Sivec's decision in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#tools/0`);
    const slide = page.locator("#tools[data-deck-active]");
    const visible = (locator: Locator) => locator.evaluate((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    for (let press = 1; press <= 3; press += 1) {
      const check = slide.locator(`article[data-zone="mv${press}"]`);
      await expect.poll(() => visible(check)).toBe(false);
      await page.keyboard.press("ArrowRight");
      await expect.poll(() => visible(check)).toBe(true);
    }
    const decision = slide.locator('[data-zone="decision"]');
    await expect.poll(() => visible(decision)).toBe(false);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => visible(decision)).toBe(true);
  });

  test(`withheld courier files cannot erase the order signal in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#limits/0`);
    const slide = page.locator("#limits[data-deck-active]");
    const visible = (locator: Locator) => locator.evaluate((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    const signal = slide.locator('[data-zone="order-signal"]');
    const missing = slide.locator('[data-zone="gone"]');
    await expect(signal).toContainText("23");
    const before = await signal.textContent();
    await expect.poll(() => visible(missing)).toBe(false);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => visible(missing)).toBe(true);
    await expect(missing.locator("code")).toHaveText(["courier_services.csv", "shipments.csv"]);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => visible(slide.locator('[data-prompt="prompts/withheld.md"]'))).toBe(true);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => visible(slide.locator('[data-zone="timing"]'))).toBe(true);
    await expect.poll(() => visible(slide.locator('[data-zone="request"]'))).toBe(true);
    await expect(signal).toHaveText(before ?? "");
  });

  test(`closing slide exposes both room QR codes and matching links in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#yours/6`);
    const slide = page.locator("deck-stage > section[data-deck-active]");
    await page.keyboard.press("ArrowRight");
    await expect(slide).toHaveAttribute("id", "closing");
    await expect(slide.locator(".w07-signature")).toHaveText("loehrning.ai × Brainster");
    const cards = slide.locator(".w07-close__card");
    await expect(cards).toHaveCount(2);
    for (const card of await cards.all()) {
      const link = await card.getAttribute("href");
      await expect(card.locator(".w07-close__qr")).toHaveAttribute("data-w07-qr", link ?? "");
      await expect(card.locator(".w07-close__qr")).toBeVisible();
      const box = await card.locator(".w07-close__qr").boundingBox();
      expect(box?.width).toBeGreaterThan(200);
    }
  });

  test(`the finale resolves all three grounded icons in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#yours/6`);
    const slide = page.locator("#yours[data-deck-active]");
    await expect(slide).toHaveAttribute("data-step-current", "6");
    const icons = slide.locator(".y24-obj svg");
    await expect(icons).toHaveCount(3);
    await expect.poll(() => icons.evaluateAll((nodes) => nodes.every((node) => (node as SVGSVGElement).getBBox().width > 0))).toBe(true);
    await expect(slide.locator(".y24-handoff .y24-pc__l")).toHaveCount(2);
  });

  test(`Austria prediction and outcome are separate presses in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#step5/2`);
    const slide = page.locator("#step5[data-deck-active]");
    const activeText = (locator: Locator) => locator.evaluate((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    const followUp = slide.locator('[data-prompt="prompts/check-austria.md"]');
    const comparison = slide.locator('[data-zone="comparison"]');
    const money = slide.locator('[data-zone="money"]');
    await expect.poll(() => activeText(slide.locator('[data-zone="exp"]'))).toBe(true);
    await expect.poll(() => activeText(followUp)).toBe(false);
    await expect.poll(() => activeText(comparison)).toBe(false);
    await expect.poll(() => activeText(slide.locator('[data-zone="atv"]'))).toBe(false);
    await page.keyboard.press("ArrowRight");
    await expect(slide).toHaveAttribute("data-step-current", "3");
    await expect.poll(() => activeText(followUp)).toBe(true);
    await expect.poll(() => activeText(slide.locator('[data-zone="atv"]'))).toBe(true);
    await expect.poll(() => activeText(comparison)).toBe(true);
    await expect(comparison.locator("[data-country]")).toHaveCount(2);
    await expect.poll(() => activeText(money)).toBe(false);
    const answer = await slide.locator('[data-zone="exp-follow"]').boundingBox();
    const composer = await slide.locator(".cw-comp").boundingBox();
    expect(answer).not.toBeNull();
    expect(composer).not.toBeNull();
    expect(answer!.y + answer!.height).toBeLessThan(composer!.y - 3);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => activeText(comparison)).toBe(false);
    await expect.poll(() => activeText(money)).toBe(true);
  });

  test(`the kit reference follows the database question in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#setup/0`);
    const slide = page.locator("#setup[data-deck-active]");
    const activeText = (locator: Locator) => locator.evaluate((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    const prompt = slide.locator('[data-prompt="prompts/look.md"]');
    const receipt = slide.locator('[data-zone="receipt"]');
    await expect.poll(() => activeText(prompt)).toBe(false);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => activeText(prompt)).toBe(true);
    await expect.poll(() => activeText(receipt)).toBe(false);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => activeText(receipt)).toBe(true);
    await expect(receipt.locator("dd")).toHaveCount(3);
  });

  test(`workshop navigation clears the chapter headings in ${deck}`, async ({ page }) => {
    for (const chapter of ["setup", "digest"]) {
      await page.goto(`${deck}#${chapter}/0`);
      const active = page.locator(`#${chapter}[data-deck-active]`);
      await expect(active.locator("h2")).toBeVisible();
      const back = await page.locator("a.deck-back").boundingBox();
      const heading = await active.locator(".w07-kick").boundingBox();
      expect(back).not.toBeNull();
      expect(heading).not.toBeNull();
      expect(back!.x + back!.width + 2).toBeLessThan(heading!.x);
    }
  });

  test(`MacBook switches and separate data routes in ${deck}`, async ({ page }) => {
    await page.goto(`${deck}#now/1`);

    const slide = page.locator("#now[data-deck-active]");
    const popover = slide.locator(".w07-nx__pop");
    const attachments = slide.locator(".w07-nx > .w07-nx__att--file:visible");
    const tables = slide.locator(".w07-nx__thread > .w07-nx__att--db:visible");

    await expectSwitches(popover, [true, false]);
    await page.keyboard.press("ArrowRight");
    await expect(slide).toHaveAttribute("data-step-current", "2");
    await expectSwitches(popover, [true, false]);
    await expect(attachments).toHaveCount(12);

    await page.keyboard.press("ArrowRight");
    await expect(slide).toHaveAttribute("data-step-current", "3");
    await expectSwitches(popover, [true, true]);
    await expect(attachments).toHaveCount(0);

    await page.keyboard.press("ArrowRight");
    await expect(slide).toHaveAttribute("data-step-current", "4");
    await expect(popover).toBeHidden();
    await expect(slide).not.toContainText("undefined");
    await expect(attachments).toHaveCount(0);
    await expect(tables).toHaveCount(12);
    await expect(tables.first()).not.toContainText(".csv");
    const promptBottom = await slide.locator(".w07-nx__bubble").evaluate((el) => el.getBoundingClientRect().bottom);
    const methodTop = await slide.locator(".w07-nx__tool").evaluate((el) => el.getBoundingClientRect().top);
    expect(methodTop - promptBottom).toBeGreaterThan(3);

    await page.keyboard.press("ArrowLeft");
    await expect(slide).toHaveAttribute("data-step-current", "3");
    await expectSwitches(popover, [true, true]);
    await page.keyboard.press("ArrowLeft");
    await expect(slide).toHaveAttribute("data-step-current", "2");
    await expectSwitches(popover, [true, false]);
    await expect(attachments).toHaveCount(12);
    await expect(tables).toHaveCount(0);
  });
}
