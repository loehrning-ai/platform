import type { Locale } from "@/lib/i18n/locale";
import type { ProjectArtifact, ToolArtifact } from "@/features/open-source/lib/artifacts";
import {
  OPEN_SOURCE_PAGE_COPY,
  localizeOpenSourceArtifact,
} from "@/features/open-source/lib/display-copy";
import { SITE_ROW, SITE_ROW_TITLE } from "@/components/site/classes";

/** From three tools on: one row per tool, newest first, jumping down to it. */
export function ContentsTable({
  entries,
  locale,
}: {
  readonly entries: readonly {
    readonly artifact: ToolArtifact | ProjectArtifact;
    readonly number: string;
  }[];
  readonly locale: Locale;
}) {
  return (
    <nav aria-label={OPEN_SOURCE_PAGE_COPY[locale].contents}>
      <ol className="border-b border-border">
        {entries.map(({ artifact: registryArtifact, number }) => {
          const artifact = localizeOpenSourceArtifact(registryArtifact, locale);
          return (
            <li key={artifact.id} className="border-t border-border">
              <a
                href={`#nr-${number}`}
                className={`${SITE_ROW} grid gap-x-16 gap-y-1 py-5 lg:grid-cols-2`}
              >
                <span className={SITE_ROW_TITLE}>{artifact.title}</span>
                <span className="text-[1.0625rem] leading-relaxed text-muted-foreground">
                  {artifact.description}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
