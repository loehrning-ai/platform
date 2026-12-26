/**
 * The kit the simulator hands out: pages to read, a skill for the AI steps and
 * two tables, all made from the visitor's plan. Pure and without DOM, so the
 * page can show the same files it puts into the zip.
 */
import type { Locale } from "@/lib/i18n/locale";
import { zipStore, type ZipStoreEntry } from "@/lib/zip/store";
import type { Comparison } from "../engine";
import type { Workflow } from "../model";
import { createContext, type KitContext } from "./context";
import { KIT_COPY, type KitFileId } from "./kit-copy";
import {
  lawPage,
  pageFile,
  planPage,
  readmePage,
  rulesPage,
  samplingPage,
  tableSheet,
  type Page,
} from "./pages";
import { skillText } from "./skill";
import { checkLogRows, testCaseRows } from "./tables";
import { csvFile, html, skillName } from "./text";

export interface KitFile {
  readonly id: KitFileId;
  readonly path: string;
  readonly data: Uint8Array | string;
  /** The file as a sheet for the preview, or null when there is nothing to look at. */
  readonly page: Page | null;
}

type PageId = "readme" | "plan" | "rules" | "law" | "sampling";

export function kitFiles(workflow: Workflow, comparison: Comparison, locale: Locale): readonly KitFile[] {
  const context = createContext(workflow, comparison, locale);
  const { paths, panel } = context.words;
  const page = (id: PageId, make: (context: KitContext) => Page): KitFile => {
    const made = make(context);
    return { id, path: paths[id], data: pageFile(made, context), page: made };
  };
  const start = [page("readme", readmePage), page("plan", planPage), page("rules", rulesPage)];
  if (!context.hasAi) return start;

  const csv = (id: "tests" | "log", rows: readonly (readonly string[])[]): KitFile => ({
    id,
    path: paths[id],
    data: csvFile(rows),
    page: { title: panel.files[id][0], ground: "apricot", body: tableSheet(rows) },
  });
  const skill = skillText(context);
  return [
    ...start,
    page("law", lawPage),
    {
      id: "skill",
      path: paths.skill,
      data: skill,
      page: { title: panel.files.skill[0], ground: "apricot", body: `<pre>${html(skill)}</pre>` },
    },
    {
      id: "skillZip",
      path: `${paths.skillFolder}/${context.skill}.zip`,
      data: zipStore([{ path: `${context.skill}/SKILL.md`, data: skill }]),
      page: null,
    },
    csv("tests", testCaseRows(context)),
    csv("log", checkLogRows(context)),
    page("sampling", samplingPage),
  ];
}

export function buildKit(workflow: Workflow, comparison: Comparison, locale: Locale): readonly ZipStoreEntry[] {
  return kitFiles(workflow, comparison, locale).map(({ path, data }) => ({ path, data }));
}

export function kitFileName(workflow: Workflow, locale: Locale): string {
  return KIT_COPY[locale].fileName(skillName(workflow.name, locale));
}
