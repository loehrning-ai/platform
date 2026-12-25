import Link from "next/link";
import { cx } from "@/components/werk/cx";
import { SITE_H3, SITE_LINK } from "@/components/site/classes";
import { DEMO_SLUGS, type LocalizedDemo } from "@/lib/demos";
import { DEMOS_PAGE_COPY } from "@/lib/demos-ui-copy";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { plakatClass } from "@/lib/plakat/palettes";
import { getWorkshopBySlug } from "@/lib/workshops";
import { TILES } from "./tiles";

/**
 * How a tile sits in the 12 columns from lg: `lead` takes the row with the
 * text beside its picture, a `wide` and a `narrow` tile share a row and the
 * height of the picture.
 */
export type TileSpan = "lead" | "wide" | "narrow";

const ITEM: Readonly<Record<TileSpan, string>> = {
  lead: "lg:col-span-12",
  wide: "lg:col-span-7",
  narrow: "lg:col-span-5",
};

/**
 * One demo of the hub: its own drawing as a large picture, what you do in it
 * as the title, one sentence and the minutes. The title link covers the whole
 * tile; the workshop has a link of its own above it. The drawing is
 * aria-hidden and takes the colours of the workshop's poster class
 * (demo-tile.css); the text stays in the site's ink.
 */
export function DemoTile({
  demo,
  locale,
  span,
}: {
  readonly demo: LocalizedDemo;
  readonly locale: Locale;
  readonly span: TileSpan;
}) {
  const copy = DEMOS_PAGE_COPY[locale].catalog;
  const Scene = TILES[demo.slug];
  const headingId = `demo-${demo.slug}-heading`;
  const hookId = `demo-${demo.slug}-hook`;
  const workshop = getWorkshopBySlug(demo.workshopSlug, locale);
  const lead = span === "lead";

  return (
    <li
      data-dt-tile=""
      data-scene={`w0${DEMO_SLUGS.indexOf(demo.slug) + 1}`}
      data-demo={demo.slug}
      className={cx("dt-item min-w-0", ITEM[span])}
    >
      <article
        aria-labelledby={headingId}
        className={cx("group relative", lead && "gap-x-16 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center")}
        data-testid="demo-tile"
      >
        <div
          className={cx("dt-scene", plakatClass(demo.plakat), "aspect-[4/3] sm:aspect-[16/9]", lead ? "lg:aspect-[4/3]" : "lg:aspect-auto lg:h-[clamp(19rem,27vw,24rem)]")}
          aria-hidden="true"
        >
          <Scene locale={locale} />
        </div>
        <div className={cx("pt-5", lead && "lg:pt-0")}>
          <h3 id={headingId} className={cx(lead ? `${SITE_H3} lg:text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] lg:leading-[1.08]` : SITE_H3, "max-w-[24ch] text-balance")}>
            <Link
              prefetch={false}
              href={`${localizeHref(`/demos/${demo.slug}`, locale)}?source=gallery`}
              aria-describedby={hookId}
              className="outline-none after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-solid focus-visible:after:outline-foreground"
              data-demo-job=""
            >
              {demo.job.replace(/\.$/, "")}
            </Link>
          </h3>
          <p id={hookId} className={cx("mt-2 max-w-[56ch] text-[1.0625rem] leading-relaxed text-pretty", lead && "lg:mt-4 lg:text-lg")}>
            {demo.tile.hook}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-6 text-[1.0625rem]">
            <p className="text-muted-foreground tabular-nums" data-demo-meta="">
              {copy.minutes(demo.minutes)}
            </p>
            {workshop ? (
              <Link
                prefetch={false}
                href={localizeHref(`/workshops/${demo.workshopSlug}`, locale)}
                className={cx(SITE_LINK, "relative z-[1]")}
                data-demo-workshop-link=""
              >
                {copy.workshop(workshop.topic)}
              </Link>
            ) : null}
          </div>
        </div>
      </article>
    </li>
  );
}
