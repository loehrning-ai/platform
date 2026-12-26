"use client";

import { useEffect, useState } from "react";

import { SITE_BUTTON, SITE_BUTTON_QUIET } from "@/components/site/classes";
import type { SceneId } from "@/features/courses/ai-native-firma/stage/scenes";
import type { Locale } from "@/lib/i18n/locale";

import type { Slide } from "../types";
import type { Deck, Position } from "../use-deck";
import { SlidePicture } from "./slide-picture";

const COPY = {
  de: { back: "Zurück", next: "Weiter", then: "Danach", end: "Das war die letzte Folie.", ask: "Frage an die Runde", clock: "Seit Beginn", again: "Uhr neu starten", of: "von", slide: "Folie" },
  en: { back: "Back", next: "Next", then: "Then", end: "That was the last slide.", ask: "Question to the room", clock: "Since the start", again: "Restart the clock", of: "of", slide: "Slide" },
} as const;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

/** For the laptop in front of the speaker: notes, the next slide and the time. */
export function SpeakerView({ deck, position, slides, scene, locale }: { readonly deck: Deck; readonly position: Position; readonly slides: readonly Slide[]; readonly scene: SceneId; readonly locale: Locale }) {
  const copy = COPY[locale];
  const now = useNow();
  const slide = slides[position.at]!;
  const last = position.at === slides.length - 1;
  const more = position.build + 1 < slide.frames.length;
  const following = more ? slide : slides[position.at + 1];

  return (
    <div className="speaker">
      <div className="speaker-notes" aria-live="polite">
        <p className="tabular-nums">{copy.slide} {position.at + 1} {copy.of} {slides.length}</p>
        <h1>{slide.title[locale]}</h1>
        {slide.notes.map((note) => <p key={note.de} className="speaker-note">{note[locale]}</p>)}
        {slide.ask && (
          <p className="speaker-ask">
            <strong>{copy.ask}</strong>
            <br />
            {slide.ask[locale]}
          </p>
        )}
      </div>
      <div className="speaker-side">
        <SlidePicture slide={slide} scene={scene} locale={locale} build={position.build} />
        <div className="speaker-next">
          <p>{copy.then}</p>
          {following ? <SlidePicture slide={following} scene={scene} locale={locale} build={more ? position.build + 1 : 0} /> : <p>{copy.end}</p>}
        </div>
        <div className="speaker-bar">
          <p role="timer">
            {copy.clock}
            <strong className="tabular-nums">{clock(position.since === null ? 0 : Math.max(0, Math.floor((now - position.since) / 1000)))}</strong>
          </p>
          <button type="button" className={SITE_BUTTON_QUIET} onClick={deck.restartClock}>{copy.again}</button>
          <button type="button" className={SITE_BUTTON_QUIET} disabled={position.at === 0 && position.build === 0} onClick={deck.back}>{copy.back}</button>
          <button type="button" className={SITE_BUTTON} disabled={last && !more} onClick={deck.next}>{copy.next}</button>
        </div>
      </div>
    </div>
  );
}
