import Link from "next/link";
import { SITE_CONTAINER } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { CourseLevel } from "@/features/courses/catalog/catalog";
import { COURSE_LEVEL_LABELS_BY_LOCALE } from "@/features/courses/catalog/catalog-copy";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { AccountPageCopy } from "@/features/account/overview/lib/account-copy";
import {
  COURSE_LEVEL_VALUES,
  KONTO_SECTION_IDS,
  kontoHref,
  type AccountCourseEntry,
  type CourseSort,
} from "@/features/account/overview/lib/account-data";
import { CourseRow } from "./course-row";
import { KONTO_H2, KONTO_INTRO } from "./section-frame";

function ChoiceLinks({
  label,
  options,
}: {
  readonly label: string;
  readonly options: readonly {
    readonly label: string;
    readonly href: string;
    readonly active: boolean;
  }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 text-[1.0625rem]">
      <span className="text-muted-foreground">{label}</span>
      {options.map((option) => (
        <Link
          key={option.href}
          href={option.href}
          aria-current={option.active ? "true" : undefined}
          className={cx(
            "inline-flex min-h-11 items-center underline underline-offset-[5px] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground",
            option.active
              ? "font-bold decoration-[3px]"
              : "decoration-1 hover:decoration-[3px]",
          )}
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}

/**
 * Meine Kurse: the catalog, split into what the learner has started and what
 * is still open, with level and sort as real links rather than client state.
 *
 * The region carries the anchor, so the section nav keeps a valid target even
 * when nothing has been started yet and the "Meine Kurse" heading is absent.
 */
export function MeineKurseSection({
  copy,
  locale,
  activeLevel,
  activeSort,
  myCourses,
  availableCourses,
}: {
  readonly copy: AccountPageCopy;
  readonly locale: Locale;
  readonly activeLevel: CourseLevel | undefined;
  readonly activeSort: CourseSort;
  readonly myCourses: readonly AccountCourseEntry[];
  readonly availableCourses: readonly AccountCourseEntry[];
}) {
  const href = (level: CourseLevel | undefined, sort: CourseSort) =>
    localizeHref(kontoHref({ level, sort }), locale);

  return (
    <section
      id={KONTO_SECTION_IDS.kurse}
      aria-label={copy.coursesHeading}
      className={cx(SITE_CONTAINER, "scroll-mt-24 pb-8 lg:pb-14")}
    >
      {myCourses.length > 0 ? (
        <div className="border-t border-foreground pb-8 pt-12 lg:pb-14 lg:pt-20">
          <h2 className={KONTO_H2}>{copy.coursesHeading}</h2>
          <ul className="mt-8">
            {myCourses.map((entry) => (
              <CourseRow
                key={entry.course.slug}
                entry={entry}
                copy={copy}
                locale={locale}
              />
            ))}
          </ul>
        </div>
      ) : null}

      <div className="border-t border-foreground pt-12 lg:pt-20">
        <h2 id="konto-katalog" className={cx(KONTO_H2, "scroll-mt-24")}>
          {copy.availableCoursesHeading}
        </h2>
        <p className={cx(KONTO_INTRO, "mt-4")}>{copy.accountRequiredNote}</p>
        <div className="mt-5 flex flex-wrap gap-x-16">
          <ChoiceLinks
            label={copy.levelFilterLabel}
            options={[
              {
                label: copy.allLevels,
                href: href(undefined, activeSort),
                active: activeLevel === undefined,
              },
              ...COURSE_LEVEL_VALUES.map((level) => ({
                label: COURSE_LEVEL_LABELS_BY_LOCALE[locale][level],
                href: href(level, activeSort),
                active: activeLevel === level,
              })),
            ]}
          />
          <ChoiceLinks
            label={copy.sortLabel}
            options={(
              [
                ["step", copy.sortByStep],
                ["duration", copy.sortByDuration],
                ["progress", copy.sortByProgress],
              ] as const
            ).map(([sort, label]) => ({
              label,
              href: href(activeLevel, sort),
              active: activeSort === sort,
            }))}
          />
        </div>
        {availableCourses.length > 0 ? (
          <ul className="mt-6">
            {availableCourses.map((entry) => (
              <CourseRow
                key={entry.course.slug}
                entry={entry}
                copy={copy}
                locale={locale}
              />
            ))}
          </ul>
        ) : (
          <p className="mt-6 border-t border-hairline pt-6 text-lg">
            {copy.noCoursesMatchFilter}
          </p>
        )}
      </div>
    </section>
  );
}
