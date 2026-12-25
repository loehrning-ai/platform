import Link from "next/link";
import {
  SITE_H3,
  SITE_LINK,
  SITE_ROW,
  SITE_ROW_TITLE,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { getCourseConfig } from "@/features/courses/core/config";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { AccountPageCopy } from "@/features/account/overview/lib/account-copy";
import {
  KONTO_SECTION_IDS,
  type AccountCourseEntry,
  type CoveredOutcomeGroup,
} from "@/features/account/overview/lib/account-data";
import { RECORD_VERIFICATION_COPY } from "@/features/account/overview/lib/region-copy";
import { KONTO_TEXT, KontoSectionFrame } from "./section-frame";

/**
 * Teilnahmebestätigungen: the records a completed course actually issues.
 *
 * Every entry carries both halves of one record: the course's own certificate
 * route, which issues the document and its verification code, and the
 * course's public verification route, where that code is checked without a
 * sign-in. The second link is what makes the record worth anything to a third
 * party, so it belongs next to the first rather than only on the printed
 * certificate. Both routes come from the course config, because the courses
 * live under different path shapes and do not all issue the same record.
 *
 * The covered-outcome list below states what those completed courses covered,
 * and says plainly that it proves neither mastery nor an accredited
 * qualification.
 */
export function TeilnahmebestaetigungenSection({
  copy,
  locale,
  earnedRecords,
  coveredCount,
  totalOutcomes,
  coveredByCourse,
}: {
  readonly copy: AccountPageCopy;
  readonly locale: Locale;
  readonly earnedRecords: readonly AccountCourseEntry[];
  readonly coveredCount: number;
  readonly totalOutcomes: number;
  readonly coveredByCourse: readonly CoveredOutcomeGroup[];
}) {
  const verification = RECORD_VERIFICATION_COPY[locale];

  return (
    <KontoSectionFrame
      id={KONTO_SECTION_IDS.nachweise}
      title={copy.recordsHeading}
      intro={copy.recordsIntro}
    >
      {earnedRecords.length > 0 ? (
        <ul className="border-b border-hairline">
          {earnedRecords.map((entry) => {
            const config = getCourseConfig(entry.course.slug, locale);
            return (
              <li
                key={entry.course.slug}
                className="border-t border-hairline pb-5 pt-5 first:border-t-0 first:pt-0"
              >
                <Link
                  href={localizeHref(entry.resumeHref, locale)}
                  className={cx(SITE_ROW, "min-h-11")}
                >
                  <span className={SITE_ROW_TITLE}>{entry.course.title}</span>{" "}
                  <span className="mt-2 block text-[1.0625rem] font-bold underline decoration-1 underline-offset-[5px] group-hover:decoration-[3px]">
                    {copy.recordOpen(config.recordNoun.label)}
                  </span>
                </Link>
                <p className={cx(KONTO_TEXT, "mt-1")}>
                  <Link
                    href={localizeHref(
                      `${config.basePath}/verifizierung`,
                      locale,
                    )}
                    className={cx(SITE_LINK, "text-foreground")}
                  >
                    {verification.link}
                  </Link>
                  {": "}
                  {verification.summary}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="max-w-[60ch] text-lg leading-relaxed">
          {copy.recordsEmpty}
        </p>
      )}

      {/* What the completed courses covered. */}
      <h3 id="outcomes-heading" className={cx(SITE_H3, "mt-12 scroll-mt-24")}>
        {copy.outcomesHeading}
      </h3>
      {coveredByCourse.length > 0 ? (
        <>
          <p className={cx(KONTO_TEXT, "mt-2")}>
            {copy.outcomeCount(coveredCount, totalOutcomes)}{" "}
            {copy.outcomeBoundary}
          </p>
          {coveredByCourse.map(({ course, items }) => (
            <div key={course.slug} className="mt-7">
              <h4 className="text-lg font-bold">
                {copy.outcomeSource(course.title)}
              </h4>
              <ul className="mt-3 border-b border-hairline">
                {items.map((outcome) => (
                  <li
                    key={outcome.id}
                    className="border-t border-hairline py-2.5 text-[1.0625rem] leading-relaxed"
                  >
                    {outcome.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      ) : (
        <p className={cx(KONTO_TEXT, "mt-2")}>
          {copy.noOutcomes} {copy.outcomeBoundary}
        </p>
      )}
    </KontoSectionFrame>
  );
}
