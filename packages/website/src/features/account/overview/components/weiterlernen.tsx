import Link from "next/link";
import "@/components/site/bands.css";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H3,
  SITE_ROW,
  SITE_ROW_TITLE,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { AccountPageCopy } from "../lib/account-copy";
import { ImportProgressIsland } from "./import-progress-island";
import { KONTO_SECTION_IDS, type AccountCourseEntry } from "../lib/account-data";

/**
 * Weiterlernen: the one learning thread across devices.
 *
 * The next step, three honest totals beside it, and the reference material
 * that stays useful even when the record itself cannot be read. The outage
 * alert lives here rather than above the regions because this is the region it
 * replaces: an unreadable record must not be rendered as an empty one, and an
 * auth outage must never sign a learner out of a page they are entitled to
 * see.
 *
 * The page's one client island sits in the same branch as the totals. It
 * offers this browser's anonymous learning namespace to the account, and it
 * belongs only where the account's own record could actually be read: an
 * import cannot honestly be offered against a record the page just failed to
 * load, and it would fail against the same backend on the way to the server.
 */
export function WeiterlernenSection({
  copy,
  locale,
  progressUnavailable,
  authUnavailable,
  coursesDone,
  courseCount,
  coveredCount,
  totalOutcomes,
  updatedAt,
  nextCourse,
}: {
  readonly copy: AccountPageCopy;
  readonly locale: Locale;
  readonly progressUnavailable: boolean;
  readonly authUnavailable: boolean;
  readonly coursesDone: number;
  readonly courseCount: number;
  readonly coveredCount: number;
  readonly totalOutcomes: number;
  readonly updatedAt: string | null;
  readonly nextCourse: AccountCourseEntry | null;
}) {
  const heading = (
    <h2 id="konto-weiterlernen-heading" className={SITE_H3}>
      {copy.continueHeading}
    </h2>
  );
  const totals = [
    [copy.coursesCompleted, copy.countOfTotal(coursesDone, courseCount)],
    [copy.outcomesCovered, copy.countOfTotal(coveredCount, totalOutcomes)],
    [
      copy.lastSynchronized,
      updatedAt
        ? new Date(updatedAt).toLocaleDateString(
            locale === "de" ? "de-DE" : "en-GB",
          )
        : copy.noSavedProgress,
    ],
  ] as const;

  return (
    <section
      id={KONTO_SECTION_IDS.weiterlernen}
      aria-labelledby="konto-weiterlernen-heading"
      className="scroll-mt-24"
    >
      {progressUnavailable ? (
        <div className={cx(SITE_CONTAINER, "py-10 lg:py-16")}>
          {heading}
          <div role="alert" className="mt-4">
            <p className="text-xl font-bold">
              {authUnavailable
                ? copy.authUnavailableTitle
                : copy.unavailableTitle}
            </p>
            <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-muted-foreground">
              {authUnavailable
                ? copy.authUnavailableBody
                : copy.unavailableBody}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div data-band="sky">
            <div
              className={cx(
                SITE_CONTAINER,
                "grid items-end gap-x-16 gap-y-10 py-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:py-20",
              )}
            >
              <div data-konto-next={nextCourse ? "course" : "complete"}>
                {heading}
                {nextCourse ? (
                  <>
                    <p className={cx(SITE_H1, "mt-3 max-w-[16ch] break-words")}>
                      {nextCourse.course.title}
                    </p>
                    <p className="mt-5 max-w-[52ch] text-lg leading-relaxed sm:text-xl">
                      {nextCourse.course.tagline}{" "}
                      {copy.continueProgress(
                        nextCourse.done,
                        nextCourse.course.totalLessons,
                      )}
                    </p>
                    <Link
                      href={localizeHref(
                        nextCourse.started
                          ? nextCourse.resumeHref
                          : nextCourse.course.startHref,
                        locale,
                      )}
                      className={cx(SITE_BUTTON, "mt-7 min-w-40")}
                    >
                      {nextCourse.started ? copy.resume : copy.start}
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="mt-3 max-w-[36ch] text-xl leading-relaxed sm:text-2xl">
                      {copy.allComplete}
                    </p>
                    <Link
                      href={localizeHref("/buecher", locale)}
                      className={cx(SITE_BUTTON, "mt-7")}
                    >
                      {copy.booksLink}
                    </Link>
                  </>
                )}
              </div>
              <dl className="border-b border-[var(--day-ink)]">
                {totals.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-[var(--day-ink)] py-3.5"
                  >
                    <dt className="text-[1.0625rem]">{label}</dt>
                    <dd className="font-headline text-2xl font-semibold tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className={SITE_CONTAINER}>
            <ImportProgressIsland locale={locale} />
          </div>
        </>
      )}

      {/* Reference material. Deliberately outside the progress branch: books
          and applied examples stay reachable while the record is unavailable. */}
      <div className={cx(SITE_CONTAINER, "py-12 lg:py-16")}>
        <h3 id="konto-material" className={cx(SITE_H3, "scroll-mt-24")}>
          {copy.deepenHeading}
        </h3>
        <ul className="mt-5 grid gap-x-16 border-b border-hairline md:grid-cols-2 md:border-b-0">
          {copy.resources.map((resource) => (
            <li key={resource.href} className="border-t border-hairline">
              <Link
                href={localizeHref(resource.href, locale)}
                className={cx(SITE_ROW, "py-5")}
              >
                <span className={SITE_ROW_TITLE}>{resource.title}</span>
                <span className="mt-1 block text-[1.0625rem] leading-relaxed text-muted-foreground">
                  {resource.body}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
