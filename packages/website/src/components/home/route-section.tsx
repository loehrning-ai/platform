import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RoutePlate } from "@/components/home/route-plate";
import { HOME_COPY } from "@/components/home/home-copy";
import {
  SPINE_COURSES,
  SPINE_LESSON_COUNT,
  SPINE_MINUTES,
  formatHours,
} from "@/lib/home/home-facts";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

/**
 * Kurse: the four foundation courses as plates in a fixed order. It sits
 * beside the hero from lg and under it on a phone: the same DOM at every
 * width, placed by the grid in home.css.
 */
export function RouteSection({ locale = "de" }: { readonly locale?: Locale }) {
  const copy = HOME_COPY[locale].offering;
  const hours = formatHours(SPINE_MINUTES, locale);

  return (
    <section
      id="kurse"
      aria-labelledby="kurse-heading"
      data-testid="kurse-section"
      className="home-route scroll-mt-24 pb-10 lg:pt-8"
    >
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t-2 border-foreground pt-4">
        <div className="min-w-0">
          <h2
            id="kurse-heading"
            className="text-2xl font-bold leading-tight tracking-[-0.015em] text-foreground sm:text-[1.75rem]"
          >
            {copy.headline}
          </h2>
          <p className="mt-1 text-base leading-relaxed text-muted-foreground">
            {copy.sub(hours)}
          </p>
        </div>
        <p className="inline-flex h-7 shrink-0 items-center border border-border px-2.5 text-label tabular-nums text-muted-foreground">
          {copy.routeSignal(SPINE_LESSON_COUNT)}
        </p>
      </header>

      <ol
        data-testid="foundation-route"
        aria-label={copy.routeLabel}
        className="home-route-grid mt-5 grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {SPINE_COURSES.map((course, index) => (
          <RoutePlate
            key={course.slug}
            course={course}
            index={index}
            total={SPINE_COURSES.length}
            locale={locale}
          />
        ))}
      </ol>

      <p className="mt-5">
        <Link
          href={localizeHref("/kurse", locale)}
          prefetch={false}
          className="inline-flex min-h-11 items-center gap-2 border-b border-foreground text-base font-semibold text-foreground outline-none transition-colors duration-150 hover:border-brand-orange hover:text-brand-orange"
        >
          {copy.viewAllCourses}
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </p>
    </section>
  );
}
