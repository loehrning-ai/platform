"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Guesses, plan and finished lessons stay in this browser. Nothing is sent
 * anywhere, and the course works the same without storage.
 */

const PREFIX = "ai-native-firma:";
const listeners = new Set<() => void>();
const memory = new Map<string, string>();

function read(key: string): string | null {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(PREFIX + key, value);
  } catch {
    // Private windows can refuse storage: the value then lasts for this visit.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key?.startsWith(PREFIX)) {
      memory.delete(event.key.slice(PREFIX.length));
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** Null until something is stored, and always null on the server. */
export function useStored(key: string): readonly [string | null, (value: string) => void] {
  const value = useSyncExternalStore(subscribe, () => read(key), () => null);
  const set = useCallback((next: string) => write(key, next), [key]);
  return [value, set];
}

export const guessKey = (id: string) => `guess:${id}`;
export const planKey = (id: string) => `plan:${id}`;
export const doneKey = (slug: string) => `done:${slug}`;

/** The lessons this browser has seen to the end. */
export function useDone(slugs: readonly string[]): ReadonlySet<string> {
  const done = useSyncExternalStore(subscribe, () => slugs.filter((slug) => read(doneKey(slug))).join(), () => "");
  return new Set(done.split(","));
}
