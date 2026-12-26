"use client";

import { useEffect, useRef } from "react";

import { doneKey, useStored } from "./store";

/** Remembers a lesson as finished once its end has been on the screen. */
export function MarkDone({ slug }: { readonly slug: string }) {
  const mark = useRef<HTMLSpanElement>(null);
  const [done, set] = useStored(doneKey(slug));
  useEffect(() => {
    if (done || !mark.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry!.isIntersecting) set("1");
    });
    observer.observe(mark.current);
    return () => observer.disconnect();
  }, [done, set]);
  return <span ref={mark} aria-hidden="true" />;
}
