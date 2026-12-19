import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { HOME_COPY, homeCourseCopy } from "@/components/home/home-copy";
import {
  COURSE_PICTURE_HEIGHT,
  COURSE_PICTURE_WIDTH,
  coursePeoplePicture,
} from "@/components/course/course-people-picture";
import type { CatalogCourse } from "@/lib/courses/catalog";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

export interface RoutePlateProps {
  readonly course: CatalogCourse;
  /** 0-based position on the route. */
  readonly index: number;
  readonly total: number;
  readonly locale: Locale;
}

/**
 * One course on the route: cover, big numeral, title, tagline and lesson meta.
 * The whole plate is one link. Plate 01 is the
 * page's likely largest image, so it loads eagerly at high priority; the
 * others wait. Hover and focus flip the plate to an ink ground with paper
 * text (the anti colour), never a tint of its own colour.
 */
export function RoutePlate({ course, index, total, locale }: RoutePlateProps) {
  const copy = HOME_COPY[locale].offering;
  const courseCopy = homeCourseCopy(locale, course.slug);
  const picture = coursePeoplePicture(course.slug);
  const first = index === 0;
  const step = index + 1;

  return (
    <li
      className="home-plate min-w-0"
      data-home-plate=""
      style={{ "--i": index } as CSSProperties}
    >
      {/* No viewport prefetch, like every other homepage link: the plates
          sit in the first screen and fetching four course routes would land
          in the page's hydration window. */}
      <Link
        href={localizeHref(course.href, locale)}
        prefetch={false}
        data-home-course-card=""
        className="home-plate-link group flex h-full flex-col border border-hairline bg-paper text-foreground outline-none transition-[transform,background-color,color,border-color] duration-150 ease-out hover:border-foreground hover:bg-foreground hover:text-background focus-visible:border-foreground focus-visible:bg-foreground focus-visible:text-background"
      >
        <span
          data-course-artwork=""
          className="relative block aspect-[1440/630] overflow-hidden border-b border-hairline bg-inset"
        >
          {picture ? (
            <Image
              src={picture.src}
              alt=""
              width={COURSE_PICTURE_WIDTH}
              height={COURSE_PICTURE_HEIGHT}
              loading={first ? "eager" : "lazy"}
              fetchPriority={first ? "high" : "low"}
              decoding="async"
              sizes="(min-width: 1280px) 360px, (min-width: 1024px) 28vw, (min-width: 640px) 46vw, 100vw"
              className={`home-plate-art h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03] ${picture.focus}`}
            />
          ) : null}
          {first ? (
            <span className="absolute left-3 top-3 border border-foreground bg-paper px-2 py-1 text-label text-foreground">
              {copy.startBadge}
            </span>
          ) : null}
        </span>

        <span className="flex min-w-0 flex-1 gap-4 p-4 sm:p-5">
          <span
            aria-hidden="true"
            className="home-numeral font-ui-mono text-[2.75rem] font-semibold leading-none tabular-nums text-brand-orange transition-colors duration-150 group-hover:text-kupfer-light group-focus-visible:text-kupfer-light"
          >
            {String(step).padStart(2, "0")}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="block font-ui-mono text-xs leading-5 text-muted-foreground transition-colors duration-150 group-hover:text-background/85 group-focus-visible:text-background/85">
              <span className="sr-only">{copy.courseOf(step, total)}. </span>
              {copy.lessonsMeta(course.totalLessons, courseCopy.duration)}
            </span>
            <span className="mt-1 block text-xl font-bold leading-tight tracking-[-0.015em] [overflow-wrap:anywhere]">
              {courseCopy.title}
            </span>
            <span className="mt-2 block text-sm leading-relaxed text-muted-foreground transition-colors duration-150 group-hover:text-background/85 group-focus-visible:text-background/85">
              {courseCopy.tagline}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}
