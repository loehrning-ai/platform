"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SITE_PAPER } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { DocView, MailView, NoteView, PaperView, PriceView, Rich, Span } from "./documents";
import { REVIEW_COPY } from "./review-copy";
import "./review.css";

/** Which places of a sheet the pen marks: the error itself or the proof of it. */
export type Marks = Readonly<Record<string, "error" | "proof">>;

const PEN = { error: "#b73a15", proof: "#2747b5" } as const;

interface Stroke {
  readonly path: string;
  readonly tone: "error" | "proof";
}

/** A loop as somebody would draw it around a number with a pen. */
function loop(x: number, y: number, w: number, h: number): string {
  const p = (px: number, py: number) => `${(x + px * w).toFixed(1)} ${(y + py * h).toFixed(1)}`;
  return `M${p(0.28, 0.08)}C${p(0.74, -0.04)} ${p(1.02, 0.08)} ${p(1, 0.5)}C${p(0.98, 0.98)} ${p(0.7, 1.04)} ${p(0.42, 0.98)}C${p(0.06, 0.94)} ${p(-0.02, 0.78)} ${p(0.01, 0.44)}C${p(0.05, 0.06)} ${p(0.34, -0.06)} ${p(0.66, 0.05)}`;
}

function underline(x: number, y: number, w: number): string {
  return `M${x} ${(y + 1).toFixed(1)}q${(w * 0.3).toFixed(1)} -3 ${(w * 0.55).toFixed(1)} -1t${(w * 0.45).toFixed(1)} 0`;
}

/**
 * Draws the marks over a finished sheet. A short piece of text gets a loop, a
 * sentence gets a line below each of its rows.
 */
function PenMarks() {
  const layer = useRef<SVGSVGElement>(null);
  const [strokes, setStrokes] = useState<readonly Stroke[]>([]);
  useLayoutEffect(() => {
    const root = layer.current?.parentElement;
    if (!root) return undefined;
    const draw = () => {
      const base = root.getBoundingClientRect();
      setStrokes(
        [...root.querySelectorAll<HTMLElement>("mark[data-pen]")].flatMap((mark) => {
          const tone = mark.dataset.pen === "error" ? "error" : "proof";
          const rows = [...mark.getClientRects()].filter((row) => row.width > 1);
          if (rows.length === 1 && rows[0].width < 230) {
            const [row] = rows;
            const pad = row.width < 60 ? 6 : 5;
            return [{ tone, path: loop(row.left - base.left - pad, row.top - base.top - 3, row.width + 2 * pad, row.height + 6) }];
          }
          return rows.map((row): Stroke => ({ tone, path: underline(row.left - base.left, row.bottom - base.top, row.width) }));
        }),
      );
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={layer} aria-hidden className="review-pen pointer-events-none absolute inset-0 size-full overflow-visible">
      {strokes.map((stroke, i) => (
        <path
          key={i}
          d={stroke.path}
          pathLength={1}
          fill="none"
          stroke={PEN[stroke.tone]}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

interface Pen {
  readonly locale: Locale;
  readonly marks: Marks | null;
}

/** One piece of text, marked if the result asks for it. */
function Piece({ span, pen, children }: { readonly span: Span; readonly pen: Pen; readonly children?: ReactNode }) {
  const copy = REVIEW_COPY[pen.locale].paper;
  const tone = span.id ? pen.marks?.[span.id] : undefined;
  const text = children ?? (span.gap && pen.marks ? copy.missingText : span.text);
  if (!tone) return text;
  return (
    <mark
      data-pen={tone}
      className={cx("bg-transparent text-inherit", (span.gap || children) && "ml-2 mr-1 font-bold text-[#b73a15]")}
    >
      <span className="sr-only">{tone === "error" ? copy.markedError : copy.markedProof} </span>
      {text}
    </mark>
  );
}

function Line({ rich, pen }: { readonly rich: Rich; readonly pen: Pen }) {
  return rich.map((span, i) => <Piece key={i} span={span} pen={pen} />);
}

function Letterhead({ view, pen }: { readonly view: PaperView; readonly pen: Pen }) {
  const copy = REVIEW_COPY[pen.locale].paper;
  if (view.issuer) {
    return (
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-foreground pb-2">
        <p className="font-headline text-xl font-semibold leading-tight">{view.issuer.name}</p>
        <p>{view.issuer.place}</p>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 border-b border-[#2747b5] pb-3 text-[#2747b5]">
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" fill="none" stroke="currentColor" aria-hidden>
        <circle cx="20" cy="20" r="17.5" strokeWidth="3" />
        <circle cx="20" cy="20" r="3" fill="currentColor" />
        <path strokeWidth="1.5" d="M20 3v34M3 20h34M8 8l24 24M32 8 8 32" />
      </svg>
      <p className="leading-tight">
        <span className="block font-headline text-xl font-semibold leading-tight">Speichenhof GmbH</span>
        {copy.firm}
        <span className="hidden @md:inline">, {copy.place}</span>
      </p>
    </div>
  );
}

const CELL = "py-1.5 align-top";
const NUMBER_CELL = `${CELL} pl-2.5 @sm:pl-4 text-right tabular-nums whitespace-nowrap`;
const HEAD = "border-b border-foreground pb-1 align-bottom font-normal whitespace-nowrap";

function PaperSheet({ view, pen }: { readonly view: PaperView; readonly pen: Pen }) {
  const copy = REVIEW_COPY[pen.locale].paper;
  const delivery = view.type === "delivery";
  const columns = delivery
    ? [copy.ordered, copy.delivered, copy.price]
    : view.sums
      ? [copy.quantity, copy.price, copy.amount]
      : [copy.quantity, copy.price];
  return (
    <>
      <Letterhead view={view} pen={pen} />
      <div className="mt-4 grid gap-x-4 gap-y-3 @sm:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
        <div className="whitespace-pre-line">
          {delivery ? <p>{copy.deliverTo}</p> : null}
          <p>
            <Line rich={view.to} pen={pen} />
          </p>
        </div>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-3">
          {view.facts.map((fact) => (
            <div key={fact.label} className="contents">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd>
                <Line rich={fact.value} pen={pen} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-4 font-headline text-xl font-semibold leading-tight">
        {copy.types[view.type]} {view.number}
      </p>
      {view.lead.map((rich, i) => (
        <p key={i} className="mt-1">
          <Line rich={rich} pen={pen} />
        </p>
      ))}
      <table className="mt-3 w-full border-collapse">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} text-left`}>
              {copy.item}
            </th>
            {columns.map((column) => (
              <th key={column} scope="col" className={`${HEAD} pl-2.5 text-right @sm:pl-4`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.lines.map((line) =>
            line.gap ? (
              pen.marks ? (
                <tr key={line.no.text} className="border-b border-hairline">
                  <td colSpan={columns.length + 1} className={`${CELL} py-3 pl-2`}>
                    <Piece span={line.name} pen={pen}>
                      {copy.missingLine}
                    </Piece>
                  </td>
                </tr>
              ) : null
            ) : (
              <tr key={line.name.text} className="border-b border-hairline">
                <th scope="row" className={`${CELL} text-left font-normal`}>
                  <span className="block font-bold">
                    <Piece span={line.name} pen={pen} />
                  </span>
                  <Piece span={line.no} pen={pen} />
                </th>
                {[line.ordered, line.qty, line.price, line.amount].map((span) =>
                  span ? (
                    <td key={span.id} className={NUMBER_CELL}>
                      <Piece span={span} pen={pen} />
                    </td>
                  ) : null,
                )}
              </tr>
            ),
          )}
        </tbody>
      </table>
      {view.sums ? (
        <dl className="ml-auto mt-2 grid w-fit grid-cols-[auto_auto] gap-x-6 text-right tabular-nums">
          <dt>{copy.net}</dt>
          <dd>
            <Piece span={view.sums.net} pen={pen} />
          </dd>
          <dt>{copy.vat}</dt>
          <dd>
            <Piece span={view.sums.vat} pen={pen} />
          </dd>
          <dt className="mt-1 border-t border-foreground pt-1 font-bold">{copy.gross}</dt>
          <dd className="-ml-6 mt-1 border-t border-foreground pl-6 pt-1 font-bold">
            <Piece span={view.sums.gross} pen={pen} />
          </dd>
        </dl>
      ) : null}
      {view.closing.map((rich, i) => (
        <p key={i} className="mt-3">
          <Line rich={rich} pen={pen} />
        </p>
      ))}
      {view.issuer ? null : <p className="mt-4 border-t border-hairline pt-2 text-muted-foreground">{copy.footer}</p>}
    </>
  );
}

function MailSheet({ view, pen }: { readonly view: MailView; readonly pen: Pen }) {
  const copy = REVIEW_COPY[pen.locale].paper;
  return (
    <>
      <p className="text-lg font-bold leading-snug">
        <span className="sr-only">{copy.subject}: </span>
        <Line rich={view.subject} pen={pen} />
      </p>
      <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 border-b border-hairline pb-3">
        <dt className="text-muted-foreground">{copy.from}</dt>
        <dd>
          <Line rich={view.from} pen={pen} />
          <span className="block text-muted-foreground wrap-anywhere">{view.address}</span>
        </dd>
        <dt className="text-muted-foreground">{copy.to}</dt>
        <dd>{view.to}</dd>
        <dt className="text-muted-foreground">{copy.date}</dt>
        <dd>{view.date}</dd>
      </dl>
      <div className="mt-3 space-y-2.5 text-base leading-normal">
        {view.body.map((block, i) =>
          "list" in block ? (
            <ul key={i} className="list-disc pl-5">
              {block.list.map((item, j) => (
                <li key={j}>
                  <Line rich={item} pen={pen} />
                </li>
              ))}
            </ul>
          ) : (
            <p key={i}>
              <Line rich={block} pen={pen} />
            </p>
          ),
        )}
        <p>
          {view.signature.map((rich, i) => (
            <span key={i} className="block">
              <Line rich={rich} pen={pen} />
            </span>
          ))}
        </p>
      </div>
    </>
  );
}

function NoteSheet({ view, pen }: { readonly view: NoteView; readonly pen: Pen }) {
  return (
    <>
      <p className="font-bold">
        <Line rich={view.title} pen={pen} />
      </p>
      {view.text.map((rich, i) => (
        <p key={i} className="mt-1 text-base leading-normal">
          <Line rich={rich} pen={pen} />
        </p>
      ))}
    </>
  );
}

function PriceSheet({ view, pen }: { readonly view: PriceView; readonly pen: Pen }) {
  const copy = REVIEW_COPY[pen.locale].paper;
  const prices = view.bulk ? [copy.from1, copy.from50] : [copy.price];
  return (
    <>
      <p className="font-headline text-lg font-semibold leading-tight">{copy.priceList}</p>
      <table className="mt-2 w-full border-collapse">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} text-left`}>
              {copy.number}
            </th>
            <th scope="col" className={`${HEAD} pl-3 text-left`}>
              {copy.item}
            </th>
            {prices.map((price) => (
              <th key={price} scope="col" className={`${HEAD} pl-2.5 text-right @sm:pl-4`}>
                {price}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.rows.map((row) => (
            <tr key={row.no.text} className="border-b border-hairline last:border-b-0">
              <th scope="row" className={`${CELL} whitespace-nowrap text-left font-normal`}>
                <Piece span={row.no} pen={pen} />
              </th>
              <td className={`${CELL} pl-3`}>{row.name.text}</td>
              <td className={NUMBER_CELL}>
                <Piece span={row.price} pen={pen} />
              </td>
              {view.bulk ? (
                <td className={NUMBER_CELL}>{row.bulk ? <Piece span={row.bulk} pen={pen} /> : null}</td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** One sheet of paper with a document on it, drawn from real text and tables. */
export function Sheet({
  view,
  locale,
  marks = null,
  className,
  style,
}: {
  readonly view: DocView;
  readonly locale: Locale;
  readonly marks?: Marks | null;
  readonly className?: string;
  readonly style?: CSSProperties;
}) {
  const pen: Pen = { locale, marks };
  return (
    <div
      style={style}
      className={cx(
        SITE_PAPER,
        "@container relative p-4 text-[0.9375rem] leading-[1.45] text-foreground sm:p-6",
        view.kind === "note" && "bg-brand-acid sm:py-4",
        view.kind === "prices" && "sm:py-5",
        className,
      )}
    >
      {view.kind === "mail" ? (
        <MailSheet view={view} pen={pen} />
      ) : view.kind === "note" ? (
        <NoteSheet view={view} pen={pen} />
      ) : view.kind === "prices" ? (
        <PriceSheet view={view} pen={pen} />
      ) : (
        <PaperSheet view={view} pen={pen} />
      )}
      {marks ? <PenMarks /> : null}
    </div>
  );
}
