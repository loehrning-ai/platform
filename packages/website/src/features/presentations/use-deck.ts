"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";

/** Where the talk is: the slide, and within it the picture. */
export interface Position {
  readonly at: number;
  readonly build: number;
  /** When the first slide was left, for the clock of the speaker. */
  readonly since: number | null;
}

const START: Position = { at: 0, build: 0, since: null };
const ASK = "ask";

/**
 * One position for the slides and the speaker's window. Both windows tell each
 * other about every step, and the address keeps the slide for a reload.
 */
function createDeck(id: string, builds: readonly number[]) {
  let position = START;
  let channel: BroadcastChannel | null = null;
  const listeners = new Set<() => void>();

  const show = (next: Position, tell: boolean) => {
    position = next;
    window.history.replaceState(window.history.state, "", next.at === 0 ? window.location.pathname + window.location.search : `#${next.at + 1}`);
    if (tell) channel?.postMessage(next);
    for (const listener of listeners) listener();
  };

  const go = (at: number, build = 0) => {
    if (at < 0 || at >= builds.length || (at === position.at && build === position.build)) return;
    show({ at, build, since: position.since ?? (at > 0 ? Date.now() : null) }, true);
  };

  const fromAddress = () => {
    const at = Number(window.location.hash.slice(1)) - 1;
    if (Number.isInteger(at)) go(at);
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    position: () => position,
    go,
    next: () => (position.build + 1 < builds[position.at]! ? go(position.at, position.build + 1) : go(position.at + 1)),
    back: () => (position.build > 0 ? go(position.at, position.build - 1) : go(position.at - 1, (builds[position.at - 1] ?? 1) - 1)),
    restartClock: () => show({ ...position, since: Date.now() }, true),
    /** The speaker's window asks where the slides are; the slides never jump by themselves. */
    connect(asks: boolean) {
      channel = new BroadcastChannel(`presentation:${id}`);
      channel.onmessage = ({ data }: MessageEvent<Position | typeof ASK>) => {
        if (data === ASK) channel?.postMessage(position);
        else show(data, false);
      };
      fromAddress();
      if (asks) channel.postMessage(ASK);
      window.addEventListener("hashchange", fromAddress);
      return () => {
        window.removeEventListener("hashchange", fromAddress);
        channel?.close();
        channel = null;
      };
    },
  };
}

export type Deck = ReturnType<typeof createDeck>;

export function useDeck(id: string, builds: string, asks: boolean): { readonly deck: Deck; readonly position: Position } {
  const deck = useMemo(() => createDeck(id, builds.split(",").map(Number)), [id, builds]);
  useEffect(() => deck.connect(asks), [deck, asks]);
  return { deck, position: useSyncExternalStore(deck.subscribe, deck.position, () => START) };
}

const FORWARD = new Set(["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"]);
const BACKWARD = new Set(["ArrowLeft", "ArrowUp", "PageUp", "Backspace"]);

/**
 * Keys and presentation remotes. `whole` is true when the slides have the
 * screen to themselves; on the page only the arrows to the side turn slides,
 * so that everything else still scrolls.
 */
export function useDeckKeys(deck: Deck, slides: number, whole: () => boolean) {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select")) return;
      const all = whole();
      if (target.closest("a, button, summary") && (event.key === " " || event.key === "Enter")) return;
      if (event.key === "ArrowRight" || (all && FORWARD.has(event.key))) deck.next();
      else if (event.key === "ArrowLeft" || (all && BACKWARD.has(event.key))) deck.back();
      else if (all && event.key === "Home") deck.go(0);
      else if (all && event.key === "End") deck.go(slides - 1);
      else return;
      event.preventDefault();
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [deck, slides, whole]);
}
