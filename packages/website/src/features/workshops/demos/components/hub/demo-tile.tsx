import Link from "next/link";
import { cx } from "@/components/werk/cx";
import { SITE_BUTTON, SITE_H3, SITE_LINK } from "@/components/site/classes";
import { DEMO_SLUGS, type LocalizedDemo } from "@/features/workshops/catalog/demos";
import { DEMOS_PAGE_COPY } from "@/features/workshops/demos/lib/demos-ui-copy";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { plakatClass } from "@/lib/plakat/palettes";
import { getWorkshopBySlug } from "@/features/workshops/catalog/workshops";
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
 * One demo of the hub: its own drawing as a large picture (from edge to edge on
 * a phone, so its figures stay readable), what you do in it as the title, a
 * caption that says what the figures in the picture are, and the link that
 * opens the demo. That link covers the whole tile; the workshop has a quieter
 * link of its own above it. The drawing is aria-hidden and takes the colours of
 * the workshop's poster class (demo-tile.css); the text stays in the site's ink.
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
  const captionId = `demo-${demo.slug}-caption`;
  const job = demo.job.replace(/\.$/, "");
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
          className={cx("dt-scene -mx-5 sm:mx-0", plakatClass(demo.plakat), "aspect-[4/3] sm:aspect-[16/9]", lead ? "lg:aspect-[4/3]" : "lg:aspect-auto lg:h-[clamp(19rem,27vw,24rem)]")}
          aria-hidden="true"
        >
          <Scene locale={locale} />
        </div>
        <div className={cx("pt-5", lead && "lg:pt-0")}>
          <h3 id={headingId} className={cx(lead ? `${SITE_H3} lg:text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] lg:leading-[1.08]` : SITE_H3, "max-w-[24ch] text-balance")}>
            {job}
          </h3>
          <p id={captionId} className={cx("mt-2 max-w-[56ch] text-[1.0625rem] leading-relaxed text-pretty", lead && "lg:mt-4 lg:text-lg")}>
            {copy.captions[demo.slug]}
          </p>
          <div className={cx("flex flex-wrap items-center gap-x-5 text-[1.0625rem]", lead ? "mt-4 gap-y-1 lg:mt-6" : "mt-1")}>
            <Link
              prefetch={false}
              href={`${localizeHref(`/demos/${demo.slug}`, locale)}?source=gallery`}
              aria-label={`${copy.open}: ${job}`}
              aria-describedby={captionId}
              className={cx(
                lead ? SITE_BUTTON : SITE_LINK,
                "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-solid focus-visible:after:outline-foreground",
                !lead && "group-hover:decoration-[3px]",
              )}
              data-demo-job=""
            >
              {copy.open}
            </Link>
            <p className="text-muted-foreground tabular-nums" data-demo-meta="">
              {copy.minutes(demo.minutes)}
            </p>
            {workshop ? (
              <Link
                prefetch={false}
                href={localizeHref(`/workshops/${demo.workshopSlug}`, locale)}
                aria-label={`${copy.workshop}: ${workshop.topic}`}
                className="relative z-[1] inline-flex min-h-11 items-center text-muted-foreground underline decoration-1 underline-offset-[5px] outline-none hover:text-foreground hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
                data-demo-workshop-link=""
              >
                {copy.workshop}
              </Link>
            ) : null}
          </div>
        </div>
      </article>
    </li>
  );
}
