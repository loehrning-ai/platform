import { Domain, LinkRow, Rows, Section, Text } from "@/features/blog/components/article";
import {
  copyFor,
  domainOf,
  otherLanguageNote,
  type SectionProps,
} from "./shared";

/**
 * The status date stands once above the rows, not as an access date: the
 * sources were confirmed through search results on that date, not opened. A
 * row whose page exists only in the other language says so (hreflang plus a
 * word).
 */
export function Quellen({ locale, context }: SectionProps) {
  const { headings, quellen: copy } = copyFor(locale);

  return (
    <Section id="quellen" title={headings.quellen}>
      <Text>
        <p>
          {copy.statusLabel}: {context.stand}
        </p>
      </Text>
      <Rows>
        {copy.rows.map((row) => {
          const languageNote = otherLanguageNote(locale, row.language);
          return (
            <LinkRow
              key={row.href}
              href={row.href}
              hrefLang={row.language}
              title={row.title}
              text={row.covers}
              margin={
                <>
                  <b>{row.type}</b>, <Domain>{domainOf(row.href)}</Domain>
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
