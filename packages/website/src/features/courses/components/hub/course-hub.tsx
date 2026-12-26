import Link from "next/link";
import type { ReactNode } from "react";

import { SITE_BUTTON, SITE_CONTAINER, SITE_H1, SITE_H2, SITE_LEAD, SITE_ROW, SITE_ROW_TITLE } from "@/components/site/classes";
import { COURSE, DECK } from "@/features/courses/ai-native-firma/program";
import { SlipStage, type SlipStageProps } from "@/features/courses/ai-native-firma/stage/slip-stage";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { localizeCatalog } from "@/features/courses/catalog/catalog-copy";
import { COURSE_HUB_COPY, coursePromise } from "@/features/courses/catalog/course-hub-copy";
import { courseGroupFor } from "@/features/courses/catalog/tracks";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import "@/components/site/bands.css";

/** Text on the left, the board behind it across the whole band. */
function PictureBand({ children, ...stage }: SlipStageProps & { readonly children: ReactNode }) {
  return (
    <section data-band={stage.band} className="lg:grid lg:min-h-[min(46rem,calc(100svh-var(--nav-h)))] lg:[--text-left:max(3rem,calc((100vw-80rem)/2+3rem))]">
      <div className="px-5 pt-12 sm:px-8 lg:relative lg:z-10 lg:col-start-1 lg:row-start-1 lg:ml-[var(--text-left)] lg:w-[29rem] lg:self-center lg:px-0 lg:py-12">{children}</div>
      <div className="h-[46svh] px-2 lg:col-start-1 lg:row-start-1 lg:h-full lg:px-0">
        <SlipStage {...stage} fill className="lg:pl-[calc(var(--text-left)+30rem)]" />
      </div>
    </section>
  );
}

interface Row {
  readonly slug: string;
  readonly href: string;
  readonly title: string;
  readonly duration: string;
}

function CourseRows({ rows, locale }: { readonly rows: readonly Row[]; readonly locale: Locale }) {
  return (
    <ul className="border-t border-foreground">
      {rows.map((course) => (
        <li key={course.slug} className="border-b border-foreground">
          <Link href={localizeHref(course.href, locale)} className={`${SITE_ROW} grid gap-x-10 gap-y-1 py-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)_7rem] lg:items-baseline`}>
            <span className={SITE_ROW_TITLE}>{course.title}</span>
            <span className="text-[1.0625rem] leading-relaxed text-pretty">{coursePromise(course.slug, locale)}</span>
            <span className="text-[1.0625rem] lg:text-right">{course.duration}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** One course, one presentation, then the courses for a single person. */
export function CourseHub({ locale, signIn }: { readonly locale: Locale; readonly signIn: boolean }) {
  const copy = COURSE_HUB_COPY[locale];
  const courses = localizeCatalog(COURSE_CATALOG, locale);
  const foundation = courses.filter((course) => courseGroupFor(course.slug) === "spine");
  const technical = courses.filter((course) => courseGroupFor(course.slug) === "deeper");
  return (
    <>
      <PictureBand scene="freigabe" frame={2} band="blue" locale={locale} alt={copy.picture}>
        <h1 className={SITE_H1}>{copy.heading}</h1>
        <p className={`${SITE_LEAD} mt-6 max-w-[34ch]`}>{copy.intro}</p>
        <p className="mt-8">
          <Link href={localizeHref(COURSE.href, locale)} className={SITE_BUTTON}>{copy.action}</Link>
        </p>
      </PictureBand>

      <PictureBand scene="kurs" frame={4} band="acid" locale={locale} alt={copy.deckPicture}>
        <h2 className={SITE_H2}>{copy.deckHeading}</h2>
        <p className={`${SITE_LEAD} mt-5 max-w-[34ch]`}>{copy.deckIntro}</p>
        <p className="mt-8">
          <Link href={localizeHref(DECK.href, locale)} className={SITE_BUTTON}>{copy.deckAction}</Link>
        </p>
      </PictureBand>

      <section aria-labelledby="allein" className={`${SITE_CONTAINER} py-16 lg:py-28`}>
        <h2 id="allein" className={SITE_H2}>{copy.aloneHeading}</h2>
        <p className={`${SITE_LEAD} mb-10 mt-4 max-w-[52ch]`}>
          {copy.aloneIntro}
          {signIn ? null : ` ${copy.aloneUnavailable}`}
        </p>
        <CourseRows rows={foundation} locale={locale} />
        <details className="mt-10">
          <summary className="min-h-11 cursor-pointer py-2 text-[1.0625rem] font-bold">{copy.technicalHeading}</summary>
          <div className="mt-4">
            <CourseRows rows={technical} locale={locale} />
          </div>
        </details>
      </section>
    </>
  );
}
