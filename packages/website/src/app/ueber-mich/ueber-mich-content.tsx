import Image from "next/image";
import Link from "next/link";
import { CareerTimeline } from "@/components/about/career-timeline";
import { Credentials } from "@/components/about/credentials";
import { Offers } from "@/components/about/offers";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { PROFILE_COPY } from "@/lib/i18n/profile-copy";
import { LOEHRNING_LINKEDIN_URL, TIM_ENTITY } from "@/lib/seo/entity";
import "@/components/site/bands.css";

const INLINE_LINK =
  "inline-flex min-h-11 items-center font-bold underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)]";

export function UeberMichContent({ locale }: { readonly locale: Locale }) {
  const { metadata, hero, contact } = PROFILE_COPY[locale];
  const newTabNotice =
    locale === "de" ? ", öffnet in neuem Tab" : ", opens in a new tab";
  const mailto = `mailto:${TIM_ENTITY.email}?subject=${encodeURIComponent(contact.subject)}`;
  const profiles = [
    { href: TIM_ENTITY.linkedInUrl, label: contact.linkedIn },
    { href: LOEHRNING_LINKEDIN_URL, label: contact.linkedInCompany },
    { href: TIM_ENTITY.personalGithubUrl, label: contact.github },
  ] as const;

  return (
    <article className="w-full">
      <header
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-7 pt-10 sm:grid-cols-2 sm:grid-rows-[1fr_auto_auto_1fr] sm:gap-y-0 lg:pt-16`}
      >
        <h1 className={`${SITE_H1} sm:col-start-2 sm:row-start-2`}>{hero.title}</h1>
        <Image
          src={TIM_ENTITY.portraitPath}
          alt={metadata.portraitAlt}
          width={800}
          height={800}
          priority
          sizes="(min-width: 1280px) 35rem, (min-width: 640px) 45vw, 100vw"
          className="h-auto w-full sm:col-start-1 sm:row-span-4 sm:row-start-1 sm:self-center"
        />
        <div className="sm:col-start-2 sm:row-start-3 sm:mt-6">
          <div className={`${SITE_LEAD} max-w-[48ch] space-y-4`}>
            {hero.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <a href="#kontakt" className={`${SITE_BUTTON} mt-7`}>
            {hero.write}
          </a>
        </div>
      </header>

      <Offers locale={locale} />
      <CareerTimeline locale={locale} />
      <Credentials locale={locale} />

      <section
        id="kontakt"
        data-band="acid"
        aria-labelledby="contact-heading"
        className="mt-16 scroll-mt-16 bg-[var(--day-ground)] lg:mt-28"
      >
        <div
          className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 py-14 lg:grid-cols-2 lg:py-24`}
        >
          <div>
            <h2 id="contact-heading" className={SITE_H2}>
              {contact.title}
            </h2>
            <p className={`${SITE_LEAD} mt-5 max-w-[46ch]`}>{contact.intro}</p>
            <a href={mailto} className={`${SITE_BUTTON} mt-7`}>
              {contact.email}
            </a>
            <p className="mt-3 text-[1.0625rem] leading-relaxed">
              {contact.direct}{" "}
              <a
                href={`mailto:${TIM_ENTITY.email}`}
                className={INLINE_LINK}
              >
                {TIM_ENTITY.email}
              </a>
            </p>
          </div>

          <div className="lg:pt-3">
            <nav aria-label={contact.linksLabel}>
              <ul className="border-b border-[var(--day-line)]">
                {profiles.map(({ href, label }) => (
                  <li key={href} className="border-t border-[var(--day-line)]">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${SITE_LINK} min-h-14 text-lg`}
                    >
                      {label}
                      <span className="sr-only">{newTabNotice}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="mt-4 text-[1.0625rem] leading-relaxed">
              {contact.feedbackPrefix}{" "}
              <Link
                href={localizeHref("/feedback", locale)}
                className={INLINE_LINK}
              >
                {contact.feedbackLabel}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
