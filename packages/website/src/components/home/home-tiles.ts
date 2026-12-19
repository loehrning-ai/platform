import { books } from "@/lib/books";
import { BLOG_POSTS } from "@/lib/blog-metadata";
import { COURSE_CATALOG } from "@/lib/courses/catalog";
import { localizeCatalogCourse } from "@/lib/courses/catalog-copy";
import { courseGroupFor } from "@/lib/courses/tracks";
import { getDemosForLocale } from "@/lib/demos";
import { getBookDisplay } from "@/app/buecher/book-copy";
import { HOME_COPY } from "@/components/home/home-copy";
import type { Locale } from "@/lib/i18n/locale";
import { localizeHref } from "@/lib/i18n/locale";
import {
  coursePlakat,
  workshopPlakat,
  type MotifId,
  type PlakatKey,
} from "@/lib/plakat/palettes";
import { getWorkshops } from "@/lib/workshops";

/**
 * The tiles of "Weiter gehen", derived from the registries (catalog,
 * workshops, demos, books, blog) so the grid can never drift from them.
 * Pure data: the components render it.
 */

export type HomeTileArt =
  | { readonly kind: "poster"; readonly plakat: PlakatKey; readonly motif: MotifId }
  | { readonly kind: "cover"; readonly src: string }
  | { readonly kind: "course"; readonly src: string; readonly focus: string }
  | {
      readonly kind: "strip";
      readonly posters: readonly {
        readonly plakat: PlakatKey;
        readonly motif: MotifId;
      }[];
    };

export type HomeTileGroup =
  | "deeper"
  | "workshops"
  | "demos"
  | "books"
  | "openSource"
  | "blog";

export interface HomeTile {
  readonly key: string;
  readonly group: HomeTileGroup;
  readonly kicker: string;
  readonly title: string;
  readonly meta: string;
  readonly href: string;
  readonly art: HomeTileArt;
}

/** Workshops shown as tiles; the "all workshops" tile closes the row. */
export const HOME_WORKSHOP_TILES = 3;

/** The scene of the two tiles that have no registry poster of their own. */
const OPEN_SOURCE_ART = { plakat: "sage", motif: "ledger" } as const;
const BLOG_ART = { plakat: "idea", motif: "pair" } as const;

function formatPostDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function homeTiles(locale: Locale): readonly HomeTile[] {
  const copy = HOME_COPY[locale].more;
  const tiles: HomeTile[] = [];

  for (const course of COURSE_CATALOG) {
    if (courseGroupFor(course.slug) !== "deeper") continue;
    const localized = localizeCatalogCourse(course, locale);
    const scene = coursePlakat(course.slug);
    if (!scene) continue;
    tiles.push({
      key: `course-${course.slug}`,
      group: "deeper",
      kicker: copy.kickers.deeper,
      title: localized.title,
      meta: copy.lessonsMeta(course.totalLessons, localized.duration),
      href: localizeHref(course.href, locale),
      art: { kind: "poster", plakat: scene.plakat, motif: scene.motif },
    });
  }

  const workshops = getWorkshops(locale);
  for (const workshop of workshops.slice(0, HOME_WORKSHOP_TILES)) {
    const scene = workshopPlakat(workshop.slug);
    if (!scene) continue;
    tiles.push({
      key: `workshop-${workshop.slug}`,
      group: "workshops",
      kicker: copy.workshopKicker(workshop.number),
      title: workshop.title,
      meta: copy.workshopMeta(workshop.minutesLive ?? workshop.minutesSelfStudy),
      href: localizeHref(`/workshops/${workshop.slug}`, locale),
      art: { kind: "poster", plakat: scene.plakat, motif: scene.motif },
    });
  }
  const lastWorkshop = workshops[Math.min(HOME_WORKSHOP_TILES, workshops.length) - 1];
  const allScene = workshops[HOME_WORKSHOP_TILES]
    ? workshopPlakat(workshops[HOME_WORKSHOP_TILES]!.slug)
    : lastWorkshop
      ? workshopPlakat(lastWorkshop.slug)
      : undefined;
  if (allScene) {
    tiles.push({
      key: "workshops-all",
      group: "workshops",
      kicker: copy.kickers.workshops,
      title: copy.allWorkshops,
      meta: copy.allWorkshopsMeta(workshops.length),
      href: localizeHref("/workshops", locale),
      art: { kind: "poster", plakat: allScene.plakat, motif: allScene.motif },
    });
  }

  const demos = getDemosForLocale(locale);
  tiles.push({
    key: "demos",
    group: "demos",
    kicker: copy.kickers.demos,
    title: copy.demosTitle(demos.length),
    meta: copy.demosMeta,
    href: localizeHref("/demos", locale),
    art: {
      kind: "strip",
      posters: demos
        .slice(0, 3)
        .map((demo) => ({ plakat: demo.plakat, motif: demo.motif })),
    },
  });

  for (const book of books) {
    const display = getBookDisplay(book, locale);
    tiles.push({
      key: `book-${book.id}`,
      group: "books",
      kicker: copy.kickers.books,
      title: display.title,
      meta: copy.bookMeta(book.chapters, book.pageCount, book.readingTimeMinutes),
      href: localizeHref(book.readerHref, locale),
      art: { kind: "cover", src: book.pages[0] ?? "" },
    });
  }

  tiles.push({
    key: "open-source",
    group: "openSource",
    kicker: copy.kickers.openSource,
    title: copy.openSourceTitle,
    meta: copy.openSourceMeta,
    href: localizeHref("/open-source", locale),
    art: { kind: "poster", ...OPEN_SOURCE_ART },
  });

  const latest = [...BLOG_POSTS].sort((a, b) =>
    b.datePublished.localeCompare(a.datePublished),
  )[0];
  tiles.push({
    key: "blog",
    group: "blog",
    kicker: copy.kickers.blog,
    title: latest ? (locale === "de" ? latest.titleDe : latest.titleEn) : copy.kickers.blog,
    meta: latest
      ? copy.blogMeta(formatPostDate(latest.datePublished, locale), latest.readingTimeMin)
      : "",
    href: localizeHref(latest ? `/blog/${latest.slug}` : "/blog", locale),
    art: { kind: "poster", ...BLOG_ART },
  });

  return tiles.filter((tile) => tile.art.kind !== "cover" || tile.art.src !== "");
}

/** Resource areas outside the course catalogue: the chip counts these. */
export function homeAreaCount(locale: Locale): number {
  const groups = new Set(
    homeTiles(locale)
      .map((tile) => tile.group)
      .filter((group) => group !== "deeper"),
  );
  return groups.size;
}
