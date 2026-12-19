import { HOME_COPY } from "@/components/home/home-copy";
import { HomeSectionHead } from "@/components/home/home-section-head";
import { homeAreaCount, homeTiles } from "@/components/home/home-tiles";
import { Tile } from "@/components/home/tile";
import type { Locale } from "@/lib/i18n/locale";

/**
 * Weiter gehen: everything beyond the four courses as one strict grid of
 * equal tiles (deeper courses, workshops, the hands-on examples, the book,
 * open source and the blog). Every tile is derived from a registry, so
 * nothing here is typed by hand. #alles is the target of the hero's
 * "Lieber stöbern" link.
 */
export function MoreGrid({ locale = "de" }: { readonly locale?: Locale }) {
  const copy = HOME_COPY[locale].more;
  const tiles = homeTiles(locale);

  return (
    <section
      id="alles"
      aria-labelledby="alles-heading"
      className="home-reveal scroll-mt-24 pb-12 pt-4 lg:pb-16"
    >
      <HomeSectionHead
        id="alles-heading"
        title={copy.headline}
        note={
          <span className="inline-flex h-7 items-center border border-border px-2.5 text-label tabular-nums text-muted-foreground">
            {copy.boardLabel(homeAreaCount(locale))}
          </span>
        }
      />
      <ul
        aria-label={copy.listLabel}
        data-testid="home-more-grid"
        className="mt-6 grid auto-rows-fr grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4"
      >
        {tiles.map((tile) => (
          <Tile
            key={tile.key}
            href={tile.href}
            kicker={tile.kicker}
            title={tile.title}
            meta={tile.meta}
            art={tile.art}
            hideOnPhone={
              tile.group === "workshops" && tile.key !== "workshops-all"
            }
          />
        ))}
      </ul>
    </section>
  );
}
