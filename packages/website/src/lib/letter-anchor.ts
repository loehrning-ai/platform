/** The reasons to write that the homepage's letter section offers. */
export type LetterKind = "task" | "workshop" | "advice" | "app";

/** The anchor of one reason, so that other pages can open it preselected. */
export function letterAnchor(kind: LetterKind): string {
  return `brief-${kind}`;
}
