import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { localizeCatalog } from "@/features/courses/catalog/catalog-copy";
import { localizeHref } from "@/lib/i18n/locale";
import {
  Domain,
  LinkRow,
  Rows,
  Section,
  SubHeading,
  Text,
} from "@/features/blog/components/article";
import { Rich } from "./rich";
import {
  copyFor,
  domainOf,
  otherLanguageNote,
  type SectionProps,
} from "./shared";

/** Course titles, durations and links come from the catalog; only the descriptions are post copy. */
export function Weiterlernen({ locale, context }: SectionProps) {
  const { headings, weiterlernen: copy } = copyFor(locale);
  const catalog = localizeCatalog(COURSE_CATALOG, locale);
  const courses = copy.courses.map((entry) => {
    const course = catalog.find((item) => item.slug === entry.slug);
    if (!course) throw new Error(`course ${entry.slug} is not in the catalog`);
    return { course, description: entry.description };
  });

  return (
    <Section id="weiterlernen" title={headings.weiterlernen}>
      <Text>
        <p>{copy.intro}</p>
      </Text>
      <Rows>
        {courses.map(({ course, description }) => (
          <LinkRow
            key={course.slug}
            href={localizeHref(course.href, locale)}
            title={course.title}
            text={<Rich source={description} context={context} />}
            margin={course.duration}
          />
        ))}
      </Rows>
      <SubHeading>{copy.externalHeading}</SubHeading>
      <Rows>
        {copy.external.map((row) => {
          const languageNote = otherLanguageNote(locale, row.language);
          return (
            <LinkRow
              key={row.href}
              href={row.href}
              hrefLang={row.language}
              title={row.title}
              text={<Rich source={row.description} context={context} />}
              margin={
                <>
                  <Domain>{domainOf(row.href)}</Domain>
                  {languageNote ? `, ${languageNote}` : null}
                </>
              }
            />
          );
        })}
      </Rows>
    </Section>
  );
}
