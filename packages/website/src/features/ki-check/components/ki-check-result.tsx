import type { Ref } from "react";
import Image from "next/image";
import Link from "next/link";
import "@/components/site/bands.css";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { trackKiCheck } from "@/lib/analytics/events";
import type { Locale } from "@/lib/i18n/locale";
import { KI_CHECK_UI_COPY } from "@/features/ki-check/lib/localization";
import type {
  KiCheckRecommendation,
  PracticeStep,
} from "@/features/ki-check/lib/recommend";
import type { KiCheckResult } from "@/features/ki-check/lib/types";
import { DimensionBars } from "./dimension-bars";

/** A list that stands alone gets its heading on the left, like other rows. */
function Findings({
  title,
  sentences,
  alone,
}: {
  readonly title: string;
  readonly sentences: readonly string[];
  readonly alone: boolean;
}) {
  return (
    <section
      className={cx(
        alone && "lg:col-span-2 lg:grid lg:grid-cols-2 lg:gap-x-16",
      )}
    >
      <h2 className={SITE_H2}>{title}</h2>
      <ul
        className={cx(
          "mt-6 border-b border-hairline",
          alone && "lg:mt-0",
        )}
      >
        {sentences.map((sentence) => (
          <li
            key={sentence}
            className="border-t border-hairline py-3.5 text-lg leading-relaxed"
          >
            {sentence}
          </li>
        ))}
      </ul>
    </section>
  );
}

const STEP_ROW = "grid gap-x-16 border-t border-foreground py-8 lg:py-10";

function CourseStep({
  locale,
  recommendation,
  available,
}: {
  readonly locale: Locale;
  readonly recommendation: KiCheckRecommendation;
  readonly available: boolean;
}) {
  const ui = KI_CHECK_UI_COPY[locale];
  // Only the derived course slug is sent, never an answer.
  const overview = (
    <Link
      href={recommendation.courseHref}
      onClick={() => trackKiCheck("cta_course", recommendation.slug)}
      className={SITE_LINK}
    >
      {ui.courseOverview}
    </Link>
  );

  return (
    <li
      className={cx(
        STEP_ROW,
        "items-center gap-y-7",
        Boolean(recommendation.coverImage) && "lg:grid-cols-2",
      )}
      data-ki-check-course
    >
      {recommendation.coverImage ? (
        <Image
          src={recommendation.coverImage}
          alt={recommendation.coverImageAlt}
          width={1440}
          height={630}
          sizes="(min-width: 1280px) 35rem, (min-width: 1024px) 45vw, 100vw"
          className="h-auto w-full"
        />
      ) : null}
      <div>
        <h3 className={cx(SITE_H3, "lg:text-3xl")}>
          {recommendation.courseTitle}
        </h3>
        <p className="mt-3 max-w-[56ch] text-lg leading-relaxed">
          {recommendation.reasoning}
        </p>
        <p className="mt-2 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
          {available ? ui.courseAccess : ui.courseUnavailable}
        </p>
        {available ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href={recommendation.startHref}
              prefetch={false}
              data-primary-action
              onClick={() => trackKiCheck("cta_start", recommendation.slug)}
              className={SITE_BUTTON}
            >
              {ui.startCourse}
            </Link>
            {overview}
          </div>
        ) : (
          <div className="mt-2">{overview}</div>
        )}
      </div>
    </li>
  );
}

function PracticeRow({
  step,
  primary,
}: {
  readonly step: PracticeStep;
  readonly primary: boolean;
}) {
  return (
    <li className={cx(STEP_ROW, "gap-y-3 lg:grid-cols-2")}>
      <h3 className={cx(SITE_H3, "max-w-[26ch] text-balance")}>{step.title}</h3>
      <div>
        <p className="max-w-[56ch] text-lg leading-relaxed">{step.body}</p>
        <Link
          href={step.href}
          prefetch={false}
          data-primary-action={primary ? "" : undefined}
          className={
            primary
              ? cx(SITE_BUTTON, "mt-5")
              : cx(SITE_LINK, "mt-2 text-[1.0625rem]")
          }
        >
          {step.linkLabel}
        </Link>
      </div>
    </li>
  );
}

/**
 * The answer to "Wo stehst du?": what to do next, then what works and what is
 * missing. The course comes first. While it cannot be opened, the practice
 * steps come first, because they work without an account.
 */
export function KiCheckResultPage({
  locale,
  result,
  can,
  missing,
  recommendation,
  practice,
  coursesAvailable,
  headingRef,
  onRestart,
}: {
  readonly locale: Locale;
  readonly result: KiCheckResult;
  readonly can: readonly string[];
  readonly missing: readonly string[];
  readonly recommendation: KiCheckRecommendation;
  readonly practice: readonly PracticeStep[];
  readonly coursesAvailable: boolean;
  readonly headingRef: Ref<HTMLHeadingElement>;
  readonly onRestart: () => void;
}) {
  const ui = KI_CHECK_UI_COPY[locale];
  const courseStep = (
    <CourseStep
      locale={locale}
      recommendation={recommendation}
      available={coursesAvailable}
    />
  );

  return (
    <div data-diagnostic-state="result">
      <header data-band="acid">
        <div className={cx(SITE_CONTAINER, "pb-12 pt-10 lg:pb-20 lg:pt-20")}>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className={cx(SITE_H1, "outline-none")}
          >
            {ui.resultTitle}
          </h1>
          <p className="mt-6 max-w-[46ch] text-xl leading-relaxed sm:text-2xl">
            {result.stageBlurb}
          </p>
          <p className="mt-5 max-w-[60ch] text-[1.0625rem] leading-relaxed">
            {ui.overall(
              Math.round(result.compositeScore),
              result.stageLevel,
              result.stageLabel,
            )}{" "}
            {ui.selfAssessment}
          </p>
        </div>
      </header>

      <section className={cx(SITE_CONTAINER, "pt-14 lg:pt-20")}>
        <h2 className={SITE_H2}>{ui.nextTitle}</h2>
        <ol className="mt-8 border-b border-foreground">
          {coursesAvailable ? courseStep : null}
          {practice.map((step, index) => (
            <PracticeRow
              key={step.href}
              step={step}
              primary={!coursesAvailable && index === 0}
            />
          ))}
          {coursesAvailable ? null : courseStep}
        </ol>
      </section>

      <div
        className={cx(
          SITE_CONTAINER,
          "grid gap-x-16 gap-y-14 pt-16 lg:grid-cols-2 lg:pt-24",
        )}
      >
        {can.length > 0 ? (
          <Findings
            title={ui.canTitle}
            sentences={can}
            alone={missing.length === 0}
          />
        ) : null}
        {missing.length > 0 ? (
          <Findings
            title={ui.missingTitle}
            sentences={missing}
            alone={can.length === 0}
          />
        ) : null}
      </div>

      <section className={cx(SITE_CONTAINER, "pb-16 pt-16 lg:pb-28 lg:pt-24")}>
        <h2 className={SITE_H2}>{ui.fieldsTitle}</h2>
        <div className="mt-8">
          <DimensionBars
            dimensions={result.dimensions}
            valueLabel={ui.outOfHundred}
          />
        </div>
        <details className="mt-6" data-method-limits>
          <summary className="flex min-h-11 w-fit cursor-pointer items-center font-bold underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground [&::-webkit-details-marker]:hidden">
            {ui.methodSummary}
          </summary>
          <p className="mt-2 max-w-[65ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
            {ui.methodBody} {ui.privacyBody}
          </p>
        </details>
        <button
          type="button"
          onClick={onRestart}
          className={cx(SITE_BUTTON_QUIET, "mt-8")}
        >
          {ui.restart}
        </button>
      </section>
    </div>
  );
}
