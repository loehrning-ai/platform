"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/features/workshops/demos/components/take-home/copy-button";
import { SITE_BUTTON } from "@/components/site/classes";

/** Copies the task's question and says so for two seconds. */
export function CopyPrompt({ prompt }: { readonly prompt: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={SITE_BUTTON}
      onClick={async () => {
        setState((await copyText(prompt)) ? "done" : "failed");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState("idle"), 2500);
      }}
    >
      <span aria-live="polite">
        {state === "done"
          ? "Kopiert"
          : state === "failed"
            ? "Bitte von Hand markieren"
            : "Frage kopieren"}
      </span>
    </button>
  );
}
