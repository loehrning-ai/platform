import Link from "next/link";
import { SITE_H2, SITE_ROW, SITE_ROW_TITLE } from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { SoftwareArtifactLiveExample } from "@/features/open-source/lib/artifacts";

/**
 * Finished work made with the tool, as links to the real output on this
 * site. A static file (a deck) opens as itself in the same tab, like a
 * workshop material; a page route goes through the locale.
 */
export function LiveExample({
  example,
  locale,
  headingId = "live-example",
}: {
  readonly example: SoftwareArtifactLiveExample;
  readonly locale: Locale;
  readonly headingId?: string;
}) {
  const row = `${SITE_ROW} grid gap-x-16 gap-y-1 py-5 lg:grid-cols-2`;
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className={SITE_H2}>
        {example.title}
      </h2>
      <p className="mt-5 max-w-[56ch] text-lg leading-relaxed">
        {example.summary}
      </p>
      <ol className="mt-8 border-b border-foreground">
        {example.links.map((link) => {
          const body = (
            <>
              <span className={SITE_ROW_TITLE}>{link.label}</span>
              <span className="text-[1.0625rem] leading-relaxed text-muted-foreground">
                {link.detail}
              </span>
            </>
          );
          return (
            <li key={link.href} className="border-t border-foreground">
              {/\.html?$/.test(link.href) ? (
                <a href={link.href} className={row}>
                  {body}
                </a>
              ) : (
                <Link href={localizeHref(link.href, locale)} className={row}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
