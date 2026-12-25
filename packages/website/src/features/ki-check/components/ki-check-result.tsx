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

function Findings({
  title,
  sentences,
  empty,
}: {
  readonly title: string;
  readonly sentences: readonly string[];
  readonly empty: string;
}) {
  return (
    <section>
      <h2 className={SITE_H2}>{title}</h2>
      {sentences.length > 0 ? (
        <ul className="mt-6 border-b border-hairline">
          {sentences.map((sentence) => (
            <li
              key={sentence}
              className="border-t border-hairline py-3.5 text-lg leading-relaxed"
            >
              {sentence}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 max-w-[56ch] border-t border-hairline pt-3.5 text-lg leading-relaxed text-muted-foreground">
          {empty}
        </p>
      )}
    </section>
  );
}

/** The answer to "Wo stehst du?": what works, what is missing, what to do. */
export function KiCheckResultPage({
  locale,
  result,
  can,
  missing,
  recommendation,
  practice,
  headingRef,
  onRestart,
}: {
  readonly locale: Locale;
  readonly result: KiCheckResult;
  readonly can: readonly string[];
  readonly missing: readonly string[];
  readonly recommendation: KiCheckRecommendation;
  readonly practice: readonly PracticeStep[];
  readonly headingRef: Ref<HTMLHeadingElement>;
  readonly onRestart: () => void;
}) {
  const ui = KI_CHECK_UI_COPY[locale];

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

      <div
        className={cx(
          SITE_CONTAINER,
          "grid gap-x-16 gap-y-14 py-14 lg:grid-cols-2 lg:py-20",
        )}
      >
        <Findings title={ui.canTitle} sentences={can} empty={ui.canEmpty} />
        <Findings
          title={ui.missingTitle}
          sentences={missing}
          empty={ui.missingEmpty}
        />
      </div>

      <section className={SITE_CONTAINER}>
        <h2 className={SITE_H2}>{ui.nextTitle}</h2>
        <ol className="mt-8 border-b border-foreground">
          <li
            className={cx(
              "grid items-center gap-x-16 gap-y-7 border-t border-foreground py-8 lg:py-10",
              Boolean(recommendation.coverImage) && "lg:grid-cols-2",
            )}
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
                {ui.courseAccess}
              </p>
              {/* Only the derived course slug is sent, never an answer. */}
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
                <Link
                  href={recommendation.courseHref}
                  onClick={() =>
                    trackKiCheck("cta_course", recommendation.slug)
                  }
                  className={SITE_LINK}
                >
                  {ui.courseOverview}
                </Link>
              </div>
            </div>
          </li>
          {practice.map((step) => (
            <li
              key={step.href}
              className="grid gap-x-16 gap-y-3 border-t border-foreground py-8 lg:grid-cols-2 lg:py-10"
            >
              <h3 className={cx(SITE_H3, "max-w-[26ch] text-balance")}>
                {step.title}
              </h3>
              <div>
                <p className="max-w-[56ch] text-lg leading-relaxed">
                  {step.body}
                </p>
                <Link
                  href={step.href}
                  prefetch={false}
                  className={cx(SITE_LINK, "mt-2 text-[1.0625rem]")}
                >
                  {step.linkLabel}
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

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
