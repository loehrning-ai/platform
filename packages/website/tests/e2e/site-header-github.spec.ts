import { test, expect } from "@playwright/test";
import { GITHUB_ORG, TIM_ENTITY } from "../../src/lib/seo/entity";

/**
 * Site chrome contract: the GitHub link that every page carries belongs to the
 * organisation that publishes this platform, not to the maintainer's personal
 * account. It lives in the footer; the header has none.
 *
 * Tim's personal profile is not banned from the site: it stays on /ueber-mich
 * and in the Person entity's sameAs, which is where it is semantically right.
 */
test("the footer's GitHub link points at the organisation, the header has none", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const hrefs = await page
    .locator('footer a[href*="github.com"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLAnchorElement).href),
    );
  // Guard against the assertion passing vacuously if the link is dropped.
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(href.replace(/\/$/, "")).toBe(GITHUB_ORG.url);
  }
  expect(hrefs).not.toContain(TIM_ENTITY.personalGithubUrl);
  await expect(
    page.locator('nav[aria-label="Hauptnavigation"] a[href*="github.com"]'),
  ).toHaveCount(0);
});
