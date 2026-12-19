import deQuestions from "../../../content/ki-fuehrerschein/quiz/questions.json";
import enQuestions from "../../../content/ki-fuehrerschein/en/quiz/questions.json";
import type { Locale } from "@/lib/i18n/locale";

/**
 * The question behind "Probier es": one real single-choice item from the
 * KI-Führerschein quiz, read at build time. The option order is the file's
 * order, never shuffled, so the page renders the same on every request. The
 * id is pinned: if the content changes shape, the unit test and this
 * function fail loudly instead of rendering a broken card.
 */
export const HOME_TRY_QUESTION_ID = "q_w06";

interface RawOption {
  readonly id: string;
  readonly text: string;
  readonly isCorrect: boolean;
}

interface RawQuestion {
  readonly id: string;
  readonly questionType: string;
  readonly questionText: string;
  readonly answerOptions: readonly RawOption[];
  readonly explanation: string;
}

export interface HomeTryOption {
  readonly id: string;
  readonly text: string;
  readonly correct: boolean;
}

export interface HomeTryQuestion {
  readonly id: string;
  readonly question: string;
  readonly options: readonly HomeTryOption[];
  readonly explanation: string;
}

const SOURCES: Readonly<Record<Locale, readonly RawQuestion[]>> = {
  de: deQuestions as readonly RawQuestion[],
  en: enQuestions as readonly RawQuestion[],
};

export function homeTryQuestion(locale: Locale): HomeTryQuestion {
  const raw = SOURCES[locale].find(
    (question) => question.id === HOME_TRY_QUESTION_ID,
  );
  if (!raw || raw.questionType !== "single_choice") {
    throw new Error(
      `Home try question ${HOME_TRY_QUESTION_ID} is missing or not single choice (${locale}).`,
    );
  }
  const correct = raw.answerOptions.filter((option) => option.isCorrect);
  if (raw.answerOptions.length < 2 || correct.length !== 1) {
    throw new Error(
      `Home try question ${HOME_TRY_QUESTION_ID} needs 2+ options and exactly one correct (${locale}).`,
    );
  }
  return {
    id: raw.id,
    question: raw.questionText,
    options: raw.answerOptions.map((option) => ({
      id: option.id,
      text: option.text,
      correct: option.isCorrect,
    })),
    explanation: raw.explanation,
  };
}
