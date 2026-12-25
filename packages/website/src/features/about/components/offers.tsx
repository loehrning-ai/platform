import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PosterCover } from "@/components/plakat";
import {
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
  SITE_PAPER,
} from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { PROFILE_COPY, type ProfileOfferId } from "@/features/about/lib/profile-copy";

/** What each row links to, as a picture. The link beside it names it. */
const PICTURES: Readonly<Record<ProfileOfferId, ReactNode>> = {
  test: (
    <Image
      src="/lab/papers/fahrplan.webp"
      width={1960}
      height={1914}
      alt=""
      sizes="(min-width: 640px) 20rem, 60vw"
      className={`${SITE_PAPER} h-auto w-full`}
    />
  ),
  workshop: (
    <PosterCover
      plakat="bloom"
      motif="dome"
      numeral="03"
      className="max-w-56 lg:max-w-64 lg:ml-auto"
    />
  ),
  app: (
    <Image
      src="/artifacts/tools/cv-engine/demo/yaml-view.webp"
      width={1440}
      height={900}
      alt=""
      sizes="(min-width: 640px) 20rem, 100vw"
      // The text file and the finished page, without the app's side menu.
      className="aspect-[4/3] w-full border border-hairline object-cover object-right"
    />
  ),
};

/** Three reasons to write to Tim, each with something to look at first. */
export function Offers({ locale }: { readonly locale: Locale }) {
  const copy = PROFILE_COPY[locale].offers;

  return (
    <section
      aria-labelledby="offers-heading"
      className={`${SITE_CONTAINER} py-14 lg:py-24`}
    >
      <div className="grid items-end gap-x-16 gap-y-4 lg:grid-cols-2">
        <h2 id="offers-heading" className={SITE_H2}>
          {copy.title}
        </h2>
        <p className="max-w-[48ch] text-lg leading-relaxed text-pretty">
          {copy.intro}
        </p>
      </div>
      <ul className="mt-8 border-b border-foreground lg:mt-12">
        {copy.items.map((offer) => (
          <li
            key={offer.id}
            className="grid gap-x-16 gap-y-6 border-t border-foreground py-8 sm:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(0,1fr)_20rem] lg:py-10 xl:grid-cols-[minmax(0,10fr)_minmax(0,13fr)_minmax(0,10fr)]"
          >
            <h3 className={`${SITE_H3} text-balance sm:col-span-2 lg:text-3xl xl:col-span-1`}>
              {offer.title}
            </h3>
            <div>
              <div className="max-w-[56ch] space-y-3 text-lg leading-relaxed">
                {offer.text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-3 flex flex-wrap gap-x-8">
                {offer.links.map((link) => (
                  <Link
                    key={link.href}
                    href={localizeHref(link.href, locale)}
                    prefetch={false}
                    className={SITE_LINK}
                  >
                    {link.label}
                  </Link>
                ))}
              </p>
            </div>
            <div>{PICTURES[offer.id]}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
