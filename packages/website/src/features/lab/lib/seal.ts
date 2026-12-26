/**
 * A task's solution as it travels to the browser. It is not a secret: the
 * page only must not hold it in readable form, because an AI app with web
 * search could copy the answer from here. solutions.ts seals, the page opens.
 */

export interface LabCheck {
  readonly label: string;
  readonly why?: string;
}

export interface LabSource {
  readonly label: string;
  readonly href: string;
}

export interface LabSolution {
  readonly answer: string;
  /** What has to be right. Each point is something the prompt asks for. */
  readonly checks: readonly LabCheck[];
  /** For an answer that comes from outside the paper and can change. */
  readonly sources?: {
    /** ISO date of the day the answer was last compared with the sources. */
    readonly checkedOn: string;
    readonly links: readonly LabSource[];
  };
}

/** Base64 of the solution's JSON. */
export function sealSolution(solution: LabSolution): string {
  const bytes = new TextEncoder().encode(JSON.stringify(solution));
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

export function openSolution(sealed: string): LabSolution {
  const bytes = Uint8Array.from(atob(sealed), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)) as LabSolution;
}
