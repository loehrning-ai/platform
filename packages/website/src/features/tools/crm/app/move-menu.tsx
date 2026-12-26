"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/lib/i18n/locale";
import type { OfferStage } from "../data/types";
import { APP_COPY } from "./app-copy";
import { STAGES } from "./state";

/** The way without dragging: a button on each card with the other four columns. */
export function MoveMenu({
  offerId,
  label,
  stage,
  onMove,
  locale,
}: {
  readonly offerId: string;
  readonly label: string;
  readonly stage: OfferStage;
  readonly onMove: (stage: OfferStage) => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale];
  const id = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const place = () => {
    const from = button.current?.getBoundingClientRect();
    const box = menu.current;
    if (!from || !box) return;
    const { offsetWidth: width, offsetHeight: height } = box;
    const below = from.bottom + 4;
    box.style.left = `${Math.min(window.innerWidth - width - 8, Math.max(8, from.right - width))}px`;
    box.style.top = `${below + height > window.innerHeight - 8 ? Math.max(8, from.top - height - 4) : below}px`;
  };
  const items = () => [...(menu.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? [])];
  const onKeyDown = (event: KeyboardEvent) => {
    const all = items();
    const now = all.indexOf(document.activeElement as HTMLButtonElement);
    const next = { ArrowDown: now + 1, ArrowUp: now - 1 + all.length, Home: 0, End: all.length - 1 }[event.key];
    if (event.key === "Tab") menu.current?.hidePopover();
    if (next === undefined) return;
    event.preventDefault();
    all[next % all.length]?.focus();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        data-move={offerId}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        popoverTarget={id}
        className="-mr-3 flex h-11 w-11 flex-none cursor-pointer items-center justify-center text-[#2747b5] hover:bg-[#d9ecf6]"
      >
        <svg viewBox="0 0 20 20" className="h-5 w-5 @max-[44rem]/win:rotate-90" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="M2 10h16M6 6l-4 4 4 4M14 6l4 4-4 4" />
        </svg>
      </button>
      <div
        ref={menu}
        id={id}
        role="menu"
        aria-label={copy.offers.moveTo}
        popover="auto"
        onKeyDown={onKeyDown}
        onToggle={(event) => {
          const shown = event.newState === "open";
          setOpen(shown);
          if (shown) items()[0]?.focus();
        }}
        onBeforeToggle={(event) => {
          if (event.newState === "open") requestAnimationFrame(place);
        }}
        className="crm-menu fixed inset-auto m-0 w-56 border border-[#121212] bg-white p-0 text-[1.0625rem] text-[#121212]"
      >
        <p className="border-b border-[#121212] px-4 py-2 text-[0.9375rem] text-[#4f4640]">{copy.offers.moveTo}</p>
        {STAGES.filter((other) => other !== stage).map((other) => (
          <button
            key={other}
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              menu.current?.hidePopover();
              onMove(other);
            }}
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 text-left font-bold outline-offset-[-3px]! hover:bg-[#f3f2ee]"
          >
            <span aria-hidden="true" className="crm-stage-mark" data-stage={other} />
            {copy.stages[other]}
          </button>
        ))}
      </div>
    </>
  );
}
