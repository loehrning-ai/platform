import type { SceneId } from "../stage/scenes";
import type { Text } from "../program";

/**
 * A lesson is data: text in German and English, frames of the board and the
 * name of an exercise. Every lesson has the same four parts: story, exercise,
 * own firm, sources. One thought per picture, in one or two short sentences;
 * what only some readers need goes into `notes`. Text may hold **bold**, `code` and [links](/path).
 */

/** The learner guesses before the board shows the answer. */
export interface Guess {
  readonly id: string;
  readonly question: Text;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly start: number;
  readonly unit: Text;
  /** The unit for exactly one. */
  readonly one?: Text;
  readonly answer: number;
}

export interface StoryStep {
  /** Index of the picture in the scene. */
  readonly frame: number;
  readonly title: Text;
  readonly text: Text;
  /** What the picture shows, for people who cannot see it. */
  readonly alt: Text;
  readonly guess?: Guess;
  /** Compares the learner's guess with the answer. */
  readonly recall?: string;
  /** A slider for the frames that show the week as a film. */
  readonly film?: "today" | "prepared";
  /** Shows one of the 312 mails as a sheet, with the answer of a setup. */
  readonly mail?: { readonly id: string; readonly setup?: "haiku-liste" | "opus-liste" | "haiku-wissen" | "haiku-regeln" };
}

export interface Story {
  readonly scene: SceneId;
  readonly steps: readonly StoryStep[];
}

/** Something to do on the page, right after the story. */
export interface Exercise {
  readonly id: ActivityId;
  readonly heading: Text;
  readonly intro: Text;
}

/** A tool of the site that goes further. */
export interface ToolLink {
  readonly href: string;
  readonly text: Text;
  readonly label: Text;
}

/** What the learner does in their own firm, in at most four short steps. */
export interface OwnFirm {
  readonly heading: Text;
  readonly steps: readonly { readonly title: Text; readonly text: Text }[];
  readonly prompt?: { readonly label: Text; readonly text: Text };
}

export type ActivityId = "drei-bestellungen" | "alle-mails" | "eine-frage" | "freigabe" | "crm-bauen" | "budget" | "test-bauen" | "dein-plan";

/** What the learner writes down for their own firm. */
export interface PlanField {
  readonly id: string;
  readonly label: Text;
  readonly hint?: Text;
  readonly kind: "text" | "long" | "number";
  readonly unit?: Text;
  /** How Speichenhof filled it in. */
  readonly example: Text;
}

export interface Source {
  readonly title: string;
  readonly publisher: string;
  readonly href: string;
  /** What the lesson takes from it. */
  readonly note: Text;
}

export interface Lesson {
  readonly slug: string;
  readonly lead: Text;
  readonly story: Story;
  readonly exercise: Exercise;
  readonly tool?: ToolLink;
  readonly own: OwnFirm;
  readonly plan: readonly PlanField[];
  /** Limits and background, folded away together with the sources. */
  readonly notes?: readonly Text[];
  readonly sources: readonly Source[];
}
