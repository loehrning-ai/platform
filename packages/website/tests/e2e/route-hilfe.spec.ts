import { test, expect } from "@playwright/test";
import {
  collectBrowserErrors,
  formatBrowserErrors,
  meaningfulBrowserErrors,
} from "./fixtures/console";

/**
 * /hilfe smoke + interaction (regression coverage, wave 2). Public, login-free
 * Help/FAQ page: a topic index, every question as a heading with its answer in
 * view, and the retained /neuigkeiten handoff. Assertions target ROLES, the
 * topic links, and stable link targets - not exact prose - so a copy refresh
 * stays green while a real regression (missing FAQ list, dead topic link,
 * broken funnel, mobile overflow) fails.
 */

const ROUTE = "/hilfe";

test.describe("/hilfe Help & FAQ", () => {
  test("loads without login, shows the h1, and logs no console error", async ({
    page,
  }) => {
    const errors = collectBrowserErrors(page);
    const response = await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    expect(response?.status(), `status for ${ROUTE}`).toBe(200);
    await expect(page).not.toHaveURL(/\/login/);

    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toContainText("Hilfe");

    const noise = meaningfulBrowserErrors(errors);
    expect(
      noise,
      `console errors on ${ROUTE}\n${formatBrowserErrors(noise)}`,
    ).toEqual([]);
  });

  test("renders the FAQ questions as visible headings", async ({
    page,
  }) => {
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    // Stable subset of FAQ topics, so an emptied/broken FAQ list is caught
    // (not just a container).
    for (const question of [
      "Wo fange ich an?",
      "Brauche ich ein Konto?",
      // Copy lock updated: the heading uses the umbrella term "Abschlussdokumente",
      // which covers both documents the platform issues (Teilnahmebestätigung and
      // the ki-und-gesellschaft record). The fidelity audit found that the Article 4
      // disclaimer must not narrow to one of them, so the heading must stay generic.
      "Was bedeuten die Abschlussdokumente?",
    ] as const) {
      await expect(
        page.getByRole("heading", { name: question, exact: true }),
        `FAQ question missing: ${question}`,
      ).toBeVisible();
    }
  });

  test("a topic link leads to its question and the answer is in view", async ({
    page,
  }) => {
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    await page
      .locator("[data-help-topic-index]")
      .getByRole("link", { name: "Wie funktionieren Quiz und Neuversuche?" })
      .click();
    await expect(page).toHaveURL(/\/hilfe#quiz$/);

    const quiz = page.locator("#quiz");
    await expect(
      quiz.getByRole("heading", {
        name: "Wie funktionieren Quiz und Neuversuche?",
      }),
    ).toBeInViewport();
    await expect(quiz.getByText(/Abschlussquiz läuft auf Zeit/)).toBeInViewport();
  });

  test("topic index resolves the retired limitations route destination", async ({
    page,
  }) => {
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    const index = page.locator("[data-help-topic-index]");
    await expect(index).toBeVisible();
    await expect(index.getByRole("link")).toHaveCount(14);

    const limitsLink = index.getByRole("link", {
      name: "Welche Einschränkungen sind bekannt?",
    });
    await expect(limitsLink).toHaveAttribute("href", "/hilfe#grenzen");
    await limitsLink.click();
    await expect(page).toHaveURL(/\/hilfe#grenzen$/);
    await expect(page.locator("#grenzen")).toBeVisible();
    await expect(page.locator("#grenzen")).toHaveAttribute(
      "data-limit-anchor",
      "true",
    );
    const limitations = page.locator("[data-limitations-ledger]");
    await expect(limitations.locator("ol > li")).toHaveCount(5);
    await expect(limitations.getByText("8. August 2026")).toBeVisible();
    await expect(
      limitations.getByRole("link", { name: "EUR-Lex" }),
    ).toHaveAttribute(
      "href",
      "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744",
    );
  });

  test("provider-free feedback exposes the email fallback and /neuigkeiten", async ({
    page,
  }) => {
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    // Provider-free mode must not advertise the disabled server-backed form.
    // The compact page keeps that channel in the relevant FAQ answer instead
    // of repeating it in a second support card.
    const feedbackAnswer = page.locator("#rueckmeldung");
    await expect(
      feedbackAnswer.getByRole("link", { name: "tim@loehrning.ai" }),
    ).toHaveAttribute("href", "mailto:tim@loehrning.ai");
    await expect(
      feedbackAnswer.getByRole("link", { name: "tim@loehrning.ai" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Feedback-Formular" }),
    ).toHaveCount(0);
    await expect(
      page
        .getByRole("complementary")
        .getByRole("link", { name: "Neuigkeiten", exact: true }),
    ).toHaveAttribute("href", "/neuigkeiten");
  });
});

test.describe("/hilfe mobile", () => {
  test("has no horizontal overflow at 390px and keeps content visible", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Wo fange ich an?" }),
    ).toBeVisible();

    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.scrollingElement?.scrollWidth ?? 0,
      innerWidth: window.innerWidth,
    }));
    expect(
      scrollWidth,
      `horizontal overflow at 390px: scrollWidth ${scrollWidth} > innerWidth ${innerWidth}`,
    ).toBeLessThanOrEqual(innerWidth + 1);
  });
});
