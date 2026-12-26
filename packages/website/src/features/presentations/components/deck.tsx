"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";

import { SlipStage } from "@/features/courses/ai-native-firma/stage/slip-stage";
import type { SceneId } from "@/features/courses/ai-native-firma/stage/scenes";
import type { Locale } from "@/lib/i18n/locale";

import type { Slide } from "../types";
import { useDeck, useDeckKeys } from "../use-deck";
import { Handout } from "./handout";
import { SlideText } from "./slide-text";
import { SpeakerView } from "./speaker-view";
import "@/components/site/bands.css";
import "./deck.css";

const COPY = {
  de: { back: "Zurück", next: "Weiter", speaker: "Sprechansicht", full: "Vollbild", leave: "Vollbild beenden", of: "von" },
  en: { back: "Back", next: "Next", speaker: "Speaker view", full: "Full screen", leave: "Leave full screen", of: "of" },
} as const;

/** The speaker's window is the same page with this in its address. */
const SPEAKER = "?sprechen";
const nothing = () => () => {};

const fullscreenChanges = (listener: () => void) => {
  document.addEventListener("fullscreenchange", listener);
  return () => document.removeEventListener("fullscreenchange", listener);
};

function Arrow({ back = false }: { readonly back?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className={back ? "rotate-180" : undefined}>
      <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
    </svg>
  );
}

export interface DeckProps {
  readonly id: string;
  readonly slides: readonly Slide[];
  readonly scene: SceneId;
  readonly locale: Locale;
}

/**
 * Slides over one board: from slide to slide the same pieces and the same 312
 * slips move to their next place. Below them are all slides with the notes,
 * which is also what gets printed.
 */
export function Deck({ id, slides, scene, locale }: DeckProps) {
  const copy = COPY[locale];
  const speaking = useSyncExternalStore(nothing, () => window.location.search === SPEAKER, () => false);
  const { deck, position } = useDeck(id, slides.map((slide) => slide.frames.length).join(), speaking);
  const full = useSyncExternalStore(fullscreenChanges, () => document.fullscreenElement !== null, () => false);
  const root = useRef<HTMLDivElement>(null);
  const [resting, setResting] = useState(false);
  const slide = slides[position.at]!;

  useDeckKeys(deck, slides.length, useCallback(() => speaking || document.fullscreenElement !== null, [speaking]));

  // On a big screen the buttons and the pointer go away while nobody moves the mouse.
  useEffect(() => {
    if (!full) return;
    let timer = 0;
    const wake = () => {
      setResting(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setResting(true), 2500);
    };
    wake();
    window.addEventListener("pointermove", wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      setResting(false);
    };
  }, [full]);

  // The screen must not go dark in the middle of a talk.
  useEffect(() => {
    if (!full || !("wakeLock" in navigator)) return;
    const lock = navigator.wakeLock.request("screen").catch(() => null);
    return () => void lock.then((held) => held?.release());
  }, [full]);

  const swipe = useRef<readonly [number, number] | null>(null);
  const release = (event: PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const across = event.clientX - from[0];
    if (Math.abs(across) < 48 || Math.abs(across) < Math.abs(event.clientY - from[1]) * 1.5) return;
    if (across < 0) deck.next();
    else deck.back();
  };

  if (speaking) return <SpeakerView deck={deck} position={position} slides={slides} scene={scene} locale={locale} />;

  return (
    <>
      <div ref={root} data-band={slide.band} data-resting={resting || undefined} className="deck">
        <div
          className="deck-slide"
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse") swipe.current = [event.clientX, event.clientY];
          }}
          onPointerUp={release}
          onPointerCancel={() => (swipe.current = null)}
        >
          <div className="deck-board">
            <SlipStage scene={scene} frame={slide.frames[position.build]!} band={slide.band} locale={locale} alt={slide.alt[locale]} fill />
          </div>
          <div key={slide.id} aria-live="polite" className="deck-words">
            <SlideText slide={slide} locale={locale} build={position.build} onBuild={(build) => deck.go(position.at, build)} />
          </div>
        </div>
        <div className="deck-bar">
          <button type="button" aria-label={copy.back} disabled={position.at === 0 && position.build === 0} onClick={deck.back}><Arrow back /></button>
          <button type="button" aria-label={copy.next} disabled={position.at === slides.length - 1} onClick={deck.next}><Arrow /></button>
          <span className="tabular-nums">{position.at + 1} {copy.of} {slides.length}</span>
          <span className="deck-more">
            <button type="button" onClick={() => window.open(`${window.location.pathname}${SPEAKER}${window.location.hash}`, `speaker-${id}`, "width=1200,height=800")}>{copy.speaker}</button>
            <button type="button" onClick={() => void (full ? document.exitFullscreen() : root.current?.requestFullscreen())}>{full ? copy.leave : copy.full}</button>
          </span>
        </div>
      </div>
      <Handout slides={slides} scene={scene} locale={locale} />
    </>
  );
}
