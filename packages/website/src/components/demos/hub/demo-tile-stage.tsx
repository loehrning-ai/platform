"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A pointer that only passes over a picture plays nothing. */
const INTENT_MS = 150;

const ARMED = "is-armed";
const PLAYING = "is-playing";

/**
 * The hub's one client island. Every picture shows its end frame. When a mouse
 * rests on a tile, or the keyboard reaches its title, that picture plays its
 * short story once and holds the end frame again. Nothing moves on scroll, on
 * a touch screen, with reduced motion or without script.
 */
export function DemoTileStage({
  children,
  className,
  label,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly label: string;
}) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let intent = 0;

    const tileOf = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>("[data-dt-tile]") : null;
    const play = (tile: HTMLElement) => {
      if (reduce.matches) return;
      tile.classList.remove(ARMED, PLAYING);
      void tile.offsetWidth;
      tile.classList.add(ARMED, PLAYING);
    };
    const settle = () => {
      window.clearTimeout(intent);
      for (const tile of list.querySelectorAll(`.${ARMED}`)) tile.classList.remove(ARMED, PLAYING);
    };

    const onOver = (event: PointerEvent) => {
      const tile = tileOf(event.target);
      if (tile === tileOf(event.relatedTarget)) return;
      window.clearTimeout(intent);
      if (tile && fine.matches) intent = window.setTimeout(() => play(tile), INTENT_MS);
    };
    const onLeave = () => window.clearTimeout(intent);
    const onFocus = (event: FocusEvent) => {
      const tile = tileOf(event.target);
      if (tile && (event.target as Element).matches("[data-demo-job]:focus-visible")) play(tile);
    };

    list.addEventListener("pointerover", onOver);
    list.addEventListener("pointerleave", onLeave);
    list.addEventListener("focusin", onFocus);
    reduce.addEventListener("change", settle);
    window.addEventListener("beforeprint", settle);
    return () => {
      list.removeEventListener("pointerover", onOver);
      list.removeEventListener("pointerleave", onLeave);
      list.removeEventListener("focusin", onFocus);
      reduce.removeEventListener("change", settle);
      window.removeEventListener("beforeprint", settle);
      settle();
    };
  }, []);

  return (
    <ol ref={listRef} className={className} aria-label={label} data-demo-list="">
      {children}
    </ol>
  );
}
