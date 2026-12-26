"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import type { OfferStage } from "../data/types";
import type { Move } from "./state";

/** A finger has to rest this long on a card before it lifts, so that scrolling stays possible. */
const HOLD_MS = 220;
const MOUSE_SLACK = 4;
const FINGER_SLACK = 9;
/** Close to the upper or lower edge of the scroll area the board scrolls along. */
const EDGE = 56;
const SETTLE_MS = 190;
const MAKE_ROOM_MS = 170;
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
/** Over the bands the card is smaller, so that the finger sees where it is. */
const BAND_SCALE = 0.62;

/** A column and the number of cards above the place. */
interface Spot {
  readonly stage: OfferStage;
  readonly index: number;
}

export interface Drag {
  readonly id: string;
  readonly from: Spot;
  /** Where the card would fall now. */
  readonly over: Spot;
  readonly width: number;
  readonly height: number;
  /**
   * On a narrow board the cards fold away while one is held, so that all five
   * columns are large bands within reach of the thumb.
   */
  readonly bands: boolean;
}

interface Hand {
  readonly id: string;
  readonly from: Spot;
  readonly pointerId: number;
  readonly touch: boolean;
  readonly startX: number;
  readonly startY: number;
  /** Where on the card it was taken. */
  readonly holdX: number;
  readonly holdY: number;
  readonly rect: DOMRect;
  x: number;
  y: number;
  over: Spot;
  lifted: boolean;
  bands: boolean;
  /** Scroll position to return to when the cards unfold again. */
  scrolled: number;
}

const isSame = (a: Spot, b: Spot) => a.stage === b.stage && a.index === b.index;

/**
 * How many cards of the column lie above the lifted one. The free place moves
 * the cards below it, so its height is taken out again; otherwise the place
 * would jump to and fro.
 */
function indexIn(column: HTMLElement, middle: number, heldId: string): number {
  const list = column.querySelector("ul");
  if (!list) return 0;
  const top = list.getBoundingClientRect().top;
  const slot = list.querySelector<HTMLElement>("[data-slot]");
  const gap = Number.parseFloat(getComputedStyle(list).rowGap) || 0;
  let index = 0;
  for (const card of list.querySelectorAll<HTMLElement>("[data-card]")) {
    if (card.dataset.card === heldId) continue;
    const shift = slot && slot.offsetTop < card.offsetTop ? slot.offsetHeight + gap : 0;
    if (top + card.offsetTop - list.offsetTop - shift + card.offsetHeight / 2 < middle) index += 1;
  }
  return index;
}

/**
 * Taking a card and laying it into another column, with mouse, pen or finger.
 * The board marks its columns with `data-drop`, its cards with `data-card` and
 * the free place with `data-slot`; the picture of the lifted card is `flying`.
 */
export function useCardDrag(
  board: RefObject<HTMLElement | null>,
  onDrop: (move: Move) => void,
): {
  readonly drag: Drag | null;
  readonly flying: RefObject<HTMLDivElement | null>;
  readonly take: (event: ReactPointerEvent<HTMLElement>, id: string, from: Spot) => void;
} {
  const [drag, setDrag] = useState<Drag | null>(null);
  const flying = useRef<HTMLDivElement>(null);
  const hand = useRef<Hand | null>(null);
  const hold = useRef(0);
  const frame = useRef(0);
  const settling = useRef<Animation | null>(null);
  const restore = useRef<number | null>(null);
  const drop = useRef(onDrop);
  useLayoutEffect(() => {
    drop.current = onDrop;
  });

  const place = useCallback(() => {
    const now = hand.current;
    if (now?.lifted && flying.current) {
      flying.current.style.transformOrigin = `${now.holdX}px ${now.holdY}px`;
      flying.current.style.transform = `translate3d(${now.x - now.holdX}px, ${now.y - now.holdY}px, 0) scale(${now.bands ? BAND_SCALE : 1})`;
    }
  }, []);
  // The lifted card appears exactly where the card lay.
  useLayoutEffect(place, [drag, place]);
  useLayoutEffect(() => {
    const scroller = board.current?.closest<HTMLElement>(".crm-scroll");
    if (drag || restore.current === null || !scroller) return;
    scroller.scrollTop = restore.current;
    restore.current = null;
  }, [board, drag]);

  const look = useCallback(() => {
    const now = hand.current;
    if (!now?.lifted || !board.current) return;
    let column: HTMLElement | null = null;
    for (const candidate of board.current.querySelectorAll<HTMLElement>("[data-drop]")) {
      const box = candidate.getBoundingClientRect();
      if (now.x < box.left || now.x >= box.right || now.y < box.top || now.y >= box.bottom) continue;
      column = candidate;
      break;
    }
    // Outside the board the card keeps the last place it was over.
    if (!column) return;
    const middle = now.y - now.holdY + now.rect.height / 2;
    const stage = column.dataset.drop as OfferStage;
    const over = !now.bands
      ? { stage, index: indexIn(column, middle, now.id) }
      : stage === now.from.stage
        ? now.from
        : { stage, index: 0 };
    if (!isSame(over, now.over)) {
      now.over = over;
      setDrag((old) => (old ? { ...old, over } : old));
    }
  }, [board]);

  const end = useCallback((fall: boolean) => {
    window.clearTimeout(hold.current);
    cancelAnimationFrame(frame.current);
    const now = hand.current;
    hand.current = null;
    if (!now?.lifted) return;
    const spot = fall ? now.over : now.from;
    if (!isSame(spot, now.over)) setDrag((old) => (old ? { ...old, over: spot } : old));
    const finish = () => {
      settling.current = null;
      if (now.bands) restore.current = now.scrolled;
      setDrag(null);
      if (!isSame(spot, now.from)) drop.current({ id: now.id, ...spot });
    };
    requestAnimationFrame(() => {
      const card = flying.current;
      const place = now.bands ? `[data-drop="${spot.stage}"]` : "[data-slot]";
      const slot = board.current?.querySelector<HTMLElement>(place);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!card || !slot || still) {
        finish();
        return;
      }
      const to = slot.getBoundingClientRect();
      const target = now.bands
        ? {
            transform: `translate3d(${now.x - now.holdX}px, ${to.top + to.height / 2 - now.holdY}px, 0) scale(0.3)`,
            opacity: 0,
          }
        : { transform: `translate3d(${to.left}px, ${to.top}px, 0)` };
      settling.current = card.animate(
        [{ transform: card.style.transform, opacity: 1 }, target],
        { duration: SETTLE_MS, easing: EASE, fill: "forwards" },
      );
      settling.current.onfinish = finish;
      settling.current.oncancel = finish;
    });
  }, [board]);

  const lift = useCallback(() => {
    const now = hand.current;
    if (!now || now.lifted) return;
    const scroller = board.current?.closest<HTMLElement>(".crm-scroll");
    now.lifted = true;
    now.bands = board.current !== null && getComputedStyle(board.current).display === "flex";
    now.scrolled = scroller?.scrollTop ?? 0;
    window.getSelection()?.removeAllRanges();
    setDrag({
      id: now.id,
      from: now.from,
      over: now.from,
      width: now.rect.width,
      height: now.rect.height,
      bands: now.bands,
    });
    const roll = () => {
      const current = hand.current;
      if (!current?.lifted) return;
      if (scroller && !current.bands) {
        const box = scroller.getBoundingClientRect();
        const up = box.top + EDGE - current.y;
        const down = current.y - (box.bottom - EDGE);
        const step = up > 0 ? -Math.min(12, up / 4) : down > 0 ? Math.min(12, down / 4) : 0;
        if (step) {
          scroller.scrollTop += step;
          look();
        }
      }
      frame.current = requestAnimationFrame(roll);
    };
    frame.current = requestAnimationFrame(roll);
  }, [board, look]);

  const take = useCallback(
    (event: ReactPointerEvent<HTMLElement>, id: string, from: Spot) => {
      if (event.button !== 0 || !event.isPrimary || hand.current) return;
      if ((event.target as HTMLElement).closest("button, a, [popover]")) return;
      settling.current?.finish();
      const rect = event.currentTarget.getBoundingClientRect();
      hand.current = {
        id,
        from,
        pointerId: event.pointerId,
        touch: event.pointerType === "touch",
        startX: event.clientX,
        startY: event.clientY,
        holdX: event.clientX - rect.left,
        holdY: event.clientY - rect.top,
        rect,
        x: event.clientX,
        y: event.clientY,
        over: from,
        lifted: false,
        bands: false,
        scrolled: 0,
      };
      if (event.pointerType === "touch") hold.current = window.setTimeout(lift, HOLD_MS);
    },
    [lift],
  );

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const now = hand.current;
      if (!now || event.pointerId !== now.pointerId) return;
      now.x = event.clientX;
      now.y = event.clientY;
      if (!now.lifted) {
        const far = Math.hypot(now.x - now.startX, now.y - now.startY);
        if (now.touch && far > FINGER_SLACK) end(false);
        if (now.touch || far < MOUSE_SLACK) return;
        lift();
      }
      place();
      look();
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId === hand.current?.pointerId) end(event.type === "pointerup");
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && hand.current?.lifted) end(false);
    };
    // Once a card is lifted, the finger moves the card and not the page.
    const onTouch = (event: TouchEvent) => {
      if (hand.current?.lifted && event.cancelable) event.preventDefault();
    };
    const onMenu = (event: Event) => {
      if (hand.current?.touch) event.preventDefault();
    };
    const area = board.current;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    area?.addEventListener("touchmove", onTouch, { passive: false });
    area?.addEventListener("contextmenu", onMenu);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      area?.removeEventListener("touchmove", onTouch);
      area?.removeEventListener("contextmenu", onMenu);
      window.clearTimeout(hold.current);
      cancelAnimationFrame(frame.current);
    };
  }, [board, end, lift, look, place]);

  useMakeRoom(board, drag);
  return { drag, flying, take };
}

/** While a card is held, the others slide to their new places instead of jumping. */
function useMakeRoom(board: RefObject<HTMLElement | null>, drag: Drag | null): void {
  const tops = useRef(new Map<string, number>());
  const held = useRef<string | null>(null);
  useLayoutEffect(() => {
    const before = tops.current;
    const after = new Map<string, number>();
    const cards = board.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wasHeld = held.current;
    for (const card of cards) {
      const id = card.dataset.card ?? "";
      if (id === drag?.id) continue;
      after.set(id, card.offsetTop);
      const from = before.get(id);
      if (still || drag?.bands || from === undefined || from === card.offsetTop || id === wasHeld) continue;
      card.animate([{ transform: `translateY(${from - card.offsetTop}px)` }, { transform: "none" }], {
        duration: MAKE_ROOM_MS,
        easing: EASE,
      });
    }
    held.current = drag?.id ?? null;
    tops.current = drag ? after : new Map();
  }, [board, drag]);
}
