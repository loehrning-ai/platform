import type { ReactNode } from "react";
import { cx } from "@/components/werk/cx";
import { plakatClass, type PlakatKey } from "@/lib/plakat/palettes";

export type PlakatBandProps = {
  readonly children: ReactNode;
  readonly plakat: PlakatKey;
  /** id of the band's heading, for aria-labelledby. */
  readonly labelledBy?: string;
  /**
   * The lg art column, right, full band height: `<PosterArt format="portrait"
   * cornerDots={false} />` or `<PosterNumeral />`. The text column stops 3rem
   * before it, so no text ever sits on a shape.
   */
  readonly art?: ReactNode;
  /**
   * The phone and tablet art, a 128px strip after the last control:
   * `<PosterArt format="strip" />` or `<PosterNumeral format="strip" />`.
   * Its left padding matches the text column, so a strip numeral lines up
   * with the headline.
   */
  readonly artPhone?: ReactNode;
  /**
   * strip (default): the 128px strip above, for a key numeral (the hub).
   * poster: a full-bleed 16:9 row for `<PosterArt format="landscape" />`, the
   * numeral and the motif at full column width (219px at 390), capped at
   * 18rem on a tablet. The reference posters give the art 40 to 70% of the
   * area; a strip left a phone band nearly all type.
   */
  readonly artPhoneLayout?: "strip" | "poster";
  /** Extra classes for the inner content container (an inline-size container). */
  readonly contentClassName?: string;
  readonly className?: string;
};

/**
 * The poster band: a full-width in-flow section in one scene (`plakat-*`),
 * with the scene's ground, ink and focus ring. The book's chapter bands and
 * the closing band of a demo use it; a workshop page has its own
 * (components/workshops/workshop-band.tsx).
 *
 * Two or three type sizes per band: the plain line above the title
 * (CapsLine), the title (`.poster-title` with `posterTitleStyle()`) and one
 * body size of 17px. No line, box or card inside a band.
 *
 * The title is the LCP element: never animated, never under art.
 * `data-cover-band` stays for the tests and e2e specs that select a cover.
 */
export function PlakatBand({
  children,
  plakat,
  labelledBy,
  art,
  artPhone,
  artPhoneLayout = "strip",
  contentClassName,
  className,
}: PlakatBandProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      data-cover-band=""
      data-plakat={plakat}
      className={cx(plakatClass(plakat), "relative isolate overflow-hidden", className)}
    >
      {art ? (
        <div
          aria-hidden="true"
          data-plakat-art=""
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[min(36vw,30rem)] lg:block"
        >
          {art}
        </div>
      ) : null}
      <div
        className={cx(
          "@container relative mx-auto max-w-[75rem] px-4 pt-5 sm:px-6 sm:pt-10 lg:py-16",
          art && "lg:pr-[calc(min(36vw,30rem)+3rem)]",
          contentClassName,
        )}
      >
        {children}
      </div>
      {artPhone ? (
        <div
          aria-hidden="true"
          data-plakat-art-phone=""
          data-plakat-art-phone-layout={artPhoneLayout}
          className={cx(
            "pointer-events-none mt-6 w-full lg:hidden",
            artPhoneLayout === "poster" ? "aspect-[16/9] max-h-72" : "h-32 pl-4 sm:pl-6",
          )}
        >
          {artPhone}
        </div>
      ) : (
        <div className="h-6 lg:hidden" />
      )}
    </section>
  );
}
