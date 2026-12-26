"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { WEEK_MINUTES } from "../model";
import { WEEK_SECONDS, toMinute, toSeconds } from "./pace";

export type Speed = 1 | 3;

/** Seconds the week takes to run back to Monday before it plays. */
const REWIND = 0.9;

interface Player {
  readonly playing: boolean;
  readonly speed: Speed;
  /** The minute the words on the page belong to. It follows ten times a second. */
  readonly minute: number;
  /** False until the visitor starts or moves the week. */
  readonly touched: boolean;
  readonly toggle: () => void;
  readonly restart: () => void;
  readonly setSpeed: (speed: Speed) => void;
  readonly scrub: (minute: number) => void;
  /** While the slider is held, time stands still. */
  readonly hold: (held: boolean) => void;
  /** The exact minute, for a repaint outside the loop. */
  readonly now: () => number;
}

function prefersStillness(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The clock of the stage. `paint` runs once per frame while the week plays and
 * once per change otherwise; nothing runs while the stage is out of view.
 */
export function usePlayer(first: number, stage: RefObject<HTMLElement | null>, paint: (minute: number) => void): Player {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [minute, setMinute] = useState(first);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const seconds = useRef(toSeconds(first));
  const held = useRef(false);
  const rewind = useRef<{ from: number; gone: number } | null>(null);

  const show = useCallback(
    (at: number) => {
      seconds.current = at;
      const now = toMinute(at);
      paint(now);
      return now;
    },
    [paint],
  );

  // Until the visitor touches anything, the still moment follows the workflow.
  useEffect(() => {
    if (!touched) setMinute(show(toSeconds(first)));
  }, [first, touched, show]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let near = true;
    const update = () => setInView(near && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      near = entries[entries.length - 1]?.isIntersecting ?? true;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [stage]);

  useEffect(() => {
    if (!playing || !inView) return;
    let before = 0;
    let told = 0;
    let frame = requestAnimationFrame(function step(time) {
      // A long gap, such as a slow start, must not skip half a day.
      const passed = before ? Math.min(0.05, (time - before) / 1000) : 0;
      before = time;
      const back = rewind.current;
      let at = seconds.current;
      if (back) {
        back.gone += passed;
        const p = Math.min(1, back.gone / REWIND);
        at = back.from * (1 - p * p * (3 - 2 * p));
        if (p === 1) rewind.current = null;
      } else if (!held.current) {
        at = Math.min(WEEK_SECONDS, at + passed * speed);
      }
      const now = show(at);
      const ended = !rewind.current && at >= WEEK_SECONDS;
      if (ended || time - told > 100) {
        told = time;
        setMinute(now);
      }
      if (ended) setPlaying(false);
      else frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, inView, speed, show]);

  const goBack = useCallback(() => {
    setTouched(true);
    rewind.current = prefersStillness() ? null : { from: seconds.current, gone: 0 };
    if (!rewind.current) setMinute(show(0));
    setPlaying(true);
  }, [show]);

  const toggle = useCallback(() => {
    if (playing) {
      rewind.current = null;
      setMinute(toMinute(seconds.current));
      setPlaying(false);
    } else if (!touched || seconds.current >= WEEK_SECONDS) {
      goBack();
    } else {
      setPlaying(true);
    }
  }, [playing, touched, goBack]);

  const scrub = useCallback(
    (to: number) => {
      rewind.current = null;
      setTouched(true);
      setMinute(show(toSeconds(Math.min(WEEK_MINUTES, Math.max(0, to)))));
    },
    [show],
  );

  return {
    playing,
    speed,
    minute,
    touched,
    toggle,
    restart: goBack,
    setSpeed,
    scrub,
    hold: useCallback((value: boolean) => {
      held.current = value;
    }, []),
    now: useCallback(() => toMinute(seconds.current), []),
  };
}
