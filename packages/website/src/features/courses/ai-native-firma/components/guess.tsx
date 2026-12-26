"use client";

import { useState } from "react";

import { SITE_BUTTON } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";

import type { Guess } from "../lessons/types";
import { guessKey, useStored } from "./store";

const COPY = {
  de: { save: "So schätze ich", saved: "Gemerkt. Weiter unten kommt die Antwort.", change: "Ändern", before: "Du hast ", after: " geschätzt.", none: "Du hast nicht geschätzt.", real: "Es sind " },
  en: { save: "That is my guess", saved: "Saved. The answer comes further down.", change: "Change", before: "You guessed ", after: ".", none: "You did not guess.", real: "It is " },
} as const;

const format = (value: number, locale: Locale) => value.toLocaleString(locale === "de" ? "de-DE" : "en-GB");

const withUnit = (value: number, guess: Guess, locale: Locale) =>
  `${format(value, locale)} ${(value === 1 && guess.one ? guess.one : guess.unit)[locale]}`;

export function GuessInput({ guess, locale }: { readonly guess: Guess; readonly locale: Locale }) {
  const copy = COPY[locale];
  const [stored, store] = useStored(guessKey(guess.id));
  const [value, setValue] = useState(guess.start);
  const [editing, setEditing] = useState(false);
  const fixed = stored !== null && !editing;
  const shown = fixed ? Number(stored) : value;

  return (
    <div className="mt-6 max-w-[26rem]">
      <label htmlFor={`guess-${guess.id}`} className="block text-[1.0625rem] font-bold leading-snug">
        {guess.question[locale]}
      </label>
      <p className="mt-3 font-headline text-[2rem] font-semibold leading-none tabular-nums">
        {withUnit(shown, guess, locale)}
      </p>
      <input
        id={`guess-${guess.id}`}
        type="range"
        min={guess.min}
        max={guess.max}
        step={guess.step}
        value={shown}
        disabled={fixed}
        aria-valuetext={withUnit(shown, guess, locale)}
        onChange={(event) => setValue(Number(event.target.value))}
        className="course-range mt-3 w-full"
      />
      <div className="mt-3 flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
        {fixed ? (
          <>
            <span className="text-[1.0625rem]">{copy.saved}</span>
            <button type="button" className="min-h-11 cursor-pointer font-bold underline underline-offset-4" onClick={() => { setValue(Number(stored)); setEditing(true); }}>
              {copy.change}
            </button>
          </>
        ) : (
          <button type="button" className={SITE_BUTTON} onClick={() => { store(String(value)); setEditing(false); }}>
            {copy.save}
          </button>
        )}
      </div>
    </div>
  );
}

/** Puts the guess next to the answer. */
export function GuessRecall({ guess, locale }: { readonly guess: Guess; readonly locale: Locale }) {
  const copy = COPY[locale];
  const [stored] = useStored(guessKey(guess.id));
  const share = (value: number) => `${Math.min(100, Math.max(0, ((value - guess.min) / (guess.max - guess.min)) * 100))}%`;
  const mine = stored === null ? null : Number(stored);
  return (
    <div className="mt-5 max-w-[26rem]">
      <p className="text-[1.0625rem] leading-snug">
        {mine === null ? copy.none : `${copy.before}${withUnit(mine, guess, locale)}${copy.after}`}{" "}
        <strong className="font-bold">{copy.real}{withUnit(guess.answer, guess, locale)}.</strong>
      </p>
      <div aria-hidden="true" className="relative mt-4 h-8">
        <span className="absolute inset-x-0 top-3.5 h-0.5 bg-[var(--day-ink,#121212)]" />
        {mine !== null && <span className="absolute top-1 h-6 w-0.5 -translate-x-1/2 bg-[var(--day-ink,#121212)]" style={{ left: share(mine) }} />}
        <span className="absolute top-1 size-6 -translate-x-1/2 rounded-full bg-[var(--day-button,#b73a15)]" style={{ left: share(guess.answer) }} />
      </div>
    </div>
  );
}
