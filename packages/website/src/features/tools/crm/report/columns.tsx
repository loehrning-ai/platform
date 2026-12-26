"use client";

import type { CSSProperties } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { shape } from "../app/transition";
import { useTip } from "./parts";
import { plain } from "./words";

export interface ColumnItem {
  readonly key: string;
  readonly label: string;
  /** Shown on a phone too. */
  readonly major?: boolean;
  readonly value: number;
  /** The value in words, for the pointer and for screen readers. */
  readonly amount: string;
  readonly about: string;
  readonly main?: boolean;
  /** Written above the column. */
  readonly top?: string;
  /** Too many amounts for a phone: this one is left out there. */
  readonly topMinor?: boolean;
  readonly shape?: string;
}

export interface Mean {
  readonly value: number;
  /** First and last column it stands over. */
  readonly from: number;
  readonly to: number;
}

/** A round step that gives three or four lines. */
export function axisStep(max: number): number {
  const size = 10 ** Math.floor(Math.log10(max));
  return [0.2, 0.25, 0.5, 1, 2].map((part) => part * size).find((step) => max / step <= 4) ?? size;
}

export function Columns({
  items,
  mean,
  label,
  locale,
}: {
  readonly items: readonly ColumnItem[];
  readonly mean?: Mean;
  readonly label: string;
  readonly locale: Locale;
}) {
  const { box, on, bubble } = useTip();
  const largest = Math.max(1, ...items.map((item) => item.value));
  const step = axisStep(largest);
  const top = Math.max(largest * 1.02, step);
  const lines = Array.from({ length: Math.floor(top / step) }, (_, i) => (i + 1) * step);
  const share = (value: number) => value / top;
  return (
    <div className="crep-columns pb-8">
      <div ref={box} className="crep-columns-plot">
        {lines.map((line) => (
          <div key={line} aria-hidden="true" className="crep-columns-line" style={{ bottom: `${share(line) * 100}%` }}>
            <span>{plain(line, locale)}</span>
          </div>
        ))}
        <ol className="crep-columns-list" aria-label={label}>
          {items.map((item) => (
            <li
              key={item.key}
              data-main={item.main ? "" : undefined}
              style={{ "--part": share(item.value) } as CSSProperties}
              {...on(item.amount, item.about)}
            >
              <span className="sr-only">{`${item.about}: ${item.amount}`}</span>
              <span
                aria-hidden="true"
                className="crep-mark crep-column"
                data-main={item.main ? "" : undefined}
                {...(item.shape ? shape(item.shape) : {})}
              />
              {item.top ? (
                <span aria-hidden="true" className="crep-columns-value" data-minor={item.topMinor ? "" : undefined}>
                  {item.top}
                </span>
              ) : null}
              <span aria-hidden="true" className="crep-columns-label" data-minor={item.major ? undefined : ""}>
                {item.label}
              </span>
            </li>
          ))}
        </ol>
        {mean ? (
          <div
            aria-hidden="true"
            className="crep-columns-mean"
            style={{
              left: `${(mean.from / items.length) * 100}%`,
              width: `${((mean.to - mean.from + 1) / items.length) * 100}%`,
              bottom: `${share(mean.value) * 100}%`,
            }}
          />
        ) : null}
        {bubble}
      </div>
    </div>
  );
}
