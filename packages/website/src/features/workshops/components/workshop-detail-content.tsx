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
import { DETAIL_COPY, formatDate, noBreaks, onDate } from "@/features/workshops/components/detail-copy";
import { materialActions } from "@/features/workshops/components/material-actions";
import { WorkshopBand, wholeWords, workshopScene } from "@/features/workshops/components/workshop-band";
import { WorkshopStage } from "@/features/workshops/components/workshop-stage";
import { letterAnchor } from "@/lib/letter-anchor";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { getWorkshops, type Workshop } from "@/features/workshops/catalog/workshops";
import { WORKSHOP_PAGE_COPY, workshopText } from "./workshop-copy";
import { splitTitle } from "./workshop-title";
import { WorkshopMaterialLink } from "./workshop-material-link";

interface Props {
  readonly workshop: Workshop;
  readonly locale: Locale;
}

const BODY = "text-[1.0625rem] leading-relaxed text-pretty";
const SECTION = "pt-20 lg:pt-28";
/** Heading or title left, text right. */
const SPLIT = "grid gap-x-16 gap-y-2.5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]";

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
  const { detail: page, labels, time } = WORKSHOP_PAGE_COPY[locale];
  const copy = DETAIL_COPY[locale];
  const text = workshopText(workshop, locale);
  const { caseStudy } = workshop;
  const title = splitTitle(workshop.title);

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
        lead={text.sentence}
      >
        <BandActions workshop={workshop} locale={locale} />
        <p className="mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-pretty">
          {time(workshop.minutesLive, workshop.minutesSelfStudy)}. {copy.free}
        </p>
      </WorkshopBand>

      <div className={cx(SITE_CONTAINER, "grid gap-x-16 gap-y-16 pt-16 lg:grid-cols-2 lg:pt-28")}>
        <section aria-labelledby="workshop-case-heading">
          <h2 id="workshop-case-heading" className={SITE_H2}>
            {wholeWords(copy.caseHeading(caseStudy.companyName))}
          </h2>
          <p className={cx(SITE_LEAD, "mt-6 max-w-[52ch]")}>
            {noBreaks(text.caseText ?? caseStudy.narrative)}
          </p>
          {/* One case asks exactly what the page's title asks: said once. */}
          {caseStudy.decisionQuestion === title.head ? null : (
            <p className={cx(SITE_LEAD, "mt-6 max-w-[52ch] font-bold")}>
              {noBreaks(caseStudy.decisionQuestion)}
            </p>
          )}
        </section>
        <section aria-labelledby="workshop-before-heading">
          <h2 id="workshop-before-heading" className={SITE_H2}>
            {copy.beforeHeading}
          </h2>
          <dl data-workshop-facts="" className="mt-6 border-b border-border lg:mt-7">
            <Fact label={labels.who} lines={[text.audience]} />
            <Fact label={labels.needs} lines={[...text.bring, copy.noNeed]} />
            <Fact label={labels.takeaway} lines={[text.takeaway]} />
            <Fact label={labels.notCovered} lines={[text.notCovered]} />
          </dl>
        </section>
      </div>

      <section aria-labelledby="workshop-steps-heading" className={cx(SITE_CONTAINER, SECTION)}>
        <h2 id="workshop-steps-heading" className={SITE_H2}>
          {copy.stepsHeading}
        </h2>
        <ol data-workshop-steps="" className="mt-8 border-b border-foreground lg:mt-10">
          {workshop.steps.map((step, index) => (
            <li key={step.n} className={cx(SPLIT, "border-t border-foreground pt-5 pb-6")}>
              <h3 className={SITE_H3}>
                {index + 1}. {step.title}
              </h3>
              <p className={cx(BODY, "max-w-[62ch]")}>
                {noBreaks(text.steps?.[index] ?? step.description)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <div className={SECTION}>
        <WorkshopStage workshop={workshop} locale={locale} />
      </div>

      <section aria-labelledby="workshop-team-heading" className={cx(SITE_CONTAINER, SECTION)}>
        <div className={SPLIT}>
          <h2 id="workshop-team-heading" className={SITE_H2}>
            {copy.team.heading}
          </h2>
          <div className="max-lg:mt-2">
            <p className={cx(SITE_LEAD, "max-w-[52ch]")}>{copy.team.text}</p>
            <Link
              href={localizeHref(`/#${letterAnchor("workshop")}`, locale)}
              prefetch={false}
              className={cx(SITE_LINK, "mt-2 text-[1.0625rem]")}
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
  const [main, ...links] = materialActions(workshop, locale);
  if (!main) return null;

  return (
    <div data-band-actions="" className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
      <WorkshopMaterialLink workshopSlug={workshop.slug} material={main.material} className={SITE_BUTTON}>
        {main.label}
      </WorkshopMaterialLink>
      {links.map((action) => (
        <WorkshopMaterialLink
          key={action.kind}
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

/** The same facts as on the overview, in full. */
function Fact({ label, lines }: { readonly label: string; readonly lines: readonly string[] }) {
  if (lines.length === 0) return null;
  return (
    <div className="grid gap-x-6 gap-y-1 border-t border-border py-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className={cx(BODY, "font-bold")}>{label}</dt>
      {lines.map((line) => (
        <dd key={line} className={cx(BODY, "max-w-[60ch] text-muted-foreground sm:col-start-2")}>
          {noBreaks(line)}
        </dd>
      ))}
    </div>
  );
}

function Neighbours({ workshop, locale }: Props) {
  const { time } = WORKSHOP_PAGE_COPY[locale];
  return (
    <section aria-labelledby="workshop-more-heading" className={cx(SITE_CONTAINER, SECTION)}>
      <h2 id="workshop-more-heading" className={SITE_H2}>
        {DETAIL_COPY[locale].more}
      </h2>
      <ul className="mt-8 grid gap-x-16 gap-y-8 lg:mt-10 lg:grid-cols-2">
        {neighbours(workshop, locale).map((entry) => {
          const scene = workshopScene(entry.slug);
          return (
            <li key={entry.slug}>
              <Link href={localizeHref(`/workshops/${entry.slug}`, locale)} prefetch={false} className={SITE_ROW}>
                <span className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-7">
                  <PosterThumb plakat={scene.plakat} motif={scene.motif} size="cover" cornerDots={false} />
                  <span className="block">
                    <span className={cx(SITE_ROW_TITLE, "block text-balance")}>{splitTitle(entry.title).head}</span>
                    <span className={cx(BODY, "mt-2 block max-w-[44ch] text-muted-foreground")}>
                      {workshopText(entry, locale).who}. {time(entry.minutesLive, entry.minutesSelfStudy)}.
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
  const sentences = [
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
        <p className="max-w-[75ch] text-pretty">{noBreaks(sentences.join(" "))}</p>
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
