import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { HOME_COPY } from "@/components/home/home-copy";
import { HomeSectionHead } from "@/components/home/home-section-head";
import { homeTryQuestion } from "@/lib/home/home-try-question";
import { SPINE_COURSES } from "@/lib/home/home-facts";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

const COURSE_SLUG = "ki-fuehrerschein";

/**
 * Probier es: one real question from the first course, answered with native
 * radios. No JavaScript: the verdict and the explanation are revealed by CSS
 * (`:has(input:checked)`, home.css). The answer area is always laid out, its
 * three states share one cell, so nothing jumps and nothing collapses.
 */
export function TrySection({ locale = "de" }: { readonly locale?: Locale }) {
  const copy = HOME_COPY[locale].tryIt;
  const item = homeTryQuestion(locale);
  const course = SPINE_COURSES.find((entry) => entry.slug === COURSE_SLUG);
  const letters = "ABCDEFGH";

  return (
    <section
      id="probier-es"
      aria-labelledby="probier-es-heading"
      data-testid="home-try"
      className="home-reveal scroll-mt-24 pb-12 lg:pb-16"
    >
      <HomeSectionHead id="probier-es-heading" title={copy.headline} />
      <p className="mt-3 font-ui-mono text-sm font-semibold text-foreground">
        {copy.kicker}
      </p>

      <div className="home-try mt-4 border border-foreground bg-paper">
        <fieldset
          aria-describedby="home-try-answer"
          className="min-w-0 border-0 p-6 md:p-8"
        >
          <legend className="max-w-3xl p-0 text-xl font-bold leading-snug tracking-[-0.01em] text-foreground sm:text-2xl">
            {item.question}
          </legend>
          <div className="mt-5 grid auto-rows-fr gap-3 sm:grid-cols-2">
            {item.options.map((option, index) => (
              <label
                key={option.id}
                data-correct={option.correct ? "true" : "false"}
                className="home-try-option relative flex min-h-14 cursor-pointer items-center gap-3 border border-foreground bg-paper px-3 py-3 text-base leading-snug text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-foreground"
              >
                <input
                  type="radio"
                  name={`home-try-${item.id}`}
                  value={option.id}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="home-try-letter inline-flex size-8 shrink-0 items-center justify-center border border-current font-ui-mono text-sm font-semibold"
                >
                  {letters[index] ?? option.id}
                </span>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {option.text}
                </span>
                <span className="home-try-tag font-ui-mono text-xs font-semibold">
                  <span className="home-try-tag-correct inline-flex items-center gap-1">
                    <Check size={14} aria-hidden="true" />
                    {copy.correct}
                  </span>
                  <span className="home-try-tag-chosen inline-flex items-center gap-1">
                    <X size={14} aria-hidden="true" />
                    {copy.yourChoice}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div
          id="home-try-answer"
          role="status"
          aria-live="polite"
          data-testid="home-try-answer"
          className="home-try-answer border-t border-foreground bg-inset p-6 md:p-8 min-h-16 text-sm"
        >
          <div data-try-state="" className="home-try-state home-try-idle">
            <p className="font-semibold text-muted-foreground">{copy.idle}</p>
          </div>
          <div data-try-state="" className="home-try-state home-try-right">
            <p className="font-ui-mono text-sm font-semibold text-foreground">
              {copy.right}
            </p>
            <p className="mt-1 max-w-3xl leading-relaxed text-foreground">
              {item.explanation}
            </p>
          </div>
          <div data-try-state="" className="home-try-state home-try-wrong">
            <p className="font-ui-mono text-sm font-semibold text-foreground">
              {copy.wrong}
            </p>
            <p className="mt-1 max-w-3xl leading-relaxed text-foreground">
              {item.explanation}
            </p>
          </div>
        </div>
      </div>

      {course ? (
        <p className="mt-5">
          <Link
            href={localizeHref(course.startHref, locale)}
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-2 border-b border-foreground text-base font-semibold text-foreground transition-colors duration-150 hover:border-brand-orange hover:text-brand-orange"
          >
            {copy.next}
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </p>
      ) : null}
    </section>
  );
}
