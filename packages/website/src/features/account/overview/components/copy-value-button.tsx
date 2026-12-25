"use client";

import { useState } from "react";

/**
 * The one interactive element in the Deine KI region.
 *
 * It exists because an MCP endpoint and two install commands are only useful
 * if they can be transferred without a typo. It is deliberately the smallest
 * possible island: plain strings in, one clipboard call out, no data client
 * and no account state, so the account page keeps shipping no SDK to the
 * browser.
 *
 * The accessible name puts the value's label first and the action last, so it
 * contains the button's visible word ("Kopieren" / "Copy") and a learner
 * navigating by voice or by list hears which of the several buttons this is.
 * A denied or unavailable clipboard leaves the button in its idle state rather
 * than claiming a copy that did not happen.
 */
export function CopyValueButton({
  value,
  label,
  copyAction,
  copiedAction,
}: {
  readonly value: string;
  readonly label: string;
  readonly copyAction: string;
  readonly copiedAction: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copyValue}
      aria-label={`${label}: ${copied ? copiedAction : copyAction}`}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-md border border-foreground px-4 text-[1.0625rem] font-bold outline-none hover:bg-foreground/8 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-foreground"
    >
      {copied ? copiedAction : copyAction}
    </button>
  );
}
