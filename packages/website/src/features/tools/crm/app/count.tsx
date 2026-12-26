"use client";

import { useEffect, useRef, useState } from "react";

const COUNT_MS = 380;

/** A sum that counts to its new value, so that a move is felt in the numbers. */
export function Count({ value, format }: { readonly value: number; readonly format: (value: number) => string }) {
  const [shown, setShown] = useState(value);
  const at = useRef(value);

  useEffect(() => {
    const from = at.current;
    if (from === value) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const part = still ? 1 : Math.min(1, (now - start) / COUNT_MS);
      at.current = part === 1 ? value : Math.round(from + (value - from) * (1 - (1 - part) ** 3));
      setShown(at.current);
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className="tabular-nums">{format(shown)}</span>;
}
