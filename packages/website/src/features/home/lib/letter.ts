import type { LetterKind } from "./home-copy";

/** The anchor of one reason to write, so other sections can preselect it. */
export function letterAnchor(kind: LetterKind): string {
  return `brief-${kind}`;
}
