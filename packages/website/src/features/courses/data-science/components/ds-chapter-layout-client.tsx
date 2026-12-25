"use client";

import type { ReactNode } from "react";
import { useParams } from "next/navigation";
import { DsReaderShell } from "@/features/courses/data-science/components/reader-shell";
import type { ChapterMeta } from "@/features/courses/data-science/lib/types";
import { isDsNumberedChapterId } from "@/features/courses/data-science/lib/types";
import type { Locale } from "@/lib/i18n/locale";

export function DsChapterLayoutClient({
  children,
  locale,
  chapters,
}: {
  readonly children: ReactNode;
  readonly locale: Locale;
  readonly chapters: readonly ChapterMeta[];
}) {
  const params = useParams<{ chapterSlug: string }>();
  const activeId = isDsNumberedChapterId(params.chapterSlug)
    ? params.chapterSlug
    : "home";

  return (
    <DsReaderShell activeId={activeId} locale={locale} chapters={chapters}>
      {children}
    </DsReaderShell>
  );
}

export default DsChapterLayoutClient;
