import Image from "next/image";
import Link from "next/link";
import { SITE_H3, SITE_LINK } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { COURSE_LEVEL_LABELS_BY_LOCALE } from "@/features/courses/catalog/catalog-copy";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { AccountPageCopy } from "@/features/account/overview/lib/account-copy";
import type { AccountCourseEntry } from "@/features/account/overview/lib/account-data";

/**
 * One course as a row: cover, what it is, how far the learner is.
 *
 * The heading sits exactly two levels below the row (h3 -> text column ->
 * row), which the authenticated e2e walks up from to find the course. Keep
 * that nesting when changing the layout.
 */
export function CourseRow({
  entry,
  copy,
  locale,
}: {
  readonly entry: AccountCourseEntry;
  readonly copy: AccountPageCopy;
  readonly locale: Locale;
}) {
  const { course, done, pct, recordEarned, started, resumeHref } = entry;
  const titleId = `konto-kurs-${course.slug}`;
  return (
    <li className="grid gap-x-10 gap-y-4 border-t border-hairline py-7 sm:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)_17rem]">
      {course.coverImage ? (
        <Image
          src={course.coverImage}
          alt={course.coverImageAlt ?? ""}
          width={1440}
          height={630}
          loading="lazy"
          sizes="(min-width: 1024px) 18rem, (min-width: 640px) 14rem, 100vw"
          className={cx(
            "h-auto w-full self-start",
            // On a phone the pictures of all open courses would add more than
            // a thousand pixels of scrolling.
            !started && "max-sm:hidden",
          )}
        />
      ) : null}
      <div className="min-w-0">
        <h3 id={titleId} className={cx(SITE_H3, "break-words")}>
          {course.title}
        </h3>
        <p className="mt-2 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
          {course.tagline}
        </p>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-muted-foreground">
          {COURSE_LEVEL_LABELS_BY_LOCALE[locale][course.level]},{" "}
          {course.duration}
        </p>
      </div>
      <div className="sm:col-start-2 lg:col-start-3">
        <p className="text-[1.0625rem] tabular-nums">
          {copy.lessonProgress(done, course.totalLessons, pct)}
        </p>
        <div
          className="mt-2 h-2 w-full bg-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={copy.progressAria(course.title)}
        >
          <div
            className="h-full bg-brand-cobalt"
            style={{ width: `${pct}%` }}
          />
        </div>
        {recordEarned ? (
          <p className="mt-2.5 text-[1.0625rem] font-bold">
            {copy.recordEarned}
          </p>
        ) : null}
        <Link
          href={localizeHref(started ? resumeHref : course.startHref, locale)}
          aria-describedby={titleId}
          className={cx(SITE_LINK, "mt-1.5 text-[1.0625rem]")}
        >
          {recordEarned ? copy.viewRecord : started ? copy.resume : copy.start}
        </Link>
      </div>
    </li>
  );
}
