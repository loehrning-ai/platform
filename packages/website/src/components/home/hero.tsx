import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FactStrip } from "@/components/home/fact-strip";
import { HOME_COPY } from "@/components/home/home-copy";
import { BrandButton } from "@/components/ui/brand-button";
import {
  countWord,
  demoCount,
  SPINE_COURSE_COUNT,
} from "@/lib/home/home-facts";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import "./home.css";

export type HeroSectionProps = {
  readonly locale?: Locale;
};

/** Sentence-initial capital for a number word ("vier" becomes "Vier"). */
function capitalise(word: string): string {
  return word.charAt(0).toLocaleUpperCase() + word.slice(1);
}

/**
 * The promise, stated once, on paper: kicker, two-line headline, one lead
 * sentence, one primary action, one quiet link and four facts. A server
 * component with no client JavaScript; the load choreography is CSS only
 * (home.css) and runs once. The route plates sit beside it from lg and
 * under it on a phone (see RouteSection).
 *
 * Headline parts stay separate text nodes ("KI", "verstehen.", then the
 * second line word by word) so each can rise inside its own mask; the
 * accessible name is the whole sentence.
 */
export function HeroSection({ locale = "de" }: HeroSectionProps) {
  const copy = HOME_COPY[locale].hero;
  const [first, second, third] = copy.headline;
  const thirdWords = third.split(" ");
  const accent = thirdWords[thirdWords.length - 1] ?? "";
  const rest = thirdWords.slice(0, -1);
  const lead = copy.lead(
    capitalise(countWord(SPINE_COURSE_COUNT, locale)),
    countWord(demoCount(locale), locale),
  );

  return (
    <section
      data-section="hero"
      aria-labelledby="home-title"
      className="home-hero pb-8 pt-8 lg:pb-12 lg:pt-8"
    >
      <p className="home-kicker border-t-2 border-foreground pt-4 text-label text-muted-foreground">
        {copy.kicker}
      </p>

      <h1
        id="home-title"
        data-hero-title=""
        aria-label={copy.headline.join(" ")}
        className="home-h1 mt-6 font-extrabold text-foreground"
      >
        <span className="home-line">
          <span className="home-w">
            <span className="home-w-in" style={{ "--w": 0 } as CSSProperties}>
              {first}
            </span>
          </span>{" "}
          <span className="home-w home-mark">
            <span className="home-w-in" style={{ "--w": 1 } as CSSProperties}>
              {second}
            </span>
          </span>
        </span>{" "}
        <span className="home-line">
          {rest.map((word, i) => (
            <span key={`${word}-${i}`}>
              <span className="home-w">
                <span
                  className="home-w-in"
                  style={{ "--w": 2 + i } as CSSProperties}
                >
                  {word}
                </span>
              </span>{" "}
            </span>
          ))}
          <span className="home-w">
            <span
              className="home-w-in text-brand-orange"
              style={{ "--w": 2 + rest.length } as CSSProperties}
            >
              {accent}
            </span>
          </span>
        </span>
      </h1>

      <p className="home-lead mt-7 max-w-[34ch] text-lg leading-relaxed text-muted-foreground sm:text-xl">
        {lead}
      </p>

      <div
        data-hero-actions=""
        className="home-actions mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 max-sm:flex-col max-sm:items-stretch"
      >
        <BrandButton
          href={localizeHref("/kurse", locale)}
          variant="primary"
          surface="light"
          size="lg"
          prefetch={false}
          className="home-cta rounded-none shadow-none hover:translate-y-0 hover:border-foreground hover:bg-foreground hover:text-background hover:shadow-none max-sm:min-h-12 max-sm:w-full"
        >
          {copy.primaryCta} <ArrowRight size={16} aria-hidden="true" />
        </BrandButton>
        <Link
          href="#alles"
          className="inline-flex min-h-11 items-center justify-center border-b border-foreground text-base font-semibold text-foreground outline-none transition-colors duration-150 hover:border-brand-orange hover:text-brand-orange max-sm:self-center"
        >
          {copy.browseLink}
        </Link>
      </div>

      <div className="home-facts-wrap mt-10 lg:mt-14">
        <FactStrip locale={locale} />
      </div>
    </section>
  );
}
