import Image from "next/image";
import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
  SITE_ROW,
  SITE_ROW_TITLE,
} from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { letterAnchor } from "@/lib/letter-anchor";
import { TOOLS, type Tool } from "../catalog";
import { WISHES } from "../crm/wishes";
import { compare } from "../simulator/engine";
import { DEFAULTS } from "../simulator/model";
import { presetWorkflow } from "../simulator/presets";
import { HUB_COPY } from "./hub-copy";
import "@/components/site/bands.css";

function toolBySlug(slug: string): Tool {
  const tool = TOOLS.find((entry) => entry.slug === slug);
  if (!tool) throw new Error(`"${slug}" is missing in the tool catalog.`);
  return tool;
}

const CRM = toolBySlug("eigenes-crm");
const SIMULATOR = toolBySlug("ablauf-simulator");
const REVIEW = toolBySlug("fehler-finden");
const APPS = TOOLS.filter((tool) => !tool.own);

/** The simulator's own example, so that the hub shows what the tool will show. */
const OFFERS = compare(presetWorkflow("angebot", "de"));
const hours = (minutes: number) => Math.round(minutes / 60);

function ToolPicture({
  tool,
  src = tool.picture,
  alt,
  locale,
  sizes,
  first = false,
}: {
  readonly tool: Tool;
  readonly src?: string;
  readonly alt: string;
  readonly locale: Locale;
  readonly sizes: string;
  readonly first?: boolean;
}) {
  return (
    <Link
      href={localizeHref(tool.href, locale)}
      prefetch={false}
      className="block border border-foreground bg-white outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-foreground"
    >
      <Image
        src={src}
        width={1600}
        height={1000}
        alt={alt}
        sizes={sizes}
        priority={first}
        className="h-auto w-full"
      />
    </Link>
  );
}

/** The eight wishes as sentences. Each opens the tool with this one fulfilled. */
function WishLinks({ locale }: { readonly locale: Locale }) {
  const copy = HUB_COPY[locale].crm;
  return (
    <div>
      <h3 className={`${SITE_H3} pb-4 lg:pt-4`}>{copy.wishes}</h3>
      <ul className="border-b border-hairline">
        {WISHES.map(({ id, text }) => (
          <li key={id} className="border-t border-hairline first:border-foreground">
            <Link
              href={localizeHref(`${CRM.href}?wunsch=${id}`, locale)}
              prefetch={false}
              className={`${SITE_ROW} flex min-h-12 items-center py-2.5 text-lg leading-snug hover:underline hover:underline-offset-4`}
            >
              {copy.quote(text[locale].sentence)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Today and with AI for the same example, two rows and two columns. */
function ExampleTable({ locale }: { readonly locale: Locale }) {
  const copy = HUB_COPY[locale].example;
  const rows = [
    [copy.work, Math.round(OFFERS.today.hoursPerWeek), Math.round(OFFERS.planned.hoursPerWeek)],
    [copy.duration, hours(OFFERS.today.medianMinutes), hours(OFFERS.planned.medianMinutes)],
  ] as const;
  const number = "w-[22%] py-3 text-right font-headline text-4xl font-semibold proportional-nums sm:text-5xl";
  return (
    <div className="grid items-start gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <table className="w-full border-collapse text-left">
        <caption className={`${SITE_H3} pb-3 text-left`}>{copy.title}</caption>
        <thead>
          <tr className="border-b border-foreground align-bottom">
            <td />
            <th scope="col" className="pb-2 text-right font-bold">{copy.today}</th>
            <th scope="col" className="pb-2 text-right font-bold">{copy.planned}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, today, planned]) => (
            <tr key={label} className="border-b border-hairline align-baseline">
              <th scope="row" className="py-3 text-lg font-normal leading-snug">{label}</th>
              <td className={number}>{today}</td>
              <td className={number}>{planned}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="lg:pt-1">
        <p className="max-w-[54ch] text-lg leading-relaxed">{copy.reason}</p>
        <p className="mt-2 max-w-[54ch] text-[0.9375rem] leading-relaxed text-muted-foreground">{copy.invented}</p>
      </div>
    </div>
  );
}

export function ToolsHubPage({ locale }: { readonly locale: Locale }) {
  const copy = HUB_COPY[locale];
  return (
    <div>
      <header data-band="sky">
        <div className={`${SITE_CONTAINER} pt-10 lg:pt-20`}>
          <h1 className={SITE_H1}>
            {copy.title[0]} <span className="lg:block">{copy.title[1]}</span>
          </h1>
          <div className="mt-6 grid items-end gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,1fr)_auto]">
            <p className={`${SITE_LEAD} max-w-[56ch]`}>{copy.lead}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-4">
              {([
                [CRM, copy.crm, SITE_BUTTON],
                [SIMULATOR, copy.simulator, SITE_BUTTON_QUIET],
                [REVIEW, copy.review, SITE_BUTTON_QUIET],
              ] as const).map(([tool, text, button]) => (
                <li key={tool.slug} className="flex flex-wrap items-center gap-x-4 sm:block">
                  <Link href={localizeHref(tool.href, locale)} className={button}>{text.open}</Link>
                  <span className="block sm:mt-1.5">{text.minutes}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* The picture lies half on the band and half on the page. */}
          <div className="mt-9 aspect-[32/10] lg:mt-12" />
        </div>
      </header>

      <section aria-labelledby="crm-title" className={`${SITE_CONTAINER} pb-16 lg:pb-28`}>
        <div className="relative -mt-[31.25%]">
          <ToolPicture
            tool={CRM}
            src={copy.crm.picture}
            alt={copy.crm.alt}
            locale={locale}
            sizes="(min-width: 1280px) 74rem, 100vw"
            first
          />
        </div>
        <div className="mt-8 grid gap-x-16 gap-y-10 lg:mt-14 lg:grid-cols-2">
          <div>
            <h2 id="crm-title" className={SITE_H2}>{CRM.copy[locale].name}</h2>
            <div className="mt-5 max-w-[54ch] space-y-4 text-lg leading-relaxed">
              {copy.crm.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <Link href={localizeHref(CRM.href, locale)} className={`${SITE_LINK} mt-3 text-lg`}>{copy.crm.open}</Link>
          </div>
          <WishLinks locale={locale} />
        </div>
      </section>

      <section aria-labelledby="simulator-title" className={`${SITE_CONTAINER} pb-16 lg:pb-28`}>
        <div className="grid items-start gap-x-16 gap-y-8 border-t border-foreground pt-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:pt-14">
          <ToolPicture tool={SIMULATOR} alt={copy.simulator.alt} locale={locale} sizes="(min-width: 1280px) 42rem, 100vw" />
          <div>
            <h2 id="simulator-title" className={SITE_H2}>{SIMULATOR.copy[locale].name}</h2>
            <div className="mt-5 max-w-[54ch] space-y-4 text-lg leading-relaxed">
              {copy.simulator.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <Link href={localizeHref(SIMULATOR.href, locale)} className={`${SITE_LINK} mt-3 text-lg`}>{copy.simulator.open}</Link>
          </div>
        </div>
        <div className="mt-10 lg:mt-14">
          <ExampleTable locale={locale} />
        </div>
      </section>

      <section aria-labelledby="review-title" data-band="apricot">
        <div className={`${SITE_CONTAINER} grid items-center gap-x-12 gap-y-10 py-14 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] lg:py-20 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:gap-x-16`}>
          <div>
            <h2 id="review-title" className={SITE_H2}>{REVIEW.copy[locale].name}</h2>
            <p className={`${SITE_LEAD} mt-5`}>{copy.review.lead(DEFAULTS.catchRate)}</p>
            <div className="mt-5 max-w-[54ch] space-y-4 text-lg leading-relaxed">
              {copy.review.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <p className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href={localizeHref(REVIEW.href, locale)} className={SITE_BUTTON}>{copy.review.open}</Link>
              {copy.review.minutes}
            </p>
          </div>
          <ToolPicture tool={REVIEW} alt={copy.review.alt} locale={locale} sizes="(min-width: 1024px) 44rem, 100vw" />
        </div>
      </section>

      <section aria-labelledby="apps-title" className={`${SITE_CONTAINER} pt-16 lg:pt-28`}>
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
          <h2 id="apps-title" className={SITE_H2}>{copy.apps.title}</h2>
          <p className={`${SITE_LEAD} max-w-[46ch] text-muted-foreground`}>{copy.apps.lead}</p>
        </div>
        <ul className="mt-10 grid gap-x-16 border-b border-foreground lg:grid-cols-2">
          {APPS.map((app) => (
            <li key={app.slug} className="border-t border-foreground">
              <Link
                href={localizeHref(app.href, locale)}
                prefetch={false}
                className={`${SITE_ROW} grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-x-6 py-5 sm:grid-cols-[10rem_minmax(0,1fr)]`}
              >
                <Image src={app.picture} width={320} height={200} alt="" sizes="10rem" className="aspect-[16/10] w-full border border-hairline object-cover object-top" />
                <span>
                  <span className={`${SITE_ROW_TITLE} block`}>{app.copy[locale].name}</span>
                  <span className="mt-1 block max-w-[52ch] text-lg leading-relaxed text-muted-foreground">{app.copy[locale].text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="offer-title" className={`${SITE_CONTAINER} grid gap-x-16 gap-y-4 py-16 lg:grid-cols-2 lg:py-28`}>
        <h2 id="offer-title" className={SITE_H3}>{copy.offer.title}</h2>
        <div>
          <p className="max-w-[54ch] text-lg leading-relaxed">{copy.offer.text}</p>
          <Link href={localizeHref(`/#${letterAnchor("app")}`, locale)} className={`${SITE_BUTTON_QUIET} mt-6`}>
            {copy.offer.action}
          </Link>
        </div>
      </section>
    </div>
  );
}
