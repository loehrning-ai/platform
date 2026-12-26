"use client";

/** What the three report pages share: bold numbers in a sentence, tables, the query behind a sentence. */
import { Fragment, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { CrmData } from "../data/types";
import { rowsRead, type Query } from "../queries";
import { REPORT_COPY, type Source } from "./report-copy";
import { TABLE_ROWS, listing } from "./words";

export const TEXT_BUTTON =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 text-left font-bold text-[#2747b5] underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#2747b5]";

export const REPORT_TITLE =
  "font-headline text-[clamp(1.5rem,1.2rem+1.5cqw,2.125rem)] font-semibold leading-[1.12] tracking-[-0.01em] text-balance";
export const REPORT_PART = "font-headline text-xl font-semibold leading-snug tracking-[-0.004em]";

/** `**bold**` in a sentence. */
export function Rich({ text }: { readonly text: string }) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className={cx("font-bold", part.length < 12 && "whitespace-nowrap")}>
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function SourceLink({ source }: { readonly source: Source }) {
  return (
    <a
      href={source.href}
      target="_blank"
      rel="noreferrer"
      className="font-bold text-[#2747b5] underline decoration-1 underline-offset-[4px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#2747b5]"
    >
      {source.label}
    </a>
  );
}

/** The name of a customer. Once customers can be opened, it is a way there. */
export function CustomerName({
  id,
  name,
  open,
}: {
  readonly id: string;
  readonly name: string;
  readonly open: ((customerId: string) => void) | undefined;
}) {
  if (!open) return name;
  return (
    <button type="button" onClick={() => open(id)} className={cx(TEXT_BUTTON, "-my-2 text-left")}>
      {name}
    </button>
  );
}

export interface TableColumn<Row> {
  readonly label: string;
  readonly value: (row: Row) => ReactNode;
  /** Words stand at the left, numbers at the right. */
  readonly text?: boolean;
}

/** The first column names the row. With many columns or with words in them, it gets its own line on a phone. */
export function DataTable<Row>({
  caption,
  hideCaption = false,
  columns,
  rows,
  rowKey,
}: {
  readonly caption: string;
  readonly hideCaption?: boolean;
  readonly columns: readonly TableColumn<Row>[];
  readonly rows: readonly Row[];
  readonly rowKey: (row: Row) => string;
}) {
  const [name, ...rest] = columns;
  const stack = columns.length > 3 || rest.some((column) => column.text);
  if (!name) return null;
  return (
    // The roles come back because a table drawn as a grid loses them in some browsers.
    <table
      role="table"
      className="crep-table"
      data-stack={stack ? "" : undefined}
      style={{ "--cols": rest.length } as CSSProperties}
    >
      <caption className={hideCaption ? "sr-only" : "pb-2 text-left font-bold"}>{caption}</caption>
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((column) => (
            <th key={column.label} role="columnheader" scope="col" data-text={column.text ? "" : undefined}>
              <span className="inline-block max-w-[8.5rem]">{column.label}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => (
          <tr key={rowKey(row)} role="row">
            <th role="rowheader" scope="row">
              {name.value(row)}
            </th>
            {rest.map((column) => (
              <td key={column.label} role="cell" data-text={column.text ? "" : undefined}>
                {column.value(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ReadLine({
  query,
  data,
  locale,
}: {
  readonly query: Query<unknown>;
  readonly data: CrmData;
  readonly locale: Locale;
}) {
  const parts = Object.entries(rowsRead(query.tables, data)).map(
    ([table, count]) => `${count} ${TABLE_ROWS[locale][table as keyof (typeof TABLE_ROWS)[Locale]]}`,
  );
  return REPORT_COPY[locale].shared.read(listing(parts, locale));
}

export function Sql({ query }: { readonly query: Query<unknown> }) {
  return (
    <pre className="crep-sql" translate="no">
      <code>{query.sql}</code>
    </pre>
  );
}

/** A button that opens what stands behind a sentence. */
export function Behind({
  label,
  about,
  children,
}: {
  readonly label: string;
  readonly about?: string;
  readonly children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        className={TEXT_BUTTON}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {label}
        {about ? <span className="sr-only">{about}</span> : null}
      </button>
      <div id={id} hidden={!open} className="pb-4 pt-1">
        {open ? children : null}
      </div>
    </>
  );
}

// Reading a mark ---------------------------------------------------------------

interface Tip {
  readonly left: number;
  readonly top: number;
  readonly value: string;
  readonly label: string;
}

/** The value under the pointer. Everything it says also stands in a table. */
export function useTip() {
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const on = (value: string, label: string) => ({
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      const frame = box.current?.getBoundingClientRect();
      if (!frame) return;
      const mark = event.currentTarget.getBoundingClientRect();
      const half = Math.min(120, frame.width / 2);
      const middle = mark.left + mark.width / 2 - frame.left;
      setTip({
        left: Math.min(Math.max(middle, half), frame.width - half),
        top: mark.top - frame.top,
        value,
        label,
      });
    },
    onPointerLeave: () => setTip(null),
  });
  const bubble = tip ? (
    <div
      className="crep-tip"
      style={{
        left: tip.left,
        top: tip.top,
        transform: "translate(-50%, calc(-100% - 6px))",
      }}
      aria-hidden="true"
    >
      <strong className="block font-bold">{tip.value}</strong>
      <span className="block text-[#4f4640]">{tip.label}</span>
    </div>
  ) : null;
  return { box, on, bubble };
}
