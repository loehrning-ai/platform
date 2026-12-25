import { workshopText } from "@/features/workshops/components/workshop-copy";
import type { Locale } from "@/lib/i18n/locale";
import type { Workshop } from "@/features/workshops/catalog/workshops";

/**
 * The words around a workshop kit page that do not change from workshop to
 * workshop. What is specific to a kit (steps, rules, contents) lives in the
 * workshop's own `kit` block (src/features/workshops/catalog/workshop-kit.ts).
 */
export interface KitPageCopy {
  readonly metaTitleSuffix: string;
  readonly home: string;
  readonly backToWorkshop: string;
  readonly backAria: (workshopTitle: string) => string;
  readonly downloadAction: string;
  readonly free: string;
  readonly insideHeading: string;
  readonly homeHeading: string;
  /** The first two steps of every kit without its own setup list. */
  readonly unzip: (fileName: string) => string;
  readonly openStart: (name: string) => string;
  readonly inLabel: string;
  readonly actionLabel: string;
  readonly claudeLabel: string;
  readonly outLabel: string;
  readonly resultLabel: string;
  readonly fileLabel: string;
}

export const KIT_PAGE_COPY: Readonly<Record<Locale, KitPageCopy>> = {
  de: {
    metaTitleSuffix: "Kit",
    home: "Start",
    backToWorkshop: "Zum Workshop",
    backAria: (title) => `Zurück zum Workshop ${title}`,
    downloadAction: "Kit herunterladen",
    free: "Kostenlos, ohne Anmeldung.",
    insideHeading: "Das ist drin",
    homeHeading: "So geht es zu Hause",
    unzip: (fileName) => `Lade ${fileName} herunter und entpacke die Datei.`,
    openStart: (name) => `Öffne zuerst ${name}. Dort steht, in welcher Reihenfolge du weitermachst.`,
    inLabel: "Du nimmst",
    actionLabel: "Das passiert",
    claudeLabel: "Claude",
    outLabel: "Du bekommst",
    resultLabel: "Ergebnis",
    fileLabel: "Datei",
  },
  en: {
    metaTitleSuffix: "Kit",
    home: "Home",
    backToWorkshop: "To the workshop",
    backAria: (title) => `Back to the workshop ${title}`,
    downloadAction: "Download the kit",
    free: "Free, no sign-up.",
    insideHeading: "What is inside",
    homeHeading: "How to use it at home",
    unzip: (fileName) => `Download ${fileName} and unzip it.`,
    openStart: (name) => `Open ${name} first. It tells you the order of the next steps.`,
    inLabel: "You take",
    actionLabel: "What happens",
    claudeLabel: "Claude",
    outLabel: "You get",
    resultLabel: "Result",
    fileLabel: "File",
  },
};

/** The first sentences of a kit page, also its description for search engines. */
export function kitLead(workshop: Workshop, locale: Locale): string {
  return workshopText(workshop, locale).kitLead ?? workshop.kit?.lead ?? workshop.summary;
}
