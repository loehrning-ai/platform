"use client";

import { useState } from "react";

/**
 * A text input for a name. `live` names count with every letter, the others
 * when the visitor leaves the field or presses Enter. An empty name never
 * counts: the last one comes back.
 */
export function NameInput({
  value,
  clean,
  live = false,
  onChange,
  ...rest
}: {
  readonly value: string;
  readonly clean: (text: string) => string;
  readonly live?: boolean;
  readonly onChange: (value: string) => void;
} & Omit<React.ComponentProps<"input">, "value" | "onChange" | "onBlur" | "onKeyDown">) {
  const [typed, setTyped] = useState<string | null>(null);
  const commit = (text: string) => {
    const next = clean(text);
    if (next !== "" && next !== value) onChange(next);
  };
  return (
    <input
      type="text"
      autoComplete="off"
      {...rest}
      value={typed ?? value}
      onChange={(event) => {
        setTyped(event.target.value);
        if (live) commit(event.target.value);
      }}
      onBlur={() => {
        if (typed !== null) commit(typed);
        setTyped(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" && typed !== null) {
          event.preventDefault();
          commit(typed);
          setTyped(null);
        }
      }}
    />
  );
}
