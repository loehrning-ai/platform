"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cx } from "@/components/werk/cx";
import { paneShape, shape, textShape } from "./transition";

/**
 * List and sheet beside each other, each with its own scrolling. Where the
 * window is narrow, both scroll together: the sheet stands above the list, or
 * takes its place when it is about one entry.
 */
export function Split({
  list,
  pane,
  paneKey,
  paneClass,
  instead = false,
  inParts = false,
}: {
  readonly list: ReactNode;
  readonly pane: ReactNode;
  /** Changes with what the sheet is about; it then starts at its top again. */
  readonly paneKey: string;
  readonly paneClass?: string;
  readonly instead?: boolean;
  /** The sheet stays, and only parts of it change; they have shapes of their own. */
  readonly inParts?: boolean;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (outer.current) outer.current.scrollTop = 0;
    if (sheet.current) sheet.current.scrollTop = 0;
  }, [paneKey]);

  return (
    <div
      ref={outer}
      className={cx(
        "crm-scroll flex flex-1 flex-col @min-[44rem]/win:overflow-hidden",
        pane &&
          "@min-[44rem]/win:grid @min-[44rem]/win:grid-cols-[minmax(17rem,22.5rem)_minmax(0,1fr)] @min-[44rem]/win:grid-rows-[minmax(0,1fr)]",
      )}
    >
      {pane ? (
        <div
          ref={sheet}
          className={cx(
            "crm-scroll-wide flex-none @min-[44rem]/win:order-2 @min-[44rem]/win:border-l @min-[44rem]/win:border-[#121212]",
            instead ? "min-h-full" : "border-b border-[#121212] @min-[44rem]/win:border-b-0",
            paneClass,
          )}
          {...(inParts ? {} : paneShape(paneKey))}
        >
          {pane}
        </div>
      ) : null}
      <div
        className={cx(
          "@container/list min-w-0 flex-none @min-[44rem]/win:flex @min-[44rem]/win:min-h-0 @min-[44rem]/win:flex-1 @min-[44rem]/win:flex-col",
          instead && pane && "hidden",
        )}
        {...shape(textShape("list"))}
      >
        {list}
      </div>
    </div>
  );
}

/** Scrolls an entry into the middle of whatever scrolls it, without moving the page. */
export function bringIntoSight(entry: HTMLElement): void {
  let scroller = entry.parentElement;
  while (scroller && !(scroller.scrollHeight > scroller.clientHeight + 1 && getComputedStyle(scroller).overflowY === "auto")) {
    if (scroller.classList.contains("crm-window")) return;
    scroller = scroller.parentElement;
  }
  if (!scroller) return;
  const box = scroller.getBoundingClientRect();
  const { top, bottom, height } = entry.getBoundingClientRect();
  if (top < box.top || bottom > box.bottom) {
    scroller.scrollTop += top - box.top - (box.height - height) / 2;
  }
}
