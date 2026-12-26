import type { ComponentType } from "react";

import type { Locale } from "@/lib/i18n/locale";

import type { ActivityId } from "../lessons/types";
import { AlleMails } from "./alle-mails";
import { Budget } from "./budget";
import { CrmBauen } from "./crm-bauen";
import { DeinPlan } from "./dein-plan";
import { DreiBestellungen } from "./drei-bestellungen";
import { EineFrage } from "./eine-frage";
import { Freigabe } from "./freigabe";
import { TestBauen } from "./test-bauen";

const ACTIVITIES: Record<ActivityId, ComponentType<{ readonly locale: Locale }>> = {
  "drei-bestellungen": DreiBestellungen,
  "alle-mails": AlleMails,
  "eine-frage": EineFrage,
  freigabe: Freigabe,
  "crm-bauen": CrmBauen,
  budget: Budget,
  "test-bauen": TestBauen,
  "dein-plan": DeinPlan,
};

/** The exercise of a lesson. */
export function Activity({ id, locale }: { readonly id: ActivityId; readonly locale: Locale }) {
  const Exercise = ACTIVITIES[id];
  return <Exercise locale={locale} />;
}
