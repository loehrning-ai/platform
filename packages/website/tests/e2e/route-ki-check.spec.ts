import { test, expect } from "@playwright/test";
import {
  collectBrowserErrors,
  formatBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";
import { QUESTIONS } from "../../src/features/ki-check/lib/questions";
import { computeResult } from "../../src/features/ki-check/lib/scoring";
import {
  practiceSteps,
  recommend,
} from "../../src/features/ki-check/lib/recommend";
import type { Answer } from "../../src/features/ki-check/lib/types";

/**
 * /ki-check - the KI-Check self-assessment (regression coverage).
 * The single live self-assessment surface (/ki-transformation-check 301-redirects
 * here). Covers smoke + console gate, the ten-question wizard, and mobile reflow.
 * Questions, option text and the expected recommendation are derived from the
 * ki-check lib (the source of truth), so a copy edit updates the assertions while
 * a broken quiz-to-course wiring still fails.
 */

const ROUTE = "/ki-check";

/** First-option answers drive a deterministic run (all score 1 -> foundation). */
const ANSWERS: Answer[] = QUESTIONS.map((q) => ({
  questionId: q.id,
  dimensionId: q.dimensionId,
  score: q.options[0].score,
}));

/** Collect real (non-noise) console + page errors from load onward. */
test.describe("/ki-check", () => {
  test("smoke: loads 200 with an h1 and the first question, no console error", async ({
    page,
  }) => {
    const errors = collectBrowserErrors(page);
    const res = await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    expect(res?.status(), `status for ${ROUTE}`).toBe(200);
    expect(page.url(), "must not redirect to login").not.toContain("/login");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // The client wizard mounted: first question heading + live progress counter.
    await expect(
      page.getByRole("heading", { name: QUESTIONS[0].text }),
    ).toBeVisible();
    await expect(
      page.getByText(`Frage 1 von ${QUESTIONS.length}`),
    ).toBeVisible();

    expect(
      meaningfulBrowserErrors(errors),
      `console errors on ${ROUTE}`,
    ).toEqual([]);
  });

  test("interaction: answering every question reveals the recommended course", async ({
    page,
  }) => {
    // Ten animated question transitions can exceed Playwright's 30s default
    // under a fully loaded mobile WebKit run while still progressing normally.
    test.setTimeout(90_000);
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    // Walk the wizard; assert it advances exactly one question per answer.
    for (let i = 0; i < QUESTIONS.length; i++) {
      const q = QUESTIONS[i];
      const heading = page.getByRole("heading", { name: q.text });
      await expect(heading).toBeVisible();
      await expect(
        page.getByText(`Frage ${i + 1} von ${QUESTIONS.length}`),
      ).toBeVisible();

      const option = page.getByRole("radio", {
        name: q.options[0].text,
        exact: true,
      });
      const isLast = i === QUESTIONS.length - 1;
      const advance = page.getByRole("button", {
        name: isLast ? "Zum Ergebnis" : "Weiter",
        exact: true,
      });
      await option.click();
      await expect(option).toHaveAttribute("aria-checked", "true");
      await expect(advance).toBeEnabled();
      await advance.evaluate((node) =>
        node.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: "auto",
        }),
      );
      await expect(advance).toBeInViewport({ ratio: 1 });
      await advance.click();

      if (!isLast) {
        await expect(
          page.getByRole("heading", { name: QUESTIONS[i + 1].text }),
        ).toBeVisible();
      }
    }

    // Result screen carries the course the pure recommender picks for ANSWERS.
    const result = computeResult(ANSWERS);
    const expected = recommend(result);
    const main = page.getByRole("main");

    await expect(
      main.getByRole("heading", { level: 3, name: expected.courseTitle }),
    ).toBeVisible();

    // Provider-free mode has no sign-in, so the course cannot be started. The
    // main action is the first task that works without an account.
    const [firstTask] = practiceSteps(result, expected);
    const cta = main.locator("[data-primary-action]");
    await expect(cta).toHaveCount(1);
    await expect(cta).toBeVisible();
    await expect(cta).toHaveText(firstTask.linkLabel);
    await expect(cta).toHaveAttribute("href", firstTask.href);
    await expect(
      main.getByRole("link", { name: "Kurs starten" }),
    ).toHaveCount(0);
    await expect(
      main.getByRole("link", { name: "Mehr über den Kurs" }),
    ).toHaveAttribute("href", expected.courseHref);

    // Reset returns to question 1 (proves the control is wired, not decorative).
    const reset = main.getByRole("button", { name: "Check erneut starten" });
    const firstQuestion = page.getByRole("heading", { name: QUESTIONS[0].text });
    await expect(async () => {
      await reset.click();
      await expect(firstQuestion).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 30_000 });
    await expect(
      page.getByText(`Frage 1 von ${QUESTIONS.length}`),
    ).toBeVisible();
  });

  test("mobile: no horizontal overflow at 390px with the wizard visible", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("radio", {
        name: QUESTIONS[0].options[0].text,
        exact: true,
      }),
    ).toBeVisible();

    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: (document.scrollingElement ?? document.documentElement)
        .scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(
      scrollWidth,
      `horizontal overflow at 390px: scrollWidth ${scrollWidth} > innerWidth ${innerWidth}`,
    ).toBeLessThanOrEqual(innerWidth + 1);
  });
});
