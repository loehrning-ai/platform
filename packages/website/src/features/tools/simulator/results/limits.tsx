import Link from "next/link";
import { SITE_CONTAINER, SITE_H2, SITE_H3, SITE_LEAD, SITE_LINK } from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { SIMULATOR_COPY } from "../simulator-copy";

/** What the model does, what it leaves out and where its assumptions come from. */
export function Limits({ locale }: { readonly locale: Locale }) {
  const copy = SIMULATOR_COPY[locale].limits;
  return (
    <section aria-labelledby="limits-title" className={`${SITE_CONTAINER} py-16 lg:py-28`}>
      <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
        <h2 id="limits-title" className={SITE_H2}>
          {copy.title}
        </h2>
        <p className={`${SITE_LEAD} max-w-[50ch]`}>{copy.lead}</p>
      </div>
      <div className="mt-10 grid gap-x-16 gap-y-12 lg:mt-14 lg:grid-cols-2">
        <div>
          <h3 className={SITE_H3}>{copy.modelTitle}</h3>
          <ul className="mt-4 border-b border-hairline">
            {copy.model.map((sentence) => (
              <li key={sentence} className="border-t border-hairline py-3 leading-relaxed">
                {sentence}
              </li>
            ))}
          </ul>
          <p className="mt-4 leading-relaxed">{copy.missing}</p>
        </div>
        <div>
          <h3 className={SITE_H3}>{copy.sourcesTitle}</h3>
          <dl className="mt-4 border-b border-hairline">
            {copy.sources.map((source) => (
              <div key={source.href} className="border-t border-hairline pt-3 pb-1">
                <dt className="font-bold">{source.title}</dt>
                <dd className="mt-1 leading-relaxed">
                  {source.text}
                  <span className="block">
                    <a href={source.href} target="_blank" rel="noopener noreferrer" className={SITE_LINK}>
                      {source.link}
                    </a>
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <Link href={localizeHref("/werkzeuge/fehler-finden", locale)} prefetch={false} className={`${SITE_LINK} mt-3`}>
            {copy.testLink}
          </Link>
        </div>
      </div>
    </section>
  );
}
