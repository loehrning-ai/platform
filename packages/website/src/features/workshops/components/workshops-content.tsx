import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Workshop, WorkshopNumber } from "@/features/workshops/catalog/workshops";
import { letterAnchor } from "@/lib/letter-anchor";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { workshopPlakat, type WorkshopPlakat } from "@/lib/plakat/palettes";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { PosterCover } from "@/components/plakat";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { cx } from "@/components/werk/cx";
import { formatDate } from "@/features/workshops/components/detail-copy";
import { wholeWords } from "@/features/workshops/components/workshop-band";
import "@/components/site/bands.css";
import {
  WORKSHOP_PAGE_COPY,
  workshopText,
  type WorkshopGroup,
} from "./workshop-copy";
import { splitTitle } from "./workshop-title";

interface Props {
  readonly workshops: readonly Workshop[];
  readonly locale: Locale;
}

/** Workshops the hub calls new. */
const NEW_WORKSHOPS: ReadonlySet<WorkshopNumber> = new Set(["07"]);

/**
 * The recommended first workshop is not "the newest": it stays on this one
 * when a newer one leads the page (workshop-standard 4.2).
 */
const RECOMMENDED_START: WorkshopNumber = "03";

const GROUP_OF: Readonly<Record<WorkshopNumber, WorkshopGroup>> = {
  "01": "figures",
  "02": "figures",
  "03": "figures",
  "04": "documents",
  "05": "documents",
  "06": "documents",
  "07": "figures",
};

/**
 * A workshop without a registered poster still gets one; palettes.test.ts
 * keeps every published workshop mapped, so this only guards new entries.
 */
const FALLBACK_POSTER: WorkshopPlakat = { plakat: "lemons", motif: "fan" };

/**
 * Hub order: newest first, so the latest workshop leads the page. The
 * registry order stays untouched for machine surfaces.
 */
export function orderWorkshopsForHub(
  workshops: readonly Workshop[],
): readonly Workshop[] {
  return [...workshops].sort((a, b) => b.number.localeCompare(a.number));
}

/** Newest first inside each group; the group with the newest one leads. */
function groupWorkshops(
  ordered: readonly Workshop[],
): readonly (readonly [WorkshopGroup, readonly Workshop[]])[] {
  const groups = new Map<WorkshopGroup, Workshop[]>();
  for (const workshop of ordered) {
    const group = GROUP_OF[workshop.number];
    groups.set(group, [...(groups.get(group) ?? []), workshop]);
  }
  return [...groups];
}

/** Every HTML deck opens its presenter view on P (02 to 07). */
function hasPresenterView(workshop: Workshop): boolean {
  return workshop.materials.some(
    (material) =>
      material.role === "presenter" ||
      (material.role === "deck" && material.kind === "html"),
  );
}

function languageNote(workshop: Workshop, locale: Locale): string | undefined {
  const foreign = (role: "deck" | "lab") =>
    workshop.materials.some(
      (material) => material.role === role && material.language !== locale,
    );
  if (foreign("deck")) return WORKSHOP_PAGE_COPY[locale].hub.foreignSlides;
  if (foreign("lab")) return WORKSHOP_PAGE_COPY[locale].hub.foreignLab;
  return undefined;
}

/** Facts read as sentences once a second one follows. */
function sentences(first: string, second: string | undefined): string {
  if (!second) return first;
  return `${first.endsWith(".") ? first : `${first}.`} ${second}`;
}

const TEXT_LINK =
  "font-bold text-foreground underline decoration-1 underline-offset-4 outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground";

/**
 * The link's ::after covers its whole row, so the poster and the facts are
 * clickable too, and the row shows the focus ring.
 */
const ROW_FOCUS =
  "has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-solid has-[a:focus-visible]:outline-foreground";
const ROW_LINK =
  "after:absolute after:inset-0 supports-[selector(:has(*))]:focus-visible:outline-none";

export function WorkshopsContent({ workshops, locale }: Props) {
  const copy = WORKSHOP_PAGE_COPY[locale].hub;
  const ordered = orderWorkshopsForHub(workshops);
  const [newest, ...others] = ordered;
  const groups = groupWorkshops(others);
  const listed = [newest, ...groups.flatMap(([, members]) => members)].filter(
    (workshop): workshop is Workshop => workshop !== undefined,
  );
  const first = workshops.find(
    (workshop) => workshop.number === RECOMMENDED_START,
  );
  const withPresenter = workshops
    .filter(hasPresenterView)
    .map((workshop) => workshop.number)
    .sort();
  const withoutPresenter = workshops
    .filter((workshop) => !hasPresenterView(workshop))
    .map((workshop) => workshop.number)
    .sort();
  const askHref = localizeHref(`/#${letterAnchor("workshop")}`, locale);

  return (
    <div>
      <PageHead
        title={copy.title}
        titleClassName="max-w-[15ch]"
        lead={copy.lead}
        picture={
          listed.length > 0 ? (
            <Finder workshops={listed} locale={locale} />
          ) : undefined
        }
      >
        <Link href={askHref} prefetch={false} className={SITE_BUTTON}>
          {copy.ask}
        </Link>
        {first ? (
          <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
            {copy.start[0]}
            <Link
              href={localizeHref(`/workshops/${first.slug}`, locale)}
              prefetch={false}
              className={TEXT_LINK}
            >
              {first.title}
            </Link>
            {/* A title that ends in its own question mark needs no full stop. */}
            {/[?!.]$/.test(first.title)
              ? copy.start[1].replace(/^\./, "")
              : copy.start[1]}
          </p>
        ) : null}
      </PageHead>

      {newest ? (
        <div className={SITE_CONTAINER}>
          <NewestWorkshop workshop={newest} locale={locale} />
        </div>
      ) : (
        <p
          role="status"
          className={`${SITE_CONTAINER} pb-16 text-lg text-muted-foreground`}
        >
          {copy.empty}
        </p>
      )}

      {groups.map(([group, members]) => (
        <section
          key={group}
          aria-labelledby={`workshops-${group}`}
          className={`${SITE_CONTAINER} pt-16 lg:pt-28`}
        >
          <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
            <h2 id={`workshops-${group}`} className={SITE_H2}>
              {copy.groups[group].title}
            </h2>
            <p className={`${SITE_LEAD} max-w-[46ch] text-muted-foreground`}>
              {copy.groups[group].lead}
            </p>
          </div>
          <ul className="mt-8 border-b border-foreground lg:mt-12">
            {members.map((workshop) => (
              <li key={workshop.slug} className="border-t border-foreground">
                <WorkshopRow workshop={workshop} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {listed.length > 0 ? (
        <p
          className={`${SITE_CONTAINER} pt-8 text-[1.0625rem] leading-relaxed text-muted-foreground`}
        >
          <span className="block max-w-[65ch]">{copy.boundary}</span>
        </p>
      ) : null}

      <TeamBand
        withPresenter={withPresenter}
        withoutPresenter={withoutPresenter}
        askHref={askHref}
        locale={locale}
      />
    </div>
  );
}

/**
 * The jobs the workshops help with, each a jump to its workshop. From lg only:
 * on a phone the rows are as short as this list would be.
 */
function Finder({
  workshops,
  locale,
}: {
  readonly workshops: readonly Workshop[];
  readonly locale: Locale;
}) {
  return (
    <nav aria-labelledby="workshop-finder" className="hidden lg:block">
      <p id="workshop-finder" className="pb-3 text-lg font-bold">
        {WORKSHOP_PAGE_COPY[locale].hub.finder}
      </p>
      <ul className="border-b border-foreground">
        {workshops.map((workshop) => {
          const text = workshopText(workshop, locale);
          return (
            <li key={workshop.slug} className="border-t border-foreground">
              <a
                href={`#workshop-${workshop.slug}`}
                className="group flex min-h-12 items-baseline justify-between gap-6 py-2.5 text-[1.0625rem] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span className="group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                  {text.task}
                </span>
                <span className="text-right text-muted-foreground">
                  {text.who}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The workshop's own poster. Decorative: the heading names the workshop. */
function Poster({ workshop }: { readonly workshop: Workshop }) {
  const poster = workshopPlakat(workshop.slug) ?? FALLBACK_POSTER;
  return (
    <div aria-hidden="true" data-workshop-tile="">
      <PosterCover
        plakat={poster.plakat}
        motif={poster.motif}
        numeral={workshop.number}
      />
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="grid gap-x-6 border-t border-hairline py-2.5 sm:grid-cols-[8rem_minmax(0,1fr)] lg:gap-x-4 xl:gap-x-6">
      <dt className="font-bold">{label}</dt>
      <dd className="text-muted-foreground text-pretty">{children}</dd>
    </div>
  );
}

/** What people choose by: whose job it is, the time, the needs, the result. */
function Facts({
  workshop,
  locale,
  className,
}: {
  readonly workshop: Workshop;
  readonly locale: Locale;
  readonly className?: string;
}) {
  const { hub, labels, time } = WORKSHOP_PAGE_COPY[locale];
  const text = workshopText(workshop, locale);
  const { liveRunAt } = workshop.provenance;
  return (
    <dl className={cx("text-[1.0625rem] leading-normal", className)}>
      <Fact label={labels.who}>{sentences(text.who, text.whoNote)}</Fact>
      <Fact label={labels.time}>
        {sentences(
          time(workshop.minutesLive, workshop.minutesSelfStudy),
          liveRunAt ? hub.heldOn(formatDate(liveRunAt, locale)) : undefined,
        )}
      </Fact>
      <Fact label={labels.needs}>
        {sentences(text.needs, languageNote(workshop, locale))}
      </Fact>
      <Fact label={labels.takeaway}>{text.takeaway}</Fact>
    </dl>
  );
}

function NewestWorkshop({
  workshop,
  locale,
}: {
  readonly workshop: Workshop;
  readonly locale: Locale;
}) {
  const copy = WORKSHOP_PAGE_COPY[locale].hub;
  const headingId = `workshop-${workshop.slug}-heading`;
  return (
    <article
      id={`workshop-${workshop.slug}`}
      data-testid="workshop-row"
      aria-labelledby={headingId}
      className={cx(
        "relative grid scroll-mt-24 gap-x-10 gap-y-7 outline-offset-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-x-16 xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]",
        ROW_FOCUS,
      )}
    >
      <Poster workshop={workshop} />
      <div>
        <h2 id={headingId} className={SITE_H2}>
          {NEW_WORKSHOPS.has(workshop.number) ? `${copy.isNew} ` : null}
          {workshop.title}
        </h2>
        <p className={`${SITE_LEAD} mt-4 max-w-[46ch]`}>
          {workshopText(workshop, locale).sentence}
        </p>
        <Facts workshop={workshop} locale={locale} className="mt-7" />
        <Link
          href={localizeHref(`/workshops/${workshop.slug}`, locale)}
          prefetch={false}
          // Starts with the visible label (WCAG 2.5.3).
          aria-label={`${copy.view}: ${workshop.title}`}
          className={cx(SITE_BUTTON_QUIET, "mt-5", ROW_LINK)}
        >
          {copy.view}
        </Link>
      </div>
    </article>
  );
}

/**
 * One workshop of a group. The posters stand edge to edge and form one
 * column; on a phone a row is the poster, the title, whose job it is and how
 * long it takes, and everything else waits on the workshop's own page.
 */
function WorkshopRow({
  workshop,
  locale,
}: {
  readonly workshop: Workshop;
  readonly locale: Locale;
}) {
  const { time } = WORKSHOP_PAGE_COPY[locale];
  const headingId = `workshop-${workshop.slug}-heading`;
  const text = workshopText(workshop, locale);
  const title = splitTitle(workshop.title);
  return (
    <article
      id={`workshop-${workshop.slug}`}
      data-testid="workshop-row"
      aria-labelledby={headingId}
      className={cx(
        "group relative grid scroll-mt-24 grid-cols-[6.5rem_minmax(0,1fr)] -outline-offset-3 min-[360px]:grid-cols-[8rem_minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)]",
        ROW_FOCUS,
      )}
    >
      <Poster workshop={workshop} />
      <div className="min-w-0 py-3 pl-4 md:py-6 md:pl-10 lg:pl-16 lg:pt-8">
        <h3
          id={headingId}
          className={cx(SITE_H3, "text-balance max-sm:text-xl max-[359px]:text-lg lg:text-3xl")}
        >
          <Link
            href={localizeHref(`/workshops/${workshop.slug}`, locale)}
            prefetch={false}
            className={cx(
              "outline-none group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-foreground",
              ROW_LINK,
            )}
          >
            {wholeWords(title.head, "min-[380px]:whitespace-nowrap")}
            {title.subtitle ? (
              <span className="max-md:sr-only">: {title.subtitle}</span>
            ) : null}
          </Link>
        </h3>
        <p
          data-workshop-meta=""
          className="mt-2 text-[1.0625rem] leading-snug text-muted-foreground md:hidden"
        >
          {text.who}. {time(workshop.minutesLive, workshop.minutesSelfStudy)}.
        </p>
        <p className="mt-3 max-w-[58ch] text-lg leading-relaxed text-pretty max-md:hidden">
          {text.sentence}
        </p>
        <Facts
          workshop={workshop}
          locale={locale}
          className="mt-5 max-md:hidden"
        />
      </div>
    </article>
  );
}

/** Ask Tim for a session, or run one with the slides. */
function TeamBand({
  withPresenter,
  withoutPresenter,
  askHref,
  locale,
}: {
  readonly withPresenter: readonly string[];
  readonly withoutPresenter: readonly string[];
  readonly askHref: string;
  readonly locale: Locale;
}) {
  const copy = WORKSHOP_PAGE_COPY[locale].hub;
  return (
    <section
      aria-labelledby="workshop-team"
      data-band="acid"
      data-workshop-teams=""
      className="mt-16 lg:mt-28"
    >
      <div
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 py-14 sm:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(0,1fr)_30rem] lg:py-24`}
      >
        <div>
          <h2 id="workshop-team" className={SITE_H2}>
            {copy.team.title}
          </h2>
          <div className="mt-5 max-w-[52ch] space-y-4 text-lg leading-relaxed">
            {copy.team.text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Link
            href={askHref}
            prefetch={false}
            className={`${SITE_BUTTON} mt-7`}
          >
            {copy.ask}
          </Link>
          {withPresenter.length > 0 ? (
            <div className="mt-10 max-w-[36rem] border-t border-[var(--day-ink)] pt-5">
              <h3 className={SITE_H3}>{copy.team.selfTitle}</h3>
              <p className="mt-2 text-lg leading-relaxed">
                {copy.team.selfText(withPresenter, withoutPresenter)}
              </p>
            </div>
          ) : null}
        </div>
        <Image
          src={TIM_ENTITY.portraitPath}
          width={800}
          height={800}
          alt={copy.team.portraitAlt}
          sizes="(min-width: 1024px) 30rem, (min-width: 640px) 14rem, 60vw"
          className="h-auto w-3/5 self-start sm:w-full"
        />
      </div>
    </section>
  );
}
