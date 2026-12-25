import type { Metadata } from "next";
import Image from "next/image";
import {
  SITE_CONTAINER,
  SITE_H1,
  SITE_H3,
  SITE_LEAD,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { FEEDBACK_COPY } from "@/lib/i18n/public-info-copy";
import type { Locale } from "@/lib/i18n/locale";
import { getRuntimeFeatures } from "@/lib/runtime-features";
import { LEGAL_IDENTITY } from "@/lib/legal-identity";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { createNoindexPageMetadata } from "@/lib/seo/page-metadata";
import { FEEDBACK_PAGE_COPY } from "@/features/feedback/feedback-copy";
import { FeedbackForm } from "@/features/feedback/components/feedback-form";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = FEEDBACK_COPY[locale];
  return createNoindexPageMetadata(
    getRuntimeFeatures().feedback ? copy.metadata : copy.contact.metadata,
  );
}

/** Email and LinkedIn, one per line. */
function ContactLines({ locale }: { readonly locale: Locale }) {
  const copy = FEEDBACK_COPY[locale].contact;
  const link =
    "inline-flex min-h-11 items-center break-all underline decoration-1 underline-offset-[6px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground";

  return (
    <dl>
      <div className="border-t border-foreground py-4">
        <dt>{copy.emailLabel}</dt>
        <dd>
          <a
            href={`mailto:${LEGAL_IDENTITY.email}`}
            className={`${SITE_H3} ${link} sm:text-3xl`}
          >
            {LEGAL_IDENTITY.email}
          </a>
        </dd>
      </div>
      <div className="border-y border-foreground py-4">
        <dt>{copy.linkedInLabel}</dt>
        <dd>
          <a
            href={LEGAL_IDENTITY.linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${SITE_H3} ${link}`}
          >
            {copy.linkedInText}
            <span className="sr-only"> ({copy.opensNewTab})</span>
          </a>
        </dd>
      </div>
    </dl>
  );
}

/** Without stored feedback the route is a plain contact page. */
function ContactContent({ locale }: { readonly locale: Locale }) {
  const copy = FEEDBACK_COPY[locale].contact;
  const page = FEEDBACK_PAGE_COPY[locale];

  return (
    <article>
      <PageHead
        title={copy.title}
        lead={page.contactLead}
        className="pb-6 lg:pb-8"
        picture={
          <Image
            src={TIM_ENTITY.portraitPath}
            width={800}
            height={800}
            alt={page.portraitAlt}
            priority
            sizes="(min-width: 1024px) 32rem, calc(100vw - 2.5rem)"
            className="h-auto w-full max-w-[32rem] lg:justify-self-end"
          />
        }
      >
        <ContactLines locale={locale} />
        <p className="mt-5 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
          {copy.errorHint}
        </p>
      </PageHead>
    </article>
  );
}

/** The form comes first; the address for a reply stands beside it. */
function FeedbackContent({ locale }: { readonly locale: Locale }) {
  const page = FEEDBACK_PAGE_COPY[locale];

  return (
    <article
      className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 pb-20 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr] lg:pb-28 lg:pt-20`}
    >
      <header>
        <h1 className={`${SITE_H1} max-w-[14ch]`}>{page.title}</h1>
        <p className={`${SITE_LEAD} mt-6 max-w-[44ch] text-muted-foreground`}>
          {page.lead}
        </p>
      </header>

      <section
        aria-label={page.title}
        className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-2"
      >
        <FeedbackForm locale={locale} />
      </section>

      <aside className="max-w-[56ch] space-y-8 text-[1.0625rem] leading-relaxed">
        <div>
          <h2 className={SITE_H3}>{page.replyHeading}</h2>
          <p className="mb-5 mt-2">{page.reply}</p>
          <ContactLines locale={locale} />
        </div>
        <div>
          <h2 className={SITE_H3}>{page.sentHeading}</h2>
          <p className="mt-2">{page.sent}</p>
        </div>
      </aside>
    </article>
  );
}

export default async function FeedbackPage() {
  const locale = await getRequestLocale();
  return getRuntimeFeatures().feedback ? (
    <FeedbackContent locale={locale} />
  ) : (
    <ContactContent locale={locale} />
  );
}
