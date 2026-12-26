import type { Band } from "@/features/courses/ai-native-firma/stage/bands";
import type { Locale } from "@/lib/i18n/locale";

export type Text = Readonly<Record<Locale, string>>;

export interface Source {
  readonly title: string;
  readonly href: string;
  readonly note: Text;
}

/** A line of a list on a slide. Each one has its own picture. */
export interface Choice {
  readonly title: Text;
  readonly text: Text;
}

/** An empty line that the people in the room fill in. */
export interface Blank {
  /** Name of the answer in the reader's browser, shared with the course plan. */
  readonly key: string;
  readonly label: Text;
}

export interface Slide {
  readonly id: string;
  readonly band: Band;
  /** Pictures of the scene. With more than one, "next" goes through them first. */
  readonly frames: readonly number[];
  readonly title: Text;
  readonly line?: Text;
  readonly choices?: readonly Choice[];
  readonly blanks?: readonly Blank[];
  readonly link?: { readonly href: string; readonly label: Text };
  /** Says what the picture shows, for people who cannot see it. */
  readonly alt: Text;
  /** What to say, in paragraphs. */
  readonly notes: readonly Text[];
  /** A question to the room. */
  readonly ask?: Text;
  readonly sources?: readonly Source[];
}
