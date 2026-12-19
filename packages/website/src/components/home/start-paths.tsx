import { HOME_COPY, homeCourseCopy } from "@/components/home/home-copy";
import { HomeSectionHead } from "@/components/home/home-section-head";
import type { HomeTileArt } from "@/components/home/home-tiles";
import { Tile } from "@/components/home/tile";
import { coursePeoplePicture } from "@/components/course/course-people-picture";
import { demoCount, SPINE_COURSES } from "@/lib/home/home-facts";
import { getDemosForLocale } from "@/lib/demos";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

const ZERO_COURSE = "ki-fuehrerschein";
const LAW_COURSE = "eu-ai-act-kurs";

function courseArt(slug: string): HomeTileArt | null {
  const picture = coursePeoplePicture(slug);
  return picture
    ? { kind: "course", src: picture.src, focus: picture.focus }
    : null;
}

/**
 * Wo fängst du an?: three starting points as the same tiles the grid above
 * uses. The courses are looked up by slug, never by position on the route.
 */
export function StartPaths({ locale = "de" }: { readonly locale?: Locale }) {
  const copy = HOME_COPY[locale].paths;
  const entries: {
    readonly key: string;
    readonly kicker: string;
    readonly title: string;
    readonly meta: string;
    readonly href: string;
    readonly art: HomeTileArt;
  }[] = [];

  const zero = SPINE_COURSES.findIndex((course) => course.slug === ZERO_COURSE);
  const law = SPINE_COURSES.findIndex((course) => course.slug === LAW_COURSE);
  const pairs = [
    { index: zero, title: copy.zero },
    { index: law, title: copy.law },
  ] as const;
  for (const { index, title } of pairs) {
    const course = SPINE_COURSES[index];
    const art = course ? courseArt(course.slug) : null;
    if (!course || !art) continue;
    entries.push({
      key: course.slug,
      kicker: copy.course(index + 1),
      title,
      meta: copy.lessonsMeta(
        course.totalLessons,
        homeCourseCopy(locale, course.slug).duration,
      ),
      href: localizeHref(course.href, locale),
      art,
    });
  }

  const demos = getDemosForLocale(locale);
  const firstDemo = demos[0];
  if (firstDemo) {
    entries.push({
      key: "demos",
      kicker: copy.examplesKicker,
      title: copy.apply,
      meta: copy.demosMeta(demoCount(locale)),
      href: localizeHref("/demos", locale),
      art: {
        kind: "poster",
        plakat: firstDemo.plakat,
        motif: firstDemo.motif,
      },
    });
  }

  return (
    <section
      id="einstieg"
      aria-labelledby="einstieg-heading"
      className="home-reveal scroll-mt-24 pb-12 lg:pb-16"
    >
      <HomeSectionHead id="einstieg-heading" title={copy.headline} />
      <ul
        aria-label={copy.listLabel}
        data-testid="home-start-paths"
        className="mt-6 grid auto-rows-fr grid-cols-1 gap-3 sm:gap-4 min-[40rem]:grid-cols-3"
      >
        {entries.map((entry, index) => (
          <Tile
            key={entry.key}
            href={entry.href}
            kicker={entry.kicker}
            title={entry.title}
            meta={entry.meta}
            art={entry.art}
            index={index}
          />
        ))}
      </ul>
    </section>
  );
}
