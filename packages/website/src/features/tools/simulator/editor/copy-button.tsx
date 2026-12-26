"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_BUTTON_QUIET } from "@/components/site/classes";

/** Writes text to the clipboard, through a hidden field where the browser refuses the direct way. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.style.cssText = "position:fixed;opacity:0";
    document.body.append(field);
    field.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
    }
  }
}

/** Copies what `text` gives at the moment of the click and says so for two seconds. */
export function CopyButton({
  text,
  label,
  done,
  failed,
}: {
  readonly text: () => string;
  readonly label: string;
  readonly done: string;
  readonly failed: string;
}) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={SITE_BUTTON_QUIET}
      onClick={async () => {
        setState((await copyText(text())) ? "done" : "failed");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState("idle"), 2500);
      }}
    >
      <span aria-live="polite">{state === "done" ? done : state === "failed" ? failed : label}</span>
    </button>
  );
}
