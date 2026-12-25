import { SITE_BUTTON_QUIET } from "@/components/site/classes";
import { downloadPathFor } from "@/lib/vorlagen/registry";
import { Section, SubHeading, Text } from "@/features/blog/components/article";
import { PrintSheetButton } from "@/features/blog/components/print-sheet-button";
import { QuestionSheetView } from "@/features/blog/components/question-sheet-view";
import { SHEET_SLUG } from "../post-copy";
import { Rich } from "./rich";
import { copyFor, type SectionProps } from "./shared";

/**
 * The sheet must stay a direct child of #fragen: the print scope in
 * article.css hides every other child of the article and of this section.
 */
export function Fragen({ locale, sheet, context }: SectionProps) {
  const { headings, fragen: copy } = copyFor(locale);

  return (
    <Section id="fragen" title={headings.fragen}>
      <Text>
        <p>
          <Rich source={copy.intro} context={context} />
        </p>
      </Text>
      <div className="art-noprint mt-6">
        <div className="flex flex-wrap gap-3">
          <PrintSheetButton label={copy.print} />
          {/* A route handler serves the file, so this is a plain download link, never localized. */}
          <a
            className={SITE_BUTTON_QUIET}
            href={downloadPathFor(SHEET_SLUG, locale)}
            download
            type="text/markdown"
          >
            {copy.download}
          </a>
        </div>
        <p className="mt-3 text-base text-muted-foreground">{copy.printNote}</p>
      </div>
      <QuestionSheetView sheet={sheet} locale={locale} />
      <SubHeading>{copy.exerciseLabel}</SubHeading>
      <Text>
        <p data-exercise>
          <Rich source={copy.exercise} context={context} />
        </p>
      </Text>
    </Section>
  );
}
