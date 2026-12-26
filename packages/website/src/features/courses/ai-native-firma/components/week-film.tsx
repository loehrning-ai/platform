"use client";

import { useEffect, useRef, useState } from "react";

import { SITE_BUTTON } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";

import { minuteAt, standing } from "../stage/scenes/flow";
import type { Mode } from "../stage/scenes/charts";

/** Seconds the film of the week takes from Monday to Friday. */
const LENGTH = 22;

const COPY = {
  de: { play: "Woche abspielen", pause: "Anhalten", again: "Noch einmal", slider: "Zeitpunkt in der Woche", waiting: "warten", done: "eingetragen", days: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"], clock: " Uhr" },
  en: { play: "Play the week", pause: "Pause", again: "Once more", slider: "Point in the week", waiting: "waiting", done: "entered", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], clock: "" },
} as const;

/** Slider, play button and two counters for the week on the board. */
export function WeekFilm({ mode, at, onChange, locale }: { readonly mode: Mode; readonly at: number; readonly onChange: (at: number) => void; readonly locale: Locale }) {
  const copy = COPY[locale];
  const [playing, setPlaying] = useState(false);
  const position = useRef(at);

  useEffect(() => {
    position.current = at;
  }, [at]);

  useEffect(() => {
    if (!playing) return;
    let request = 0;
    let before = performance.now();
    const tick = (now: number) => {
      // A tab in the background would otherwise jump ahead.
      const next = Math.min(1, position.current + Math.min(0.1, (now - before) / 1000) / LENGTH);
      before = now;
      position.current = next;
      onChange(next);
      if (next >= 1) setPlaying(false);
      else request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, onChange]);

  const minute = minuteAt(at);
  const day = copy.days[Math.floor(minute / 1440)]!;
  const hour = Math.floor((minute % 1440) / 60);
  const rest = Math.floor(minute % 60);
  const time = `${day}, ${hour}:${String(rest).padStart(2, "0")}${copy.clock}`;
  const { waiting, done } = standing(mode, minute);

  return (
    <div className="mt-6 max-w-[26rem]">
      <div className="flex items-end justify-between gap-4 tabular-nums">
        <p className="font-headline text-[1.375rem] font-semibold leading-tight">{time}</p>
        <p className="text-right text-[1.0625rem] leading-tight">
          <strong className="font-bold">{waiting}</strong> {copy.waiting}
          <br />
          <strong className="font-bold">{done}</strong> {copy.done}
        </p>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.002}
        value={at}
        aria-label={copy.slider}
        aria-valuetext={`${time}, ${waiting} ${copy.waiting}, ${done} ${copy.done}`}
        onChange={(event) => {
          setPlaying(false);
          onChange(Number(event.target.value));
        }}
        className="course-range mt-3 w-full"
      />
      <button
        type="button"
        className={`${SITE_BUTTON} mt-3`}
        onClick={() => {
          if (!playing && at >= 1) {
            position.current = 0;
            onChange(0);
          }
          setPlaying(!playing);
        }}
      >
        {playing ? copy.pause : at >= 1 ? copy.again : copy.play}
      </button>
    </div>
  );
}
