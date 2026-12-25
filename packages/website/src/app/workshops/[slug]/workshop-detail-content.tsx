import type { ReactNode } from "react";
import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
  SITE_ROW,
  SITE_ROW_TITLE,
} from "@/components/site/classes";
import { PosterThumb } from "@/components/plakat/poster-thumb";
import { cx } from "@/components/werk/cx";
import { DETAIL_COPY, formatDate, onDate } from "@/components/workshops/detail-copy";
import { KitSheet } from "@/components/workshops/kit-sheet";
import { WorkshopBand, wholeWords, workshopScene } from "@/components/workshops/workshop-band";
import { WorkshopStage } from "@/components/workshops/workshop-stage";
import { letterAnchor } from "@/features/home/lib/letter";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { workshopStage } from "@/lib/workshop-stage";
import { getWorkshops, type Workshop } from "@/lib/workshops";
import { WORKSHOP_PAGE_COPY } from "../workshop-copy";
import { splitTitle } from "../workshop-title";
import { WorkshopMaterialLink } from "./workshop-material-link";

interface Props {
  readonly workshop: Workshop;
  readonly locale: Locale;
}

const BODY = "text-[1.0625rem] leading-relaxed text-pretty";
const SECTION = "pt-20 lg:pt-32";

/** A no-break space before a currency sign, so "19.960 €" never ends a line with the number alone. */
function keepAmountsTogether(text: string): string {
  return text.replace(/(\d) (?=[€$£])/g, "$1\u00a0");
}

/** A band lede longer than this, with a second sentence, shows only its first sentence. */
const BAND_LEDE_MAX = 110;

/**
 * The band's one lede. A summary of one short sentence is shown whole; a
 * longer one with a second sentence is cut after the first. The full summary
 * stays in the registry, the hub row and the meta description.
 */
export function bandLede(summary: string): string {
  if (summary.length <= BAND_LEDE_MAX) return summary;
  const first = summary.split(/(?<=[.!?])\s+(?=\p{Lu})/u)[0] ?? summary;
  return first.length >= 40 ? first : summary;
}

/**
 * The case in one paragraph. Two workshops tell it in their description (the
 * `narrative` there only adds a detail), and the ESG case first says what the
 * three letters stand for.
 */
function caseText(workshop: Workshop): string {
  switch (workshop.slug) {
    case "geschaeftsberichte-mit-ki-lesen":
    case "datenbereitschaft-fuer-ki":
      return workshop.description;
    case "esg-berichte-mit-ki":
      return `${workshop.stageExplainer.body.split(/(?<=\.) /)[0]} ${workshop.caseStudy.narrative}`;
    default:
      return workshop.caseStudy.narrative;
  }
}

/** The workshops before and after this one, by number; the ends meet. */
function neighbours(workshop: Workshop, locale: Locale): readonly Workshop[] {
  const all = [...getWorkshops(locale)].sort((one, two) => one.number.localeCompare(two.number));
  const at = all.findIndex((entry) => entry.slug === workshop.slug);
  if (at < 0) return all.slice(0, 2);
  const near = [all[(at - 1 + all.length) % all.length], all[(at + 1) % all.length]];
  return [...new Set(near)].filter(
    (entry): entry is Workshop => entry !== undefined && entry.slug !== workshop.slug,
  );
}

export function WorkshopDetailContent({ workshop, locale }: Props) {
  const page = WORKSHOP_PAGE_COPY[locale].detail;
  const copy = DETAIL_COPY[locale];
  const { caseStudy } = workshop;
  const title = splitTitle(workshop.title);
  const time = copy.time(workshop.minutesLive, workshop.minutesSelfStudy);

  return (
    <article data-plakat-page={workshopScene(workshop.slug).plakat} className="pb-20 lg:pb-28">
      <WorkshopBand
        slug={workshop.slug}
        titleId="workshop-title"
        title={title.head}
        {...(title.subtitle ? { subtitle: title.subtitle } : {})}
        back={{
          href: localizeHref("/workshops", locale),
          label: page.allWorkshops,
          aria: page.backAria,
          nav: page.navigation,
        }}
        lead={keepAmountsTogether(bandLede(workshop.lede ?? workshop.summary))}
      >
        <BandActions workshop={workshop} locale={locale} />
        <p className="mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-pretty">
          {time} {copy.free}
        </p>
      </WorkshopBand>

      <section aria-labelledby="workshop-case-heading" className={cx(SITE_CONTAINER, "pt-16 lg:pt-28")}>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 id="workshop-case-heading" className={cx(SITE_H2, "max-w-[16ch]")}>
            {wholeWords(copy.caseHeading(caseStudy.companyName))}
          </h2>
          <div className="max-w-[60ch]">
            <p className={SITE_LEAD}>
              {keepAmountsTogether(caseText(workshop))}
            </p>
            {/* One case asks exactly what the page's title asks: said once. */}
            {caseStudy.decisionQuestion === title.head ? null : (
              <p className={cx(SITE_LEAD, "mt-6 font-bold")}>{caseStudy.decisionQuestion}</p>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="workshop-steps-heading" className={cx(SITE_CONTAINER, SECTION)}>
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <KitSheet
            slug={workshop.slug}
            locale={locale}
            className="self-start max-lg:order-2 lg:sticky lg:top-28"
          />
          <div>
            <h2 id="workshop-steps-heading" className={SITE_H2}>
              {copy.stepsHeading}
            </h2>
            <ol data-workshop-steps="" className="mt-8">
              {workshop.steps.map((step, index) => (
                <li key={step.n} className="border-t border-foreground pt-5 pb-9">
                  <h3 className={SITE_H3}>
                    {index + 1}. {step.title}
                  </h3>
                  <p className={cx(BODY, "mt-2.5 max-w-[60ch] text-muted-foreground")}>
                    {keepAmountsTogether(step.description)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <div className={cx(SITE_CONTAINER, "pt-16 lg:pt-24")}>
        <div className="grid gap-x-16 gap-y-16 lg:grid-cols-2">
          <div>
            <section aria-labelledby="workshop-practise-heading">
              <h2 id="workshop-practise-heading" className={SITE_H2}>
                {copy.practiseHeading}
              </h2>
              <Lines items={workshop.outcomes} className="mt-8" />
            </section>
            <section aria-labelledby="workshop-audience-heading" className="pt-14">
              <h2 id="workshop-audience-heading" className={SITE_H3}>
                {page.forWhom}
              </h2>
              <Lines items={workshop.audience} className="mt-5" />
              {workshop.notForYou ? (
                <p className={cx(BODY, "border-t border-border pt-4")}>
                  <strong className="block">{copy.notForYou}</strong>
                  <span className="mt-1.5 block max-w-[60ch] text-muted-foreground">
                    {workshop.notForYou}
                  </span>
                </p>
              ) : null}
            </section>
          </div>
          <section aria-labelledby="workshop-needs-heading">
            <h2 id="workshop-needs-heading" className={SITE_H2}>
              {copy.needsHeading}
            </h2>
            <dl data-workshop-needs="" className="mt-8">
              <Need label={copy.timeLabel} items={[time]} />
              <Need label={copy.needLabel} items={workshop.needs} />
              <Need label={copy.dataLabel} items={workshop.accessNote ? [workshop.accessNote] : []} />
              <Need label={page.notNeededHeading} items={workshop.notNeeded} />
              <Need label={page.notCoveredHeading} items={workshop.notCovered} />
            </dl>
          </section>
        </div>
      </div>

      <div className={SECTION}>
        <WorkshopStage workshop={workshop} locale={locale} />
      </div>

      <section aria-labelledby="workshop-team-heading" className={cx(SITE_CONTAINER, SECTION)}>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 id="workshop-team-heading" className={SITE_H2}>
            {copy.team.heading}
          </h2>
          <div className="max-w-[60ch]">
            <p className={SITE_LEAD}>{copy.team.text}</p>
            <Link
              href={localizeHref(`/#${letterAnchor("workshop")}`, locale)}
              prefetch={false}
              className={cx(SITE_LINK, "mt-3 text-[1.0625rem]")}
            >
              {copy.team.action}
            </Link>
          </div>
        </div>
      </section>

      <Neighbours workshop={workshop} locale={locale} />
      <Provenance workshop={workshop} locale={locale} />
    </article>
  );
}

/** The first actions: the slides, or the kit of a workshop without slides, then the rest as links. */
function BandActions({ workshop, locale }: Props) {
  const page = WORKSHOP_PAGE_COPY[locale].detail;
  const { a, b } = workshopStage(workshop, locale);
  const demo = workshop.materials.find((material) => material.role === "demo");
  const first = a && { material: a.material, label: a.kind === "slides" ? page.stage.slides : page.stage.lab };
  const second = b && { material: b.material, label: b.kind === "kit" ? page.stage.kit : page.stage.case };
  const practice = demo && { material: demo, label: page.demoAction };
  const [main, ...links] = (
    a?.kind === "slides" ? [first, practice, second] : [second, practice, first]
  ).filter((action) => action !== undefined);
  if (!main) return null;

  return (
    <div data-band-actions="" className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
      <WorkshopMaterialLink workshopSlug={workshop.slug} material={main.material} className={SITE_BUTTON}>
        {main.label}
      </WorkshopMaterialLink>
      {links.map((action) => (
        <WorkshopMaterialLink
          key={action.label}
          workshopSlug={workshop.slug}
          material={action.material}
          className={cx(SITE_LINK, "text-[1.0625rem]")}
        >
          {action.label}
        </WorkshopMaterialLink>
      ))}
    </div>
  );
}

function Lines({ items, className }: { readonly items: readonly string[]; readonly className: string }) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item} className={cx(BODY, "border-t border-border py-4")}>
          <span className="block max-w-[60ch]">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Need({ label, items }: { readonly label: string; readonly items: readonly string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="border-t border-border py-4">
      <dt className="text-[1.0625rem] font-bold">{label}</dt>
      {items.map((item) => (
        <dd key={item} className={cx(BODY, "mt-1.5 max-w-[60ch] text-muted-foreground")}>
          {item}
        </dd>
      ))}
    </div>
  );
}

function Neighbours({ workshop, locale }: Props) {
  const copy = DETAIL_COPY[locale];
  return (
    <section aria-labelledby="workshop-more-heading" className={cx(SITE_CONTAINER, SECTION)}>
      <h2 id="workshop-more-heading" className={SITE_H2}>
        {copy.more}
      </h2>
      <ul className="mt-8 grid gap-x-16 gap-y-10 lg:mt-10 lg:grid-cols-2">
        {neighbours(workshop, locale).map((entry) => {
          const scene = workshopScene(entry.slug);
          return (
            <li key={entry.slug}>
              <Link href={localizeHref(`/workshops/${entry.slug}`, locale)} prefetch={false} className={SITE_ROW}>
                <span className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-7">
                  <PosterThumb plakat={scene.plakat} motif={scene.motif} size="cover" cornerDots={false} />
                  <span className="block">
                    <span className={cx(SITE_ROW_TITLE, "block")}>{entry.title}</span>
                    <span className={cx(BODY, "mt-2.5 block max-w-[44ch] text-muted-foreground")}>
                      {entry.summary}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Who checked it and when, what is invented, and the one real source where there is one. */
function Provenance({ workshop, locale }: Props) {
  const page = WORKSHOP_PAGE_COPY[locale].detail;
  const copy = DETAIL_COPY[locale];
  const { caseStudy, provenance, realWorldCase } = workshop;
  const noteSaysInvented = /erfunden|invented/i.test(provenance.note);
  const sentences: ReactNode[] = [
    copy.checked(provenance.author, onDate(provenance.reviewedAt, locale)),
    provenance.aiOutputsRecordedAt ? copy.recorded(onDate(provenance.aiOutputsRecordedAt, locale)) : null,
    caseStudy.isFictional ? (noteSaysInvented ? null : page.inventedNote) : `${page.realCompanyData}.`,
    provenance.note,
  ].filter(Boolean);

  return (
    <footer
      aria-label={page.provenanceHeading}
      data-workshop-provenance=""
      className={cx(SITE_CONTAINER, "pt-16 lg:pt-24")}
    >
      <div className="border-t border-border pt-6 text-[1.0625rem] leading-relaxed text-muted-foreground">
        <p className="max-w-[75ch] text-pretty">{sentences.join(" ")}</p>
        {realWorldCase ? (
          <p className="mt-2">
            {page.source}:{" "}
            <a
              href={realWorldCase.sourceHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(SITE_LINK, "text-foreground")}
            >
              {realWorldCase.source}
              <span className="sr-only"> {copy.newWindow}</span>
            </a>
            , {page.published}{" "}
            <time dateTime={realWorldCase.sourcePublishedAt}>
              {formatDate(realWorldCase.sourcePublishedAt, locale)}
            </time>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
