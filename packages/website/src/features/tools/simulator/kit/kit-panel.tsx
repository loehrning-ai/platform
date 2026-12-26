"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_H2,
  SITE_LEAD,
  SITE_LINK,
  SITE_PAPER,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { zipStore } from "@/lib/zip/store";
import type { Comparison } from "../engine";
import type { Workflow } from "../model";
import { createFormat } from "./format";
import { kitFileName, kitFiles, type KitFile } from "./kit";
import { KIT_COPY, type KitFileId } from "./kit-copy";
import type { Page } from "./pages";
import { ShadowPage } from "./shadow-page";
import { clean } from "./text";
import "./kit-panel.css";

/** A4 in CSS pixels. */
const PAPER_WIDTH = 793.7;

type SheetId = Exclude<KitFileId, "skillZip">;
type SheetFile = KitFile & { readonly id: SheetId; readonly page: Page };

const isSheet = (file: KitFile): file is SheetFile => file.page !== null;

function saveZip(name: string, bytes: Uint8Array) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/zip" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function KitPanel({
  workflow,
  comparison,
  locale,
}: {
  readonly workflow: Workflow;
  readonly comparison: Comparison;
  readonly locale: Locale;
}) {
  const words = KIT_COPY[locale];
  const copy = words.panel;
  const titleId = useId();
  const files = useMemo(() => kitFiles(workflow, comparison, locale), [workflow, comparison, locale]);
  const zip = useMemo(() => zipStore(files.map(({ path, data }) => ({ path, data }))), [files]);
  const sheets = files.filter(isSheet);
  const byId = (id: SheetId | null) => sheets.find((file) => file.id === id);

  const [chosen, setChosen] = useState<{ readonly id: SheetId; readonly before: SheetId | null }>({
    id: "plan",
    before: null,
  });
  const [reading, setReading] = useState<SheetId | null>(null);
  // Without an AI step some files are gone. The plan is always there.
  const current = byId(chosen.id) ?? (byId("plan") as SheetFile);
  const before = chosen.before === current.id ? undefined : byId(chosen.before);
  const open = byId(reading);

  function choose(id: SheetId) {
    if (id !== current.id) setChosen({ id, before: current.id });
    // Beside the list the sheet changes. On a narrow screen it would be out of sight.
    if (!window.matchMedia("(min-width: 64rem)").matches) setReading(id);
  }

  function follow(path: string) {
    const target = sheets.find((file) => file.path === path);
    if (!target) return;
    setChosen({ id: target.id, before: current.id });
    setReading(target.id);
  }

  const name = clean(workflow.name) || words.unnamed.workflow;
  const kilobytes = createFormat(locale).number(zip.length / 1000, 0);
  const hasSkill = byId("skill") !== undefined;

  return (
    <section
      aria-labelledby={titleId}
      className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-rows-[auto_1fr]"
    >
      <div>
        <h2 id={titleId} className={cx(SITE_H2, "max-w-[20ch] hyphens-auto break-words")}>
          {copy.title(words.quote(name))}
        </h2>
        <p className={cx(SITE_LEAD, "mt-5 max-w-[48ch]")}>{hasSkill ? copy.lead : copy.leadNoAi}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
          <button type="button" className={SITE_BUTTON} onClick={() => saveZip(kitFileName(workflow, locale), zip)}>
            {copy.button}
          </button>
          {hasSkill ? (
            <button type="button" className={cx(SITE_LINK, "cursor-pointer")} onClick={() => setReading("skill")}>
              {copy.openSkill}
            </button>
          ) : null}
        </div>
        <p className="mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed text-[var(--day-soft,var(--color-muted-foreground))]">
          <span className="tabular-nums">{copy.size(kilobytes, files.length)}.</span> {copy.note}
          {hasSkill ? ` ${copy.noteSkill}` : null}
        </p>
      </div>

      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <PaperStack current={current} before={before} label={copy.sheetLabel(copy.files[current.id][0])} onOpen={() => setReading(current.id)} />
        <button type="button" className={cx(SITE_BUTTON_QUIET, "mt-6")} onClick={() => setReading(current.id)}>
          {copy.open}
        </button>
      </div>

      <ul aria-label={copy.listLabel} className="self-start border-b border-[var(--day-ink,#121212)]">
        {sheets.map((file) => {
          const [title, line] = copy.files[file.id];
          const selected = file.id === current.id;
          return (
            <li key={file.id} className="border-t border-[var(--day-ink,#121212)]">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => choose(file.id)}
                className={cx(
                  "group grid w-full cursor-pointer gap-x-6 gap-y-0.5 px-3 py-3.5 text-left outline-none transition-[background-color] duration-150 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)] motion-reduce:transition-none sm:grid-cols-[9rem_minmax(0,1fr)]",
                  selected && "bg-[#d9ecf6] text-[#121212]",
                )}
              >
                <span className="text-lg font-bold leading-snug group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                  {title}
                </span>
                <span className="text-[1.0625rem] leading-snug">{line}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {open ? (
        <ReadingDialog
          title={copy.files[open.id][0]}
          path={open.path}
          close={copy.close}
          page={open.page}
          onFile={follow}
          onClose={() => setReading(null)}
        />
      ) : null}
    </section>
  );
}

/** The chosen page as a sheet of A4, laid on the page chosen before it. */
function PaperStack({
  current,
  before,
  label,
  onOpen,
}: {
  readonly current: SheetFile;
  readonly before: SheetFile | undefined;
  readonly label: string;
  readonly onOpen: () => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(entry.contentRect.width / PAPER_WIDTH);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const paper = (file: SheetFile, className: string) => (
    <div key={file.id} className={cx("absolute inset-0 overflow-hidden bg-white", className)}>
      <div className="origin-top-left" style={{ width: PAPER_WIDTH, transform: `scale(${scale})`, visibility: scale ? undefined : "hidden" }}>
        <ShadowPage page={file.page} view="paper" />
      </div>
    </div>
  );

  // The picture repeats what the button below opens, so it is one image for assistive technology.
  return (
    <div role="img" aria-label={label} className={cx(SITE_PAPER, "cursor-zoom-in")} onClick={onOpen}>
      <div ref={frame} inert className="relative aspect-[210/297] w-full overflow-hidden">
        {before ? paper(before, "") : null}
        {paper(current, before ? "kit-sheet-in" : "")}
      </div>
    </div>
  );
}

function ReadingDialog({
  title,
  path,
  close,
  page,
  onFile,
  onClose,
}: {
  readonly title: string;
  readonly path: string;
  readonly close: string;
  readonly page: Page;
  readonly onFile: (path: string) => void;
  readonly onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [path]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-white p-0 text-[#121212] shadow-[0_10px_40px_-10px_rgb(18_18_18/0.45)] backdrop:bg-white/80 sm:h-[calc(100dvh-4rem)] sm:w-[min(62rem,calc(100vw-4rem))] sm:border sm:border-[#121212]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-[#121212] py-2 pl-5 pr-3">
          <h2 id={titleId} className="min-w-0 text-[1.0625rem] font-bold leading-snug">
            {title}
            <span className="ml-3 font-normal text-muted-foreground max-sm:sr-only">{path}</span>
          </h2>
          <button
            type="button"
            className="min-h-11 shrink-0 cursor-pointer rounded-md px-3 text-[1.0625rem] font-bold underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-[#121212]"
            onClick={() => dialog.current?.close()}
          >
            {close}
          </button>
        </div>
        <div ref={scroller} tabIndex={0} role="region" aria-labelledby={titleId} className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-3 focus-visible:outline-[#121212]">
          <ShadowPage page={page} view="reading" onFile={onFile} />
        </div>
      </div>
    </dialog>
  );
}
