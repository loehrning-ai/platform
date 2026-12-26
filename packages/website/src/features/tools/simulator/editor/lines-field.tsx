"use client";

import { useId, useState } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { parseWorkflowText, type NoteKind, type ParsedLine } from "../parse";
import { decimal } from "../results/format";
import { SIMULATOR_COPY } from "../simulator-copy";
import { FIELD, HINT } from "./field-classes";

/** What a note fills its gap with. */
function noteValue(kind: NoteKind, line: ParsedLine, locale: Locale): string {
  return kind === "noPerson" || kind === "pronoun" ? line.who : decimal(line.minutes, locale, 2);
}

/** The whole workflow as text, one step per line, with a note for every line that had to be completed. */
export function LinesField({
  text,
  locale,
  empty,
  onChange,
}: {
  readonly text: string;
  readonly locale: Locale;
  /** The text holds no step while an earlier version is still shown. */
  readonly empty: boolean;
  readonly onChange: (text: string) => void;
}) {
  const id = useId();
  const copy = SIMULATOR_COPY[locale].editor;
  /** The line being typed right now. Its notes wait until it is finished. */
  const [typing, setTyping] = useState<number | null>(null);
  const parsed = parseWorkflowText(text, { somebody: copy.somebody });
  const notes = parsed.steps
    .filter((line) => line.line !== typing)
    .flatMap((line) => line.notes.map((kind) => ({ line: line.line, text: copy.notes[kind](noteValue(kind, line, locale)) })));
  const [extra] = parsed.ignored;
  if (extra !== undefined) notes.push({ line: extra, text: copy.notes.tooMany("") });
  const lineOf = (field: HTMLTextAreaElement) =>
    setTyping(field.value.slice(0, field.selectionStart).split("\n").length - 1);

  return (
    <div>
      <label htmlFor={id} className="block font-bold">
        {copy.lines}
      </label>
      <p id={`${id}-hint`} className={cx(HINT, "mt-1")}>
        {copy.linesHint}
      </p>
      <textarea
        id={id}
        value={text}
        rows={Math.min(12, Math.max(6, text.split("\n").length + 1))}
        maxLength={4000}
        placeholder={copy.placeholder}
        spellCheck={false}
        aria-describedby={`${id}-hint ${id}-notes`}
        onChange={(event) => {
          onChange(event.target.value);
          lineOf(event.target);
        }}
        onSelect={(event) => lineOf(event.currentTarget)}
        onBlur={() => setTyping(null)}
        className={cx(FIELD, "mt-3 block w-full resize-y px-4 py-3 text-lg leading-[1.75] placeholder:text-muted")}
      />
      <div id={`${id}-notes`} aria-live="polite">
        {empty ? <p className="mt-3">{copy.emptyText}</p> : null}
        {notes.length > 0 ? (
          <ul className="mt-3 space-y-1">
            {notes.map((note) => (
              <li key={`${note.line}-${note.text}`} className="leading-snug">
                <span className="font-bold">{copy.line(note.line + 1)}.</span> {note.text}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
