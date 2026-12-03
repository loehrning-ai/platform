import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: "reduce" } });

for (const { prefix, toggle, missing } of [
  { prefix: "", toggle: "Kurierdaten fehlen", missing: "2 fehlen" },
  { prefix: "/en", toggle: "Courier data missing", missing: "2 missing" },
]) {
  const demo = `${prefix}/demos/ursachen-mit-ki-finden`;

  test(`the take-home exercise opens directly on the briefing in ${demo}`, async ({ page }) => {
    await page.goto(`${demo}#morgen-check`);
    await expect(page.locator("[data-demo-clock]")).toHaveAttribute("data-beat", "morgen-check");
    const card = page.locator("[data-w07-morning-card]");
    const days = page.getByRole("slider");
    const alerts = card.locator("tr[data-flagged]");
    await expect(card).toHaveAttribute("data-state", "calm");

    for (let day = 0; day < 29 && (await alerts.count()) === 0; day += 1) {
      await days.press("ArrowRight");
    }
    await expect(alerts).toHaveCount(1);
    await expect(card.locator("[data-w07-subject]")).toContainText("2026-11-04");

    await page.getByRole("switch", { name: toggle }).click();
    await expect(card).toHaveAttribute("data-state", "data");
    await expect(card.locator("[data-w07-health]")).toContainText(missing);
    await expect(card.locator("tr[data-unsure]")).toHaveCount(1);
  });
}
