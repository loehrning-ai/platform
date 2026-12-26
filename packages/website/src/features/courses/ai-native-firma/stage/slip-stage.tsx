"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";

import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import "./stage.css";

import { BANDS, type Band } from "./bands";
import { createView } from "./camera";
import { advance, CHANGE_TIME, paintStage, type Snapshot } from "./render";
import { SCENES, type SceneId } from "./scenes";
import { SLIP_COUNT } from "./scenes/poses";
import { canvasSurface, svgSurface } from "./surface";
import type { Params, Shape, StageContext, StageScene } from "./types";

/** Below this width the board turns, so orders run from top to bottom. */
const TALL_BELOW = 560;
const NO_PARAMS: Params = {};

const quiet = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function stillPicture(scene: StageScene, frame: number, band: Band, locale: Locale, params: Params) {
  const width = 1200;
  const height = width * scene.ratio.wide;
  const surface = svgSurface();
  const chosen = scene.frames[frame]!;
  const snapshot = advance(null, chosen, chosen.settle, SLIP_COUNT, { shape: "wide", params });
  paintStage(surface, snapshot, { width, height, locale, ...BANDS[band], plain: true });
  return surface.markup();
}

export interface SlipStageProps {
  readonly scene: SceneId;
  /** Which picture of the scene is shown. A change moves everything over. */
  readonly frame: number;
  readonly band: Band;
  readonly locale: Locale;
  /** Says what the picture shows, for people who cannot see it. */
  readonly alt: string;
  /** Values a frame reads while it stands, for example a slider. */
  readonly params?: Params;
  readonly className?: string;
  /** Called with the number of the order when someone points at its slip. */
  readonly onPick?: (index: number) => void;
}

/**
 * The board with the 312 orders of a week. It moves when `frame` changes and
 * comes to rest by itself; it never runs on its own. With reduced motion it
 * shows each picture at once.
 */
export function SlipStage({ scene: sceneId, frame, band, locale, alt, params = NO_PARAMS, className, onPick }: SlipStageProps) {
  const scene: StageScene = SCENES[sceneId];
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shape, setShape] = useState<Shape>("wide");
  const [ready, setReady] = useState(false);

  // Everything the drawing loop reads lives here, outside React's renders.
  const live = useRef({
    width: 0,
    height: 0,
    ratio: 1,
    shape: "wide" as Shape,
    params,
    frame,
    from: null as Snapshot | null,
    now: null as Snapshot | null,
    started: 0,
    visible: false,
    request: 0,
  });

  const drawing = useMemo(() => {
    const colours = BANDS[band];
    const draw = (time: number) => {
      const state = live.current;
      const target = canvas.current;
      const chosen = scene.frames[state.frame];
      const context = target?.getContext("2d");
      state.request = 0;
      if (!target || !context || !chosen || state.width === 0) return;
      const seconds = state.started === 0 ? 0 : (time - state.started) / 1000;
      const end = Math.max(chosen.settle, state.from ? CHANGE_TIME : 0);
      const still = quiet();
      const stageContext: StageContext = { shape: state.shape, params: state.params };
      const snapshot = advance(still ? null : state.from, chosen, still ? chosen.settle : Math.min(seconds, end), SLIP_COUNT, stageContext);
      state.now = snapshot;
      context.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
      context.clearRect(0, 0, state.width, state.height);
      paintStage(canvasSurface(context, state.ratio), snapshot, { width: state.width, height: state.height, locale, ...colours });
      if (!still && seconds < end && state.visible) state.request = requestAnimationFrame(draw);
      else if (seconds >= end) state.from = null;
    };
    const ask = () => {
      const state = live.current;
      if (state.request === 0) state.request = requestAnimationFrame(draw);
    };
    return { ask };
  }, [band, locale, scene]);

  useEffect(() => {
    const box = host.current;
    const target = canvas.current;
    if (!box || !target) return;
    const state = live.current;

    const size = new ResizeObserver(([entry]) => {
      const width = Math.round(entry!.contentRect.width);
      const height = Math.round(entry!.contentRect.height);
      if (width === 0 || height === 0) return;
      state.ratio = Math.min(2, window.devicePixelRatio || 1);
      state.width = width;
      state.height = height;
      state.shape = width < TALL_BELOW ? "tall" : "wide";
      setShape(state.shape);
      target.width = Math.round(width * state.ratio);
      target.height = Math.round(height * state.ratio);
      drawing.ask();
      setReady(true);
    });
    size.observe(box);

    // A change waits until someone can see it.
    const sight = new IntersectionObserver(([entry]) => {
      const visible = entry!.isIntersecting;
      if (visible && !state.visible) {
        state.visible = true;
        if (state.started === 0) state.started = performance.now();
        drawing.ask();
      }
      state.visible = visible;
    }, { threshold: 0.2 });
    sight.observe(box);

    void document.fonts?.load('600 20px "Familjen Grotesk"').then(drawing.ask);
    return () => {
      size.disconnect();
      sight.disconnect();
      cancelAnimationFrame(state.request);
      state.request = 0;
    };
  }, [drawing]);

  useEffect(() => {
    const state = live.current;
    if (state.frame === frame) return;
    state.from = state.now;
    state.frame = frame;
    state.started = state.visible ? performance.now() : 0;
    drawing.ask();
  }, [frame, drawing]);

  useEffect(() => {
    live.current.params = params;
    drawing.ask();
  }, [params, drawing]);

  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    const state = live.current;
    if (!onPick || !state.now) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const view = createView(state.now.camera, state.width, state.height);
    let best = -1;
    let nearest = Math.max(18, view.scale * 0.55);
    state.now.slips.forEach((slip, index) => {
      if ((slip.show ?? 1) < 0.5) return;
      const [sx, sy] = view.project(slip.x, slip.y, slip.z);
      const distance = Math.hypot(sx - x, sy - y);
      if (distance <= nearest) {
        nearest = distance;
        best = index;
      }
    });
    if (best >= 0) onPick(best);
  };

  const current = scene.frames[frame]!;
  const labels = current.labels?.({ shape, params }) ?? [];
  const ratio = scene.ratio[shape];
  const view = createView(current.camera[shape], 100, 100 * ratio);
  // On the server only: the browser paints the same picture into the canvas.
  const still = typeof window === "undefined" ? stillPicture(scene, frame, band, locale, params) : "";

  return (
    <div
      ref={host}
      role="img"
      aria-label={alt}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `1 / ${ratio}`, color: BANDS[band].ink }}
    >
      {!ready && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 1200 ${1200 * scene.ratio.wide}`}
          className="absolute inset-0 size-full"
          preserveAspectRatio="xMidYMid slice"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: still }}
        />
      )}
      <canvas
        ref={canvas}
        aria-hidden="true"
        onPointerUp={onPick ? pick : undefined}
        className={cn("absolute inset-0 size-full", onPick && "cursor-pointer")}
      />
      {labels.map((label) => {
        const [x, y] = view.project(...label.at);
        return (
          <span
            key={`${current.id}-${label.id}`}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute whitespace-nowrap leading-none motion-safe:animate-[stage-label_400ms_1100ms_both]",
              label.size === "big" && "font-headline text-4xl font-semibold tabular-nums sm:text-5xl",
              label.size === "name" && "text-[1.0625rem] font-bold tabular-nums",
              (label.size ?? "note") === "note" && "text-[0.9375rem] sm:text-[1.0625rem]",
            )}
            style={{
              left: `${x}%`,
              top: `${y / ratio}%`,
              translate: `${label.align === "left" ? "0" : label.align === "right" ? "-100%" : "-50%"} -50%`,
            }}
          >
            {label.text[locale]}
          </span>
        );
      })}
    </div>
  );
}
