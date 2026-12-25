import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { KiCheckClient } from "@/features/ki-check/components/ki-check-client";
import {
  KI_CHECK_CONTENT,
  KI_CHECK_FINDINGS,
} from "@/features/ki-check/lib/localization";
import { QUESTIONS } from "@/features/ki-check/lib/questions";
import { trackKiCheck } from "@/lib/analytics/events";
import {
  ANALYTICS_COURSE_SLUGS,
  ANALYTICS_KI_CHECK_STEPS,
} from "@/lib/analytics/registry";

vi.mock("@/lib/analytics/events", () => ({ trackKiCheck: vi.fn() }));

const trackKiCheckMock = vi.mocked(trackKiCheck);
const scrollToMock = vi.fn();
vi.stubGlobal("scrollTo", scrollToMock);

afterEach(() => {
  cleanup();
  trackKiCheckMock.mockClear();
  scrollToMock.mockClear();
});

/** Answer the current question with its first option, then advance. */
function answerFirstAndAdvance(
  question: (typeof QUESTIONS)[number],
  isLast: boolean,
) {
  fireEvent.click(
    screen.getByRole("radio", { name: question.options[0].text }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: isLast ? "Zum Ergebnis" : "Weiter" }),
  );
}

describe("KiCheckClient", () => {
  it("shows one question at a time and requires a choice before advancing", () => {
    render(<KiCheckClient />);

    expect(
      screen.getByRole("heading", { level: 1, name: "KI-Check: Wo stehst du?" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Frage 1 von 10")).toBeVisible();
    const progress = screen.getByRole("progressbar", {
      name: "Fortschritt im KI-Check",
    });
    expect(progress).toHaveAttribute("aria-valuetext", "Frage 1 von 10");
    expect(progress).toHaveAttribute("aria-valuenow", "0");
    expect(progress).toHaveAttribute("aria-valuemax", "10");

    // First question visible; the next question is not.
    expect(
      screen.getByRole("heading", { level: 2, name: QUESTIONS[0].text }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 2, name: QUESTIONS[1].text }),
    ).not.toBeInTheDocument();

    // "Weiter" is disabled until an option is picked.
    expect(screen.getByRole("button", { name: "Weiter" })).toBeDisabled();
    expect(
      document.querySelectorAll(
        '[data-diagnostic-state="question"] [data-primary-action]',
      ),
    ).toHaveLength(1);
    fireEvent.click(
      screen.getByRole("radio", { name: QUESTIONS[0].options[0].text }),
    );
    expect(screen.getByRole("button", { name: "Weiter" })).toBeEnabled();
  });

  it("reveals the picked option's meaning", () => {
    render(<KiCheckClient />);
    const meaning = QUESTIONS[0].options[0].meaning;
    expect(screen.queryByText(meaning)).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("radio", { name: QUESTIONS[0].options[0].text }),
    );
    const feedback = document.querySelector("[data-answer-feedback]");
    expect(feedback).toHaveAttribute("aria-live", "polite");
    expect(feedback).toHaveTextContent(meaning);
  });

  it("uses radio semantics and arrow keys to move and select", () => {
    render(<KiCheckClient />);
    const radios = screen.getAllByRole("radio");

    expect(screen.getByRole("radiogroup")).toHaveAccessibleName(
      QUESTIONS[0].text,
    );
    expect(radios[0]).toHaveAttribute("tabindex", "0");
    expect(radios[1]).toHaveAttribute("tabindex", "-1");

    radios[0].focus();
    fireEvent.keyDown(radios[0], { key: "ArrowDown" });

    expect(radios[1]).toHaveFocus();
    expect(radios[1]).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("button", { name: "Weiter" })).toBeEnabled();
  });

  it("moves focus and the page to the top of each new question and of the result", () => {
    render(<KiCheckClient />);

    for (let i = 0; i < QUESTIONS.length; i += 1) {
      const heading = screen.getByRole("heading", {
        level: 2,
        name: QUESTIONS[i].text,
      });
      if (i > 0) expect(heading).toHaveFocus();
      expect(scrollToMock).toHaveBeenCalledTimes(i);
      answerFirstAndAdvance(QUESTIONS[i], i === QUESTIONS.length - 1);
    }

    expect(
      screen.getByRole("heading", { level: 1, name: "Hier stehst du gerade" }),
    ).toHaveFocus();
    expect(scrollToMock).toHaveBeenCalledTimes(QUESTIONS.length);
    expect(scrollToMock).toHaveBeenLastCalledWith({
      top: 0,
      behavior: "instant",
    });
  });

  it("renders a composite score, a stage and a course recommendation", () => {
    render(<KiCheckClient />);
    for (let i = 0; i < QUESTIONS.length; i += 1) {
      answerFirstAndAdvance(QUESTIONS[i], i === QUESTIONS.length - 1);
    }

    // All-lowest answers -> composite 0, stage 1 "Neugierig", foundation course.
    expect(
      screen.getByText(
        /Dein Gesamtwert ist 0 von 100\. Das ist Stufe 1 von 5: Neugierig\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Deine nächsten Schritte" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "KI-Führerschein" }),
    ).toBeInTheDocument();
    expect(screen.getByText("So wird das Ergebnis berechnet")).toBeVisible();

    const start = screen.getByRole("link", { name: /Kurs starten/ });
    expect(start).toHaveAttribute("href", "/ki-fuehrerschein/kurs");
    expect(
      document.querySelectorAll(
        '[data-diagnostic-state="result"] [data-primary-action]',
      ),
    ).toHaveLength(1);
  });

  it("says in sentences what works and what is missing", () => {
    render(<KiCheckClient />);
    // The top answer to the first question, the lowest to all the others.
    fireEvent.click(
      screen.getByRole("radio", { name: QUESTIONS[0].options[3].text }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    for (let i = 1; i < QUESTIONS.length; i += 1) {
      answerFirstAndAdvance(QUESTIONS[i], i === QUESTIONS.length - 1);
    }

    const listAfter = (name: string) =>
      within(
        screen.getByRole("heading", { level: 2, name })
          .parentElement as HTMLElement,
      )
        .getAllByRole("listitem")
        .map((item) => item.textContent);
    const findings = KI_CHECK_FINDINGS.de;
    expect(listAfter("Das kannst du schon")).toEqual([
      findings[QUESTIONS[0].id].can,
    ]);
    expect(listAfter("Das fehlt dir noch")).toEqual(
      QUESTIONS.slice(1).map(({ id }) => findings[id].missing),
    );
  });

  it.each([
    [0, "Das fehlt dir noch", "Das kannst du schon"],
    [3, "Das kannst du schon", "Das fehlt dir noch"],
  ] as const)(
    "shows no empty list when every answer is option %i",
    (option, shown, hidden) => {
      render(<KiCheckClient />);
      QUESTIONS.forEach((question, i) => {
        fireEvent.click(
          screen.getByRole("radio", { name: question.options[option].text }),
        );
        fireEvent.click(
          screen.getByRole("button", {
            name: i === QUESTIONS.length - 1 ? "Zum Ergebnis" : "Weiter",
          }),
        );
      });
      const list = screen.getByRole("heading", { level: 2, name: shown })
        .parentElement as HTMLElement;
      expect(within(list).getAllByRole("listitem")).toHaveLength(
        QUESTIONS.length,
      );
      expect(
        screen.queryByRole("heading", { level: 2, name: hidden }),
      ).not.toBeInTheDocument();
    },
  );

  it("gives every topic its score and rating as text", () => {
    render(<KiCheckClient />);
    for (let i = 0; i < QUESTIONS.length; i += 1) {
      answerFirstAndAdvance(QUESTIONS[i], i === QUESTIONS.length - 1);
    }

    const rows = within(
      document.querySelector("[data-ki-check-values]") as HTMLElement,
    ).getAllByRole("listitem");
    expect(rows).toHaveLength(KI_CHECK_CONTENT.de.dimensions.length);
    KI_CHECK_CONTENT.de.dimensions.forEach(({ name }, index) => {
      expect(
        within(rows[index]).getByRole("heading", { level: 3, name }),
      ).toBeInTheDocument();
      expect(rows[index]).toHaveTextContent("0 von 100");
      expect(rows[index]).toHaveTextContent("Startpunkt");
    });
  });

  it("offers two things to try on this site after the course", () => {
    render(<KiCheckClient />);
    for (let i = 0; i < QUESTIONS.length; i += 1) {
      answerFirstAndAdvance(QUESTIONS[i], i === QUESTIONS.length - 1);
    }

    expect(
      screen.getByRole("link", { name: "Zur Aufgabe mit dem Ausweis" }),
    ).toHaveAttribute("href", "/tests/nachschlagen");
    expect(
      screen.getByRole("link", { name: "Zur Aufgabe mit den Nachrichten" }),
    ).toHaveAttribute("href", "/tests/nachrichten");
  });

  it.each([
    [
      "de",
      "Zur Aufgabe mit dem Ausweis",
      "/tests/nachschlagen",
      "Mehr über den Kurs",
      "Kurs starten",
      /Zurzeit ist keine Anmeldung freigeschaltet/,
    ],
    [
      "en",
      "Go to the ID card task",
      "/en/tests/nachschlagen",
      "More about the course",
      "Start course",
      /Sign-in is switched off at the moment/,
    ],
  ] as const)(
    "puts an open task first while no course can be started (%s)",
    (locale, taskName, taskHref, overviewName, startName, note) => {
      render(<KiCheckClient locale={locale} coursesAvailable={false} />);
      const questions = KI_CHECK_CONTENT[locale].questions;
      questions.forEach((question, i) => {
        fireEvent.click(
          screen.getByRole("radio", { name: question.options[0].text }),
        );
        const [advance] = document.querySelectorAll("[data-primary-action]");
        fireEvent.click(advance);
        if (i < questions.length - 1) {
          expect(
            screen.getByRole("heading", { name: questions[i + 1].text }),
          ).toBeInTheDocument();
        }
      });

      const primary = document.querySelectorAll(
        '[data-diagnostic-state="result"] [data-primary-action]',
      );
      expect(primary).toHaveLength(1);
      expect(primary[0]).toHaveAccessibleName(taskName);
      expect(primary[0]).toHaveAttribute("href", taskHref);
      // The course stays visible as the last step, without its dead start link.
      const course = document.querySelector(
        "[data-ki-check-course]",
      ) as HTMLElement;
      expect(course.nextElementSibling).toBeNull();
      expect(course).toHaveTextContent(note);
      expect(
        within(course).getByRole("link", { name: overviewName }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: startName }),
      ).not.toBeInTheDocument();
    },
  );

  it("returns focus to the first question after a restart", () => {
    render(<KiCheckClient />);
    for (let i = 0; i < QUESTIONS.length; i += 1) {
      answerFirstAndAdvance(QUESTIONS[i], i === QUESTIONS.length - 1);
    }

    fireEvent.click(
      screen.getByRole("button", { name: /Check erneut starten/ }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: QUESTIONS[0].text }),
    ).toHaveFocus();
  });

  it("lets the user step back to revise an earlier answer", () => {
    render(<KiCheckClient />);
    answerFirstAndAdvance(QUESTIONS[0], false);

    // On question 2, go back.
    expect(
      screen.getByRole("heading", { level: 2, name: QUESTIONS[1].text }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Zurück/ }));

    // Question 1 again, previous choice still selected (Weiter enabled).
    expect(
      screen.getByRole("heading", { level: 2, name: QUESTIONS[0].text }),
    ).toHaveFocus();
    expect(screen.getByRole("button", { name: "Weiter" })).toBeEnabled();
  });

  it("renders the complete English question and result flow with localized links", () => {
    const questions = KI_CHECK_CONTENT.en.questions;
    render(<KiCheckClient locale="en" />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "AI check: where do you stand?",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: questions[0].text }),
    ).toBeInTheDocument();

    for (let index = 0; index < questions.length; index += 1) {
      fireEvent.click(
        screen.getByRole("radio", { name: questions[index].options[0].text }),
      );
      fireEvent.click(
        screen.getByRole("button", {
          name: index === questions.length - 1 ? "View result" : "Next",
        }),
      );
    }

    expect(
      screen.getByRole("heading", { level: 1, name: "Where you stand now" }),
    ).toHaveFocus();
    expect(
      screen.getByText(/That is level 1 of 5: Starting\./),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Everyday AI Literacy" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start course/ })).toHaveAttribute(
      "href",
      "/en/ki-fuehrerschein/kurs",
    );
  });

  describe("analytics", () => {
    function completeRun() {
      for (let i = 0; i < QUESTIONS.length; i += 1) {
        answerFirstAndAdvance(QUESTIONS[i], i === QUESTIONS.length - 1);
      }
    }

    it("counts the start once per mount, even across re-picks and restarts", () => {
      render(<KiCheckClient />);
      const radios = screen.getAllByRole("radio");
      fireEvent.click(radios[0]);
      fireEvent.click(radios[1]);
      fireEvent.keyDown(radios[1], { key: "ArrowDown" });
      completeRun();
      fireEvent.click(
        screen.getByRole("button", { name: /Check erneut starten/ }),
      );
      completeRun();

      const started = trackKiCheckMock.mock.calls.filter(
        ([step]) => step === "started",
      );
      expect(started).toEqual([["started"]]);
      expect(
        trackKiCheckMock.mock.calls.filter(([step]) => step === "completed"),
      ).toEqual([["completed"], ["completed"]]);
    });

    it("sends only step labels and the recommended course slug, never answers", () => {
      render(<KiCheckClient />);
      completeRun();
      for (const name of [/Kurs starten/, /Mehr über den Kurs/]) {
        const link = screen.getByRole("link", { name });
        // Keep jsdom from attempting a navigation; the click still bubbles.
        link.addEventListener("click", (event) => event.preventDefault());
        fireEvent.click(link);
      }

      const steps = trackKiCheckMock.mock.calls.map(([step]) => step);
      expect(steps).toEqual(["started", "completed", "cta_start", "cta_course"]);

      const questionIds = new Set<string>(QUESTIONS.map((q) => q.id));
      const optionTexts = new Set<string>(
        QUESTIONS.flatMap((q) => q.options.map((o) => o.text)),
      );
      for (const call of trackKiCheckMock.mock.calls) {
        expect(call.length).toBeLessThanOrEqual(2);
        const [step, course] = call;
        expect(ANALYTICS_KI_CHECK_STEPS).toContain(step);
        if (step === "started" || step === "completed") {
          expect(course).toBeUndefined();
        } else {
          expect(ANALYTICS_COURSE_SLUGS).toContain(course);
        }
        for (const arg of call) {
          expect(typeof arg === "string" || arg === undefined).toBe(true);
          if (typeof arg !== "string") continue;
          expect(questionIds.has(arg)).toBe(false);
          expect(optionTexts.has(arg)).toBe(false);
        }
      }
    });

    it("does not count anything before the first answer", () => {
      render(<KiCheckClient />);
      expect(trackKiCheckMock).not.toHaveBeenCalled();
    });
  });
});
