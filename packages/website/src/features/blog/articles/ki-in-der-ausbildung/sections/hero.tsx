import { SITE_BUTTON, SITE_BUTTON_QUIET } from "@/components/site/classes";
import { downloadPathFor } from "@/lib/vorlagen/registry";
import { ArticleHead } from "@/features/blog/components/article";
import { QuestionsPaper } from "@/features/blog/components/papers";
import { postBySlug } from "@/features/blog/components/posts";
import { PrintSheetButton } from "@/features/blog/components/print-sheet-button";
import { POST_SLUG, SHEET_SLUG } from "../post-copy";
import { Rich } from "./rich";
import { copyFor, type SectionProps } from "./shared";

/** The article head with the reason to visit: jump to the list, print it, download it. */
export function Hero({ locale, sheet, context }: SectionProps) {
  const copy = copyFor(locale);

  return (
    <ArticleHead
      post={postBySlug(POST_SLUG)}
      locale={locale}
      title={copy.title}
      lead={<Rich source={copy.lede} context={context} />}
      paper={<QuestionsPaper sheet={sheet} />}
      actions={
        <>
          <a className={SITE_BUTTON} href="#fragen">
            {copy.heroActions.jump}
          </a>
          <PrintSheetButton label={copy.heroActions.print} tone="secondary" />
          {/* A route handler serves the file, so this is a plain download link, never localized. */}
          <a
            className={SITE_BUTTON_QUIET}
            href={downloadPathFor(SHEET_SLUG, locale)}
            download
            type="text/markdown"
          >
            {copy.heroActions.download}
          </a>
        </>
      }
    />
  );
}
