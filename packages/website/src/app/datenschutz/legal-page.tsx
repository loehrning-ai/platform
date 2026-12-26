import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { SITE_CONTAINER, SITE_H1, SITE_H3 } from "@/components/site/classes";
import {
  ContentsNav,
  TEXT_BODY,
  TEXT_GRID,
  TEXT_WITH_LINKS,
} from "@/components/site/text-layout";

/*
 * The layout of the privacy notice in both languages. It never touches the
 * wording: the contents list is read from the section titles, and paragraph
 * and list spacing is set here, not in the text.
 */

interface LegalSectionProps {
  readonly id?: string;
  readonly title: string;
  readonly children: ReactNode;
}

/** "3. Hosting" becomes "abschnitt-3", the same anchor in both languages. */
function sectionId({ id, title }: Pick<LegalSectionProps, "id" | "title">) {
  return id ?? `abschnitt-${Number.parseInt(title, 10)}`;
}

export function LegalPage({
  title,
  date,
  contentsLabel,
  children,
}: {
  readonly title: string;
  readonly date: string;
  readonly contentsLabel: string;
  /** LegalSection elements only, so that each one is listed in the contents. */
  readonly children: ReactNode;
}) {
  const sections = Children.toArray(children).filter(
    (child): child is ReactElement<LegalSectionProps> => isValidElement(child),
  );

  return (
    <section
      className={`${SITE_CONTAINER} pb-20 pt-10 lg:pb-28 lg:pt-20`}
      aria-labelledby="privacy-title"
    >
      <h1
        id="privacy-title"
        className={`${SITE_H1} hyphens-auto [overflow-wrap:anywhere]`}
      >
        {title}
      </h1>
      <p className="mt-5 text-lg text-muted-foreground">{date}</p>

      <div className={`${TEXT_GRID} mt-10 gap-y-10 lg:mt-16`}>
        <ContentsNav
          label={contentsLabel}
          items={sections.map(({ props }) => ({
            href: `#${sectionId(props)}`,
            title: props.title,
          }))}
        />
        <div
          className={`${TEXT_BODY} ${TEXT_WITH_LINKS} min-w-0 break-words max-sm:hyphens-auto [&_li+li]:mt-3 [&_p+p]:mt-4 [&_ul]:list-outside [&_ul]:pl-5`}
        >
          {children}
        </div>
      </div>
    </section>
  );
}

export function LegalSection({ id, title, children }: LegalSectionProps) {
  return (
    <div
      id={sectionId({ id, title })}
      className="border-t border-foreground pb-12 pt-5 last:pb-0"
    >
      <h2 className={`${SITE_H3} mb-4 text-balance hyphens-auto`}>{title}</h2>
      {children}
    </div>
  );
}
