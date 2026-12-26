import { useState } from "react";

import { cn } from "@/lib/utils";

/** The slip of the board as a small sheet on the page, with the same marks. */
export type SlipFace = "draft" | "right" | "open" | "wrong" | "faint";

const FILL: Record<SlipFace, string> = { draft: "#ffffff", right: "#ffffff", open: "#ffb81f", wrong: "#b73a15", faint: "#ffffff" };

export function Slip({ face, small = false, className }: { readonly face: SlipFace; /** Heavier lines for slips of about ten pixels. */ readonly small?: boolean; readonly className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 18 24" className={cn("block", className)}>
      <rect x="0.5" y="0.5" width="17" height="23" fill={FILL[face]} stroke="#18164a" strokeOpacity={face === "faint" ? 0.55 : 0.5} strokeWidth={small ? 1.8 : 0.8} strokeDasharray={face === "faint" && !small ? "1.6 1.6" : undefined} />
      {face === "draft" && (
        <>
          <path d="M0.5 0.5h17v4.6H0.5z" fill="#2747b5" />
          <path d="M3 9h7" stroke="#121212" strokeOpacity="0.75" strokeWidth="1.3" />
          <path d="M3 13.4h12M3 17.8h10" stroke="#121212" strokeOpacity="0.34" strokeWidth="1.2" />
        </>
      )}
      {face === "right" && <path d="M4 12.5 7.6 16.5 14 8" fill="none" stroke="#2747b5" strokeWidth="2.4" />}
      {face === "wrong" && <path d="M5 8l8 8M13 8l-8 8" fill="none" stroke="#ffffff" strokeWidth="2.4" />}
      {face === "open" && <path d="M6 8.5C6 5 12.5 5 12.3 8.8c-.1 2-3.3 2.2-3.3 4.7M9 17v.6" fill="none" stroke="#121212" strokeWidth="2.2" />}
    </svg>
  );
}

/** A slip that turns over when its face changes. */
export function TurningSlip({ face, delay = 0, small, className }: { readonly face: SlipFace; readonly delay?: number; readonly small?: boolean; readonly className?: string }) {
  const [sides, setSides] = useState({ front: face, back: face, turn: 0 });
  const showsBack = sides.turn % 2 === 1;
  if ((showsBack ? sides.back : sides.front) !== face) {
    setSides(showsBack ? { ...sides, front: face, turn: sides.turn + 1 } : { ...sides, back: face, turn: sides.turn + 1 });
  }
  return (
    <span
      className={cn("relative block transform-3d transition-transform duration-500 ease-out motion-reduce:transition-none", className)}
      style={{ transform: `rotateY(${sides.turn * 180}deg)`, transitionDelay: `${delay}ms` }}
    >
      <Slip face={sides.front} small={small} className="absolute inset-0 size-full backface-hidden" />
      <Slip face={sides.back} small={small} className="absolute inset-0 size-full rotate-y-180 backface-hidden" />
    </span>
  );
}
