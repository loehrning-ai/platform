"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import "@/components/site/bands.css";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H2,
  SITE_LINK,
} from "@/components/site/classes";
import type { SiteBand } from "@/components/site/page-head";
import { cx } from "@/components/werk/cx";
import { trackKiCheck } from "@/lib/analytics/events";
import type { Locale } from "@/lib/i18n/locale";
import {
  CAN_DO_SCORE,
  KI_CHECK_CONTENT,
  KI_CHECK_FINDINGS,
  KI_CHECK_UI_COPY,
  localizedDimension,
  localizedRating,
  localizedStage,
} from "@/features/ki-check/lib/localization";
import { computeResult } from "@/features/ki-check/lib/scoring";
import { practiceSteps, recommend } from "@/features/ki-check/lib/recommend";
import type {
  Answer,
  DimensionId,
  DimensionResult,
} from "@/features/ki-check/lib/types";
import { KiCheckResultPage } from "./ki-check-result";

/** The band changes with the topic, so a new topic is visible at a glance. */
const TOPIC_BAND: Record<DimensionId, SiteBand> = {
  grundlagen: "acid",
  urteil: "sky",
  recht: "pink",
  verantwortung: "apricot",
  praxis: "blue",
};

/** One circle per question, filled once it is answered. */
function ProgressMarks({
  current,
  answered,
  label,
  valueText,
}: {
  readonly current: number;
  readonly answered: readonly boolean[];
  readonly label: string;
  readonly valueText: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={answered.length}
      aria-valuenow={answered.filter(Boolean).length}
      aria-valuetext={valueText}
      className="flex items-center gap-2"
    >
      {answered.map((done, index) => (
        <span
          key={index}
          className={cx(
            "block size-3.5 rounded-full border-[1.5px] border-[var(--day-ink)]",
            done && "bg-[var(--day-ink)]",
            index === current &&
              "outline-2 outline-offset-2 outline-[var(--day-ink)] outline-solid",
          )}
        />
      ))}
    </div>
  );
}

function OptionMark({ picked }: { readonly picked: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 size-6 shrink-0"
    >
      {picked ? (
        <>
          <circle cx="12" cy="12" r="11" fill="#121212" />
          <path d="m7 12.5 3.4 3.4L17 8.8" stroke="#ffffff" strokeWidth="2.2" />
        </>
      ) : (
        <circle cx="12" cy="12" r="10.25" stroke="#827970" strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function KiCheckClient({
  locale = "de",
  coursesAvailable = true,
}: {
  readonly locale?: Locale;
  /** False while nobody can sign in, so no course behind an account opens. */
  readonly coursesAvailable?: boolean;
}) {
  const questions = KI_CHECK_CONTENT[locale].questions;
  const ui = KI_CHECK_UI_COPY[locale];
  const [hydrated, setHydrated] = useState(false);
  const [index, setIndex] = useState(0);
  // questionId -> chosen option index. Single source of truth for the whole run.
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);

  // Each question and the result have their own heading element, so the ref
  // callback runs when the new one mounts and moves the focus there. The page
  // goes back to its top, because a phone is scrolled down to the button.
  const pendingFocus = useRef(false);
  // The start is counted once per document, not once per restart. Only the
  // step label is sent; the answers never leave the browser.
  const startTracked = useRef(false);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const focusHeading = useCallback((node: HTMLHeadingElement | null) => {
    if (node && pendingFocus.current) {
      pendingFocus.current = false;
      node.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, []);

  const question = questions[index];
  const selected = choices[question?.id] ?? null;
  const isLast = index === questions.length - 1;

  const rawResult = useMemo(() => {
    if (!done) return null;
    const answers: Answer[] = questions
      .filter((q) => choices[q.id] !== undefined)
      .map((q) => ({
        questionId: q.id,
        dimensionId: q.dimensionId,
        score: q.options[choices[q.id]].score,
      }));
    return computeResult(answers);
  }, [done, choices, questions]);

  const result = useMemo(() => {
    if (!rawResult) return null;
    const localizeDimensionResult = (
      dimension: DimensionResult,
    ): DimensionResult => {
      const meta = localizedDimension(locale, dimension.id);
      return {
        ...dimension,
        name: meta.name,
        description: meta.description,
        ratingLabel: localizedRating(locale, dimension.normalizedScore).label,
      };
    };
    const stage = localizedStage(locale, rawResult.stageLevel);
    return {
      ...rawResult,
      stageLabel: stage.label,
      stageBlurb: stage.blurb,
      dimensions: rawResult.dimensions.map(localizeDimensionResult),
      strengths: rawResult.strengths.map(localizeDimensionResult),
      gaps: rawResult.gaps.map(localizeDimensionResult),
    };
  }, [locale, rawResult]);

  const recommendation = rawResult ? recommend(rawResult, locale) : null;

  function pick(optionIndex: number) {
    if (!startTracked.current) {
      startTracked.current = true;
      trackKiCheck("started");
    }
    setChoices((prev) => ({ ...prev, [question.id]: optionIndex }));
  }

  function handleOptionKeyDown(
    optionIndex: number,
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) {
    const lastIndex = question.options.length - 1;
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = optionIndex === lastIndex ? 0 : optionIndex + 1;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = optionIndex === 0 ? lastIndex : optionIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = lastIndex;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    pick(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  }

  function goNext() {
    if (selected === null) return;
    pendingFocus.current = true;
    if (isLast) {
      setDone(true);
      trackKiCheck("completed");
    } else {
      setIndex((i) => i + 1);
    }
  }

  function goBack() {
    if (index === 0) return;
    pendingFocus.current = true;
    setIndex((i) => i - 1);
  }

  function restart() {
    pendingFocus.current = true;
    setChoices({});
    setIndex(0);
    setDone(false);
  }

  if (result && recommendation) {
    const findings = KI_CHECK_FINDINGS[locale];
    const canDo = (q: (typeof questions)[number]) =>
      q.options[choices[q.id]].score >= CAN_DO_SCORE;
    const answered = questions.filter((q) => choices[q.id] !== undefined);
    return (
      <KiCheckResultPage
        locale={locale}
        result={result}
        can={answered.filter(canDo).map((q) => findings[q.id].can)}
        missing={answered
          .filter((q) => !canDo(q))
          .map((q) => findings[q.id].missing)}
        recommendation={recommendation}
        practice={practiceSteps(result, recommendation, locale)}
        coursesAvailable={coursesAvailable}
        headingRef={focusHeading}
        onRestart={restart}
      />
    );
  }

  const position = `${ui.question} ${index + 1} ${ui.of} ${questions.length}`;
  const chosenOption = selected !== null ? question.options[selected] : null;
  const questionHeadingId = `ki-check-question-${question.id}`;

  return (
    <div data-diagnostic-state="question">
      <header
        data-band={TOPIC_BAND[question.dimensionId]}
        className="transition-colors duration-200 motion-reduce:transition-none"
      >
        <div className={cx(SITE_CONTAINER, "pb-7 pt-6 lg:pb-12 lg:pt-12")}>
          <h1 className="text-xl font-bold leading-snug">{ui.quizTitle}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[1.0625rem] lg:mt-10">
            <p role="status" aria-live="polite">
              <span className="font-bold">{position}</span>
              <span className="max-sm:hidden">
                {`, ${ui.topic}: ${localizedDimension(locale, question.dimensionId).name}`}
              </span>
            </p>
            <ProgressMarks
              current={index}
              answered={questions.map((q) => choices[q.id] !== undefined)}
              label={ui.progressLabel}
              valueText={position}
            />
          </div>
          <h2
            key={question.id}
            id={questionHeadingId}
            ref={focusHeading}
            tabIndex={-1}
            className={cx(
              SITE_H2,
              "mt-4 max-w-[40ch] outline-none lg:min-h-[2.16em]",
            )}
          >
            {question.text}
          </h2>
        </div>
      </header>

      <div
        className={cx(
          SITE_CONTAINER,
          "grid gap-x-16 pb-14 pt-2 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:pb-24 lg:pt-6",
        )}
      >
        <div
          key={question.id}
          role="radiogroup"
          aria-labelledby={questionHeadingId}
          data-answer-group
        >
          {question.options.map((option, i) => {
            const isPicked = selected === i;
            return (
              <button
                key={option.text}
                ref={(node) => {
                  optionRefs.current[i] = node;
                }}
                type="button"
                role="radio"
                aria-checked={isPicked}
                tabIndex={isPicked || (selected === null && i === 0) ? 0 : -1}
                disabled={!hydrated}
                onClick={() => pick(i)}
                onKeyDown={(event) => handleOptionKeyDown(i, event)}
                className={cx(
                  "flex min-h-14 w-full cursor-pointer items-start gap-4 border-b border-hairline px-1 py-3.5 text-left text-lg leading-snug outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-foreground sm:px-4 lg:min-h-[4.5rem] lg:items-center lg:py-4 lg:text-xl",
                  isPicked
                    ? "rounded-md shadow-[inset_0_0_0_2px_#121212] max-sm:px-3"
                    : "hover:bg-card-hover",
                )}
                data-answer-option
              >
                <OptionMark picked={isPicked} />
                <span className="min-w-0 break-words">{option.text}</span>
              </button>
            );
          })}
        </div>

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-answer-feedback
          className="min-h-[4.5rem] pt-4 text-[1.0625rem] leading-relaxed lg:pt-5 lg:text-xl"
        >
          {chosenOption ? (
            <p>{chosenOption.meaning}</p>
          ) : (
            <p className="text-muted-foreground">{ui.chooseHint}</p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-3 lg:mt-8">
          <button
            type="button"
            onClick={goNext}
            disabled={!hydrated || selected === null}
            data-primary-action
            className={cx(
              SITE_BUTTON,
              "min-w-36 disabled:cursor-not-allowed disabled:bg-track disabled:text-muted-foreground",
            )}
          >
            {isLast ? ui.result : ui.next}
          </button>
          {hydrated && index > 0 ? (
            <button
              type="button"
              onClick={goBack}
              className={cx(SITE_LINK, "cursor-pointer text-[1.0625rem]")}
            >
              {ui.back}
            </button>
          ) : null}
        </div>

        <p className="mt-7 max-w-[44ch] text-[1.0625rem] leading-relaxed text-muted-foreground lg:mt-8">
          {ui.privacyBody}
        </p>
      </div>
    </div>
  );
}
