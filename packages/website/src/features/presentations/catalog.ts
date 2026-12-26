import { DECK } from "@/features/courses/ai-native-firma/program";

import { SLIDES } from "./ai-native-firma/slides";

/** For lists on other pages. */
export const PRESENTATIONS = [
  { slug: "ai-native-firma", href: DECK.href, title: DECK.title, text: DECK.summary, slides: SLIDES.length },
] as const;
