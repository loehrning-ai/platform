import { WORKSHOP_PAGE_COPY } from "@/features/workshops/components/workshop-copy";
import type { Locale } from "@/lib/i18n/locale";
import { workshopStage } from "@/features/workshops/catalog/workshop-stage";
import type { Workshop, WorkshopMaterial } from "@/features/workshops/catalog/workshops";

export interface MaterialAction {
  readonly kind: "slides" | "lab" | "demo" | "kit" | "case";
  readonly material: WorkshopMaterial;
  /** What the link does, the same words in the band and in the material list. */
  readonly label: string;
  /** Set for a kit with a page that explains it. */
  readonly kitPageHref?: string;
}

/**
 * Everything a workshop hands out, in the order to use it: the slides, the
 * demo and the kit. A workshop without slides starts with its kit, and its
 * labs come last.
 */
export function materialActions(workshop: Workshop, locale: Locale): readonly MaterialAction[] {
  const page = WORKSHOP_PAGE_COPY[locale].detail;
  const { a, b } = workshopStage(workshop, locale);
  const demo = workshop.materials.find((material) => material.role === "demo");
  const first: MaterialAction | undefined = a && {
    kind: a.kind,
    material: a.material,
    label: page.stage[a.kind],
  };
  const second: MaterialAction | undefined = b && {
    kind: b.kind,
    material: b.material,
    label: page.stage[b.kind],
    ...(b.kitPageHref ? { kitPageHref: b.kitPageHref } : {}),
  };
  const practice: MaterialAction | undefined = demo && {
    kind: "demo",
    material: demo,
    label: page.demoAction,
  };
  return (a?.kind === "slides" ? [first, practice, second] : [second, practice, first]).filter(
    (action) => action !== undefined,
  );
}
