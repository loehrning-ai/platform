"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { SHEET_MARKS, SHEET_ROWS } from "../data/sheet";
import type { SheetRow } from "../data/types";
import { APP_COPY } from "./app-copy";
import { entryOfRow } from "./state";
import { customerShape, shape } from "./transition";

const FIELDS: readonly (keyof SheetRow)[] = ["name", "city", "contact", "email", "note"];
const LETTERS = ["A", "B", "C", "D", "E", "F", "G"];
const WIDTHS = [204, 122, 140, 222, 200, 90, 90];
const EMPTY_ROWS = 6;

/** The list Speichenhof has kept so far: a spreadsheet, drawn. */
export function SheetView({ locale }: { readonly locale: Locale }) {
  const copy = APP_COPY[locale].sheet;
  const [cell, setCell] = useState<readonly [row: number, column: number]>([1, 0]);
  const region = useRef<HTMLDivElement>(null);
  const rows: readonly (readonly string[])[] = [
    copy.columns,
    ...SHEET_ROWS[locale].map((row) => FIELDS.map((field) => row[field])),
    ...Array.from({ length: EMPTY_ROWS }, () => []),
  ];
  const [row, column] = cell;

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = [
      Math.min(rows.length - 1, Math.max(0, row + (step[0] ?? 0))),
      Math.min(LETTERS.length - 1, Math.max(0, column + (step[1] ?? 0))),
    ] as const;
    setCell(next);
    region.current
      ?.querySelector(`[data-cell="${next[0]}-${next[1]}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <div className="crm-sheet flex min-h-0 flex-1 flex-col">
      <div className="flex items-stretch border-b border-[#d4d4d4]">
        <span className="flex h-9 w-16 flex-none items-center justify-center border-r border-[#d4d4d4]">
          {LETTERS[column]}
          {row + 1}
        </span>
        <span className="flex min-w-0 flex-1 items-center truncate px-3">{rows[row]?.[column] ?? ""}</span>
      </div>
      <div
        ref={region}
        className="crm-scroll relative flex-1 overflow-x-auto bg-white [scroll-padding:1.75rem_0_0_2.75rem]"
        role="group"
        aria-label={copy.region}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <table style={{ width: 44 + WIDTHS.reduce((sum, width) => sum + width, 0) }}>
          <colgroup>
            <col style={{ width: 44 }} />
            {WIDTHS.map((width, i) => (
              <col key={LETTERS[i]} style={{ width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <td className="crm-letter crm-number crm-corner" />
              {LETTERS.map((letter, i) => (
                <th key={letter} scope="col" className="crm-letter" data-on={i === column ? "" : undefined}>
                  {letter}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((values, r) => {
              const index = r - 1;
              const isCustomer = index >= 0 && index < SHEET_ROWS[locale].length;
              return (
                <tr
                  key={r}
                  data-mark={isCustomer ? SHEET_MARKS[index] : undefined}
                  {...(isCustomer ? shape(customerShape(entryOfRow(index))) : {})}
                >
                  <th scope="row" className="crm-number" data-on={r === row ? "" : undefined}>
                    {r + 1}
                  </th>
                  {LETTERS.map((letter, c) => (
                    <td
                      key={letter}
                      data-cell={`${r}-${c}`}
                      data-chosen={r === row && c === column ? "" : undefined}
                      className={r === 0 ? "font-bold" : undefined}
                      onPointerDown={() => setCell([r, c])}
                    >
                      {values[c] ?? ""}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex h-9 flex-none items-stretch gap-px overflow-hidden border-t border-[#d4d4d4] bg-[#f1f1ef] pl-11">
        {copy.tabs.map((tab, i) => (
          <span
            key={tab}
            className={
              i === 0
                ? "flex items-center whitespace-nowrap bg-white px-4 font-bold shadow-[inset_0_-3px_0_#2747b5]"
                : "flex items-center whitespace-nowrap px-4 text-[#55514c]"
            }
          >
            {tab}
          </span>
        ))}
      </div>
    </div>
  );
}
