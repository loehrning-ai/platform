"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { DemoIntroContent } from "@/features/workshops/demos/components/glas/intro";
import type { GlasTone } from "@/features/workshops/demos/lib/glas";

/** What the v4 page hands to the stage: the intro card's strings, already localized. */
export interface DemoV4Page {
  readonly intro: DemoIntroContent;
  /** The stage's glass tone, chosen statically from the workshop palette (glasToneFor). */
  readonly stageTone: GlasTone;
  /**
   * The finale of the last beat: the depicted Claude window with this demo's
   * recorded runs, drawn by the stage under the demo's own take-home. Null
   * when the demo draws its window itself (TAKEHOME_IN_STAGE) or has no
   * recording yet.
   */
  readonly claude?: ReactNode;
}

const DemoV4Context = createContext<DemoV4Page | null>(null);

export function DemoV4Provider({ value, children }: { readonly value: DemoV4Page; readonly children: ReactNode }) {
  return <DemoV4Context.Provider value={value}>{children}</DemoV4Context.Provider>;
}

export function useDemoV4Page(): DemoV4Page {
  const value = useContext(DemoV4Context);
  if (!value) throw new Error("DemoGlasStage runs on the v4 page only: set SHELL = \"v4\" in the demo's intro.ts");
  return value;
}
