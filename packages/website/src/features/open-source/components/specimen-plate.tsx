"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import type { Locale } from "@/lib/i18n/locale";
import type { SpecimenChapter } from "@/features/open-source/lib/artifacts";
import {
  chapterIndexAt,
  rewindMs,
  rulerKeyTarget,
  smoothstep,
  valueText,
} from "@/features/open-source/lib/specimen-clock";
import { getSpecimenConductor } from "./specimen-conductor";
import { driverSlot } from "./stage-driver";
import { SITE_BUTTON_QUIET } from "@/components/site/classes";
import "./specimen.css";

/** The plate's words, resolved on the server so no copy table ships. */
export interface PlateCopy {
  readonly play: string;
  readonly pause: string;
  readonly again: string;
  readonly ruler: string;
  readonly chapters: string;
  /** Leads into the scene names of a film: "Die Szenen heißen". */
  readonly scenes: string;
}

/** The drawn specimen's toy: where it holds and what it says. */
export interface PlateToy {
  readonly atS: number;
  readonly on: string;
  readonly back: string;
  readonly saidOn: string;
  readonly saidBack: string;
}

type Mode = "rest" | "paused" | "rewind" | "play" | "tween";
type Ui = "fresh" | "running" | "paused" | "done";

const RUNNING: readonly Mode[] = ["rewind", "play", "tween"];
/**
 * Autoplay shows the finished frame this long before the tape rewinds: long
 * enough to read as the result, short enough that motion starts within 1 s.
 */
const AUTOPLAY_HOLD_MS = 300;

/** The scene on screen is underlined, in the sentence and in the list. */
const SCENE =
  "decoration-2 underline-offset-4 data-[current]:text-[var(--day-ink,#121212)] data-[current]:underline";

/**
 * A tool's stage with its timeline, play button and text equivalent. A film
 * names its scenes in the caption below it. A drawn build stands beside
 * `aside` and a list of its steps, one line each.
 */
export function SpecimenPlate({
  id,
  number,
  title,
  locale,
  stage,
  endS,
  beatS,
  chapters,
  copy,
  toy,
  caption,
  aside,
}: {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly locale: Locale;
  /** The stage markup; it fills the driver slot of `id` once mounted. */
  readonly stage: ReactNode;
  readonly endS: number;
  /** The keyboard step. */
  readonly beatS?: number;
  readonly chapters: readonly SpecimenChapter[];
  readonly copy: PlateCopy;
  /** Only the drawn build has a toy. */
  readonly toy?: PlateToy;
  /** Always-visible line under the stage (with the chapter list, its text equivalent). */
  readonly caption: string;
  /** Heading and text beside the stage. With it the chapters are a list. */
  readonly aside?: ReactNode;
}) {
  const stepS = beatS ?? endS / 100;
  const lastIndex = chapters.length - 1;

  const driverRef = driverSlot(id);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scenesRef = useRef<HTMLOListElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const [ui, setUi] = useState<Ui>("fresh");
  const [toyOn, setToyOn] = useState(false);

  // Everything the frame loop touches lives in one mutable record, so a
  // frame never re-renders React.
  const clock = useRef({
    s: endS,
    mode: "rest" as Mode,
    played: false,
    userPaused: false,
    chapter: lastIndex,
    /** The underlined scene; none while the finished frame rests. */
    marked: -1,
    from: 0,
    to: 0,
    t0: 0,
    ms: 0,
    onDone: null as null | (() => void),
  });

  const render = useCallback(
    (s: number, exact: boolean) => {
      const c = clock.current;
      c.s = s;
      const moved = `translateX(${((s / endS) * 100).toFixed(3)}%)`;
      if (fillRef.current) fillRef.current.style.transform = moved;
      if (handleRef.current) handleRef.current.style.transform = moved;
      const index = chapterIndexAt(chapters, s);
      const marked = s >= endS - 1e-3 ? -1 : index;
      if (marked !== c.marked) {
        const items = scenesRef.current?.children;
        items?.[c.marked]?.firstElementChild?.removeAttribute("data-current");
        items?.[marked]?.firstElementChild?.setAttribute("data-current", "");
        c.marked = marked;
      }
      if ((exact || index !== c.chapter) && inputRef.current) {
        inputRef.current.value = String(Math.round(s * 1000));
        inputRef.current.setAttribute(
          "aria-valuetext",
          valueText(locale, chapters, s, endS),
        );
      }
      c.chapter = index;
    },
    [chapters, endS, locale],
  );

  const settle = useCallback(
    (mode: Mode) => {
      const c = clock.current;
      c.mode = mode;
      setUi(
        RUNNING.includes(mode)
          ? "running"
          : c.s >= endS - 1e-3
            ? c.played
              ? "done"
              : "fresh"
            : "paused",
      );
    },
    [endS],
  );

  const finish = useCallback(() => {
    const c = clock.current;
    driverRef.current?.pause?.();
    driverRef.current?.seek(endS);
    render(endS, true);
    c.played = true;
    settle("rest");
    getSpecimenConductor().relay();
  }, [driverRef, endS, render, settle]);

  const startPlay = useCallback(
    (fromS: number, now: number) => {
      const c = clock.current;
      c.from = fromS;
      c.t0 = now;
      driverRef.current?.play?.(fromS);
      settle("play");
    },
    [driverRef, settle],
  );

  /**
   * Tape rewind, then play once. The stage holds its frame while the
   * playhead sweeps back to 0 and cuts to the first frame when play starts,
   * so nothing on the stage runs backwards. `holdMs` keeps the rest frame a
   * moment longer before the sweep (autoplay: the visitor sees the result
   * first).
   */
  const rewindAndPlay = useCallback(
    (holdMs = 0) => {
      const c = clock.current;
      const conductor = getSpecimenConductor();
      driverRef.current?.prepare?.();
      if (conductor.reduced || c.s <= 0) {
        render(0, true);
        driverRef.current?.seek(0);
        startPlay(0, performance.now());
      } else {
        c.from = c.s;
        c.t0 = performance.now() + holdMs;
        c.ms = rewindMs(c.s);
        settle("rewind");
      }
      conductor.wake();
    },
    [driverRef, render, settle, startPlay],
  );

  /** Visitor-driven tween to a second, used by the toy button. */
  const tweenTo = useCallback(
    (toS: number, onDone: () => void) => {
      const c = clock.current;
      const conductor = getSpecimenConductor();
      conductor.claim(id);
      c.userPaused = true;
      if (conductor.reduced) {
        driverRef.current?.seek(toS);
        render(toS, true);
        settle(toS >= endS ? "rest" : "paused");
        onDone();
        return;
      }
      c.from = c.s;
      c.to = toS;
      c.t0 = performance.now();
      c.ms = Math.max(500, Math.abs(toS - c.s) * 700);
      c.onDone = onDone;
      settle("tween");
      conductor.wake();
    },
    [driverRef, endS, id, render, settle],
  );

  const pause = useCallback(() => {
    const c = clock.current;
    if (!RUNNING.includes(c.mode)) return;
    driverRef.current?.pause?.();
    // A rewind has not touched the stage yet: stopping it keeps the rest frame.
    if (c.mode === "rewind") {
      render(c.from, true);
      settle(c.from >= endS - 1e-3 ? "rest" : "paused");
      return;
    }
    render(c.s, true);
    settle("paused");
  }, [driverRef, endS, render, settle]);

  /** Scrub, tap and keyboard: the visitor holds the tape. */
  const userSeek = useCallback(
    (s: number, fast: boolean) => {
      const c = clock.current;
      const target = Math.min(Math.max(s, 0), endS);
      if (RUNNING.includes(c.mode)) driverRef.current?.pause?.();
      c.userPaused = true;
      // Once the visitor has moved the tape off the rest frame, coming back
      // to it is a finished take: the button offers to play it again.
      if (target < endS - 1e-3) c.played = true;
      driverRef.current?.seek(target, fast);
      render(target, !fast);
      settle(target >= endS ? "rest" : "paused");
    },
    [driverRef, endS, render, settle],
  );

  useEffect(() => {
    // Visibility is the stage's, not the chapter list's: two stages side by
    // side then measure alike and the newer one starts first.
    const el = surfaceRef.current;
    if (!el) return;
    const conductor = getSpecimenConductor();
    return conductor.register({
      id,
      number,
      el,
      tick(now) {
        const c = clock.current;
        const driver = driverRef.current;
        if (c.mode === "rewind") {
          const t = Math.min(Math.max((now - c.t0) / c.ms, 0), 1);
          render(c.from * (1 - smoothstep(t)), false);
          if (t >= 1) {
            driver?.seek(0);
            startPlay(0, now);
          }
          return true;
        }
        if (c.mode === "play") {
          const s = driver?.time ? driver.time() : c.from + (now - c.t0) / 1000;
          if (s >= endS) {
            finish();
            return false;
          }
          // Films play natively; drawn stages follow the wall clock.
          if (!driver?.time) driver?.seek(s);
          render(Math.max(s, 0), false);
          return true;
        }
        if (c.mode === "tween") {
          const t = Math.min((now - c.t0) / c.ms, 1);
          const s = c.from + (c.to - c.from) * smoothstep(t);
          driver?.seek(s);
          render(s, t >= 1);
          if (t >= 1) {
            settle(c.to >= endS ? "rest" : "paused");
            c.onDone?.();
            c.onDone = null;
            return false;
          }
          return true;
        }
        return false;
      },
      autoplay() {
        if (!RUNNING.includes(clock.current.mode)) rewindAndPlay(AUTOPLAY_HOLD_MS);
      },
      pause,
      resume() {
        const c = clock.current;
        if (c.mode !== "paused" || c.userPaused) return;
        startPlay(c.s, performance.now());
        conductor.wake();
      },
      toRest() {
        driverRef.current?.pause?.();
        driverRef.current?.seek(endS);
        render(endS, true);
        settle("rest");
        setToyOn(false);
      },
      state() {
        const c = clock.current;
        return {
          played: c.played,
          userPaused: c.userPaused,
          running: RUNNING.includes(c.mode),
        };
      },
    });
  }, [driverRef, endS, finish, id, number, pause, render, rewindAndPlay, settle, startPlay]);

  const onPlayButton = () => {
    const c = clock.current;
    const conductor = getSpecimenConductor();
    if (RUNNING.includes(c.mode)) {
      c.userPaused = true;
      pause();
      return;
    }
    conductor.claim(id);
    c.userPaused = false;
    if (c.s >= endS - 1e-3) {
      rewindAndPlay();
    } else {
      driverRef.current?.prepare?.();
      startPlay(c.s, performance.now());
      conductor.wake();
    }
  };

  const onToy = () => {
    if (!toy) return;
    const say = (text: string) => {
      if (liveRef.current) liveRef.current.textContent = text;
    };
    if (toyOn) {
      setToyOn(false);
      tweenTo(endS, () => say(toy.saidBack));
    } else {
      setToyOn(true);
      tweenTo(toy.atS, () => say(toy.saidOn));
    }
  };

  // Pointer: a sideways drag scrubs, a vertical move scrolls the page, a
  // short tap jumps there and holds. The surface rect is read once.
  const drag = useRef<{
    x: number;
    y: number;
    t: number;
    left: number;
    width: number;
    scrubbing: boolean;
  } | null>(null);
  const secondAt = (clientX: number) => {
    const d = drag.current;
    if (!d) return 0;
    return (Math.min(Math.max(clientX - d.left, 0), d.width) / d.width) * endS;
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      t: performance.now(),
      left: rect.left,
      width: rect.width,
      scrubbing: false,
    };
    driverRef.current?.prepare?.();
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.scrubbing) {
      const dx = Math.abs(event.clientX - d.x);
      const dy = Math.abs(event.clientY - d.y);
      if (dy > 8 && dy >= dx) {
        drag.current = null;
        return;
      }
      if (dx <= 8) return;
      d.scrubbing = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      rulerRef.current?.setAttribute("data-pressed", "");
    }
    userSeek(secondAt(event.clientX), true);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (d.scrubbing || performance.now() - d.t < 250) {
      userSeek(secondAt(event.clientX), false);
    }
    drag.current = null;
    rulerRef.current?.removeAttribute("data-pressed");
  };
  const onPointerCancel = () => {
    if (drag.current?.scrubbing) userSeek(clock.current.s, false);
    drag.current = null;
    rulerRef.current?.removeAttribute("data-pressed");
  };

  // The range is step="any" so a scrub or tap holds the exact second; every
  // stepping key is ours, so End reaches the rest frame even off the beat grid.
  const onRulerKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const target = rulerKeyTarget(event.key, clock.current.s, stepS, chapters, endS);
    if (target === null) return;
    event.preventDefault();
    userSeek(target, false);
  };

  const label =
    ui === "running" ? copy.pause : ui === "done" ? copy.again : copy.play;
  const player = (
    <div className="min-w-0">
      <div
        ref={surfaceRef}
        className="specimen-surface select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div
          aria-hidden="true"
          className="relative aspect-square w-full overflow-hidden"
        >
          {stage}
        </div>
        <div ref={rulerRef} className="specimen-ruler mt-1">
          <span aria-hidden="true" className="specimen-track">
            <span
              ref={fillRef}
              className="specimen-fill"
              style={{ transform: "translateX(100%)" }}
            />
          </span>
          {chapters.slice(1).map((chapter) => (
            <span
              key={chapter.label}
              aria-hidden="true"
              className="specimen-tick"
              style={{ left: `${(chapter.atS / endS) * 100}%` }}
            />
          ))}
          <span
            ref={handleRef}
            aria-hidden="true"
            className="specimen-handle"
            style={{ transform: "translateX(100%)" }}
          />
          <input
            ref={inputRef}
            type="range"
            className="specimen-input"
            min={0}
            max={Math.round(endS * 1000)}
            step="any"
            defaultValue={Math.round(endS * 1000)}
            aria-label={copy.ruler}
            aria-valuetext={valueText(locale, chapters, endS, endS)}
            onFocus={() => driverRef.current?.prepare?.()}
            onInput={(event) =>
              userSeek(Number(event.currentTarget.value) / 1000, false)
            }
            onKeyDown={onRulerKey}
          />
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onPlayButton}
          className={`${SITE_BUTTON_QUIET} min-w-[8.5rem]`}
        >
          {label}
          <span className="sr-only">{`: ${title}`}</span>
        </button>
        {toy ? (
          <button
            type="button"
            aria-pressed={toyOn}
            onClick={onToy}
            className={SITE_BUTTON_QUIET}
          >
            {toyOn ? toy.back : toy.on}
          </button>
        ) : null}
      </div>
      <div className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--day-soft,#4f4640)]">
        <p className="inline">{caption}</p>
        {aside ? null : (
          <>
            {` ${copy.scenes} `}
            <ol ref={scenesRef} aria-label={copy.chapters} className="inline">
              {chapters.map((chapter, index) => (
                <li key={chapter.label} className="inline">
                  <span className={SCENE}>{chapter.label}</span>
                  {index < lastIndex ? ", " : "."}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
      {toy ? <p ref={liveRef} aria-live="polite" className="sr-only" /> : null}
    </div>
  );
  if (!aside) return player;
  return (
    <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
      <div className="min-w-0 lg:order-2">
        {aside}
        <ol
          ref={scenesRef}
          aria-label={copy.chapters}
          className="mt-8 border-b border-foreground text-[1.0625rem] leading-relaxed"
        >
          {chapters.map((chapter) => (
            <li
              key={chapter.label}
              className="border-t border-foreground py-3.5"
            >
              <span className={SCENE}>{chapter.label}</span>
            </li>
          ))}
        </ol>
      </div>
      {player}
    </div>
  );
}
