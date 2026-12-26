import Image from "next/image";
import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { letterAnchor } from "@/lib/letter-anchor";
import { CRM_COPY } from "./crm-copy";
import { Workbench } from "./workbench/workbench";
import "@/components/site/bands.css";

/** The five steps from the first list to an app for everybody. */
function Company({ locale }: { readonly locale: Locale }) {
  const copy = CRM_COPY[locale].company;
  return (
    <section aria-labelledby="company-title" className={`${SITE_CONTAINER} pt-16 lg:pt-28`}>
      <div className="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <h2 id="company-title" className={SITE_H2}>{copy.title}</h2>
        <p className={`${SITE_LEAD} max-w-[46ch]`}>{copy.lead}</p>
      </div>
      <ol className="mt-10 border-b border-foreground lg:mt-14">
        {copy.steps.map(({ title, text, sources }, i) => (
          <li key={title} className="grid gap-x-16 gap-y-2 border-t border-foreground py-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:py-7">
            <h3 className={`${SITE_H3} grid grid-cols-[2.25rem_minmax(0,1fr)]`}>
              <span>{i + 1}</span>
              <span>{title}</span>
            </h3>
            <div className="max-w-[62ch] pl-9 text-lg leading-relaxed lg:pl-0">
              <p>{text}</p>
              {sources ? (
                <p className="mt-1 flex flex-wrap gap-x-6 text-[1.0625rem]">
                  {sources.map(({ label, href }) => (
                    <a key={href} href={href} className={`${SITE_LINK} font-normal`}>{label}</a>
                  ))}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[0.9375rem] text-muted-foreground">{copy.asOf}</p>
    </section>
  );
}

function Limits({ locale }: { readonly locale: Locale }) {
  const { wrong, buy } = CRM_COPY[locale];
  return (
    <div className={`${SITE_CONTAINER} grid gap-x-16 gap-y-14 py-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:py-28`}>
      <section aria-labelledby="wrong-title">
        <h2 id="wrong-title" className={SITE_H3}>{wrong.title}</h2>
        <dl className="mt-5 border-b border-hairline">
          {wrong.rows.map(({ title, text }) => (
            <div key={title} className="border-t border-hairline py-4">
              <dt className="font-bold">{title}</dt>
              <dd className="mt-1 max-w-[62ch] text-lg leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="buy-title">
        <h2 id="buy-title" className={SITE_H3}>{buy.title}</h2>
        <div className="mt-5 max-w-[54ch] space-y-4 border-t border-hairline pt-4 text-lg leading-relaxed">
          {buy.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>
    </div>
  );
}

const APP_PICTURE = { width: 1440, height: 900 } as const;

function Starter({ locale }: { readonly locale: Locale }) {
  const copy = CRM_COPY[locale].starter;
  return (
    <section id="app-mitnehmen" aria-labelledby="starter-title" data-band="apricot" className="scroll-mt-16">
      <div className={`${SITE_CONTAINER} py-14 lg:py-24`}>
        <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <h2 id="starter-title" className={SITE_H2}>{copy.title}</h2>
            <div className="mt-5 max-w-[54ch] space-y-4 text-lg leading-relaxed">
              {copy.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <a href="/werkzeuge/eigenes-crm/starter.zip" download className={`${SITE_BUTTON} mt-7`}>{copy.download}</a>
            <p className="mt-3 max-w-[40ch] text-[1.0625rem] leading-relaxed">{copy.file}</p>
          </div>
          <Image
            src={`/tools/eigenes-crm-start-${locale}.webp`}
            {...APP_PICTURE}
            alt={copy.picture}
            sizes="(min-width: 1280px) 42rem, 100vw"
            className="h-auto w-full border border-foreground bg-white lg:mt-3"
          />
        </div>

        <div className="mt-12 grid gap-x-16 gap-y-10 border-t border-foreground pt-8 lg:mt-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <h3 className={SITE_H3}>{copy.start}</h3>
            <p className="mt-3 max-w-[54ch] text-lg leading-relaxed">{copy.need}</p>
          </div>
          <div>
            <ol className="space-y-5">
              {copy.commands.map(({ code, text }) => (
                <li key={code} className="grid gap-x-8 gap-y-2 sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-start">
                  <code className="rounded-md bg-[var(--color-inset)] px-4 py-2.5 font-mono text-[1.0625rem]">{code}</code>
                  <span className="max-w-[54ch] text-lg leading-relaxed sm:pt-1.5">{text}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 max-w-[62ch] text-lg leading-relaxed">{copy.windows}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-x-16 gap-y-3 border-t border-foreground pt-8 lg:mt-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <h3 className={SITE_H3}>{copy.limitTitle}</h3>
          <p className="max-w-[62ch] text-lg leading-relaxed">{copy.limit}</p>
        </div>
      </div>
    </section>
  );
}

function Offer({ locale }: { readonly locale: Locale }) {
  const copy = CRM_COPY[locale].offer;
  return (
    <section aria-labelledby="offer-title" className={`${SITE_CONTAINER} grid gap-x-16 gap-y-4 py-16 lg:grid-cols-2 lg:py-28`}>
      <h2 id="offer-title" className={SITE_H3}>{copy.title}</h2>
      <div>
        <p className="max-w-[54ch] text-lg leading-relaxed">{copy.text}</p>
        <Link href={localizeHref(`/#${letterAnchor("app")}`, locale)} className={`${SITE_BUTTON_QUIET} mt-6`}>{copy.action}</Link>
      </div>
    </section>
  );
}

/** /werkzeuge/eigenes-crm: an Excel list becomes a CRM, one wish at a time. */
export function CrmPage({ locale }: { readonly locale: Locale }) {
  const copy = CRM_COPY[locale].head;
  return (
    <div>
      <header className={`${SITE_CONTAINER} grid items-end gap-x-16 gap-y-3 pb-7 pt-7 lg:grid-cols-2 lg:pb-8 lg:pt-9`}>
        <h1 className={`${SITE_H2} max-w-[18ch]`}>{copy.title}</h1>
        <p className="max-w-[56ch] text-lg leading-relaxed text-pretty">{copy.lead}</p>
      </header>
      <Workbench locale={locale} />
      <Company locale={locale} />
      <Limits locale={locale} />
      <Starter locale={locale} />
      <Offer locale={locale} />
    </div>
  );
}
