/**
 * Ready examples from Speichenhof GmbH, the invented bike parts wholesaler of
 * this site. Every number is invented too. The plan of an example is the one
 * many firms would try first, so it may well have a flaw that the simulation
 * shows: the pile that moves to the person who approves, or checking that
 * costs as much as the work itself.
 */
import type { Locale } from "@/lib/i18n/locale";
import { DEFAULTS, defaultCheckMinutes, type Person, type Step, type StepMode, type Workflow } from "./model";

export const PRESET_IDS = ["angebot", "rechnung", "reklamation", "posteingang"] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export function isPresetId(value: unknown): value is PresetId {
  return typeof value === "string" && (PRESET_IDS as readonly string[]).includes(value);
}

type Words = readonly [de: string, en: string];

interface PresetStep {
  readonly name: Words;
  readonly who: string;
  /** Who checks the AI's result, when it is somebody else. */
  readonly checker?: string;
  readonly minutes: number;
  readonly mode: StepMode;
  readonly check?: number;
  readonly error?: number;
  readonly good: Words;
}

interface Preset {
  readonly name: Words;
  readonly casesPerWeek: number;
  readonly people: readonly Person[];
  readonly steps: readonly PresetStep[];
}

const PRESETS: Readonly<Record<PresetId, Preset>> = {
  angebot: {
    name: ["Angebot schreiben", "Writing an offer"],
    casesPerWeek: 45,
    people: [
      { name: "Mehmet", hoursPerDay: 6.5 },
      { name: "Jana", hoursPerDay: 1 },
    ],
    steps: [
      {
        name: ["Anfrage lesen", "Read the request"], who: "Mehmet", minutes: 6, mode: "alone", error: 0.05,
        good: ["Menge, Artikel und Liefertermin stehen genau so in der Mail.", "Quantity, item and delivery date match the email exactly."],
      },
      {
        name: ["Artikel suchen", "Find the items"], who: "Mehmet", minutes: 12, mode: "approve", check: 3, error: 0.12,
        good: ["Jede Artikelnummer gibt es im Katalog, und das Maß passt.", "Every item number exists in the catalogue and the size fits."],
      },
      {
        name: ["Preis berechnen", "Work out the price"], who: "Mehmet", minutes: 5, mode: "rule",
        good: ["Preisliste und Rabattstaffel des Kunden sind angewendet.", "The customer's price list and discount tier are applied."],
      },
      {
        name: ["Angebot schreiben", "Write the offer"], who: "Mehmet", checker: "Jana", minutes: 14, mode: "approve", check: 6, error: 0.1,
        good: ["Alle Positionen, Preise und der Termin stimmen mit den Schritten davor überein.", "All items, prices and the date match the earlier steps."],
      },
    ],
  },
  rechnung: {
    name: ["Rechnung prüfen", "Checking an invoice"],
    casesPerWeek: 110,
    people: [
      { name: "Ines", hoursPerDay: 4.5 },
      { name: "Petra", hoursPerDay: 1 },
    ],
    steps: [
      {
        name: ["Rechnung abtippen", "Type in the invoice"], who: "Ines", minutes: 4, mode: "approve", check: 2, error: 0.08,
        good: ["Rechnungsnummer, Datum, Positionen und Summe stehen so auf der Rechnung.", "Invoice number, date, items and total match the invoice."],
      },
      {
        name: ["Mit Lieferschein abgleichen", "Compare with the delivery note"], who: "Ines", minutes: 5, mode: "rule",
        good: ["Jede Menge auf der Rechnung ist auch geliefert worden.", "Every quantity on the invoice was delivered."],
      },
      {
        name: ["Zahlung freigeben", "Approve the payment"], who: "Petra", minutes: 2, mode: "person",
        good: ["Petra kennt die Bestellung und den Betrag.", "Petra knows the order and the amount."],
      },
      {
        name: ["Buchen", "Post it"], who: "Ines", minutes: 2, mode: "sample", check: 1, error: 0.04,
        good: ["Konto und Kostenstelle passen zum Lieferanten.", "Account and cost centre fit the supplier."],
      },
    ],
  },
  reklamation: {
    name: ["Reklamation beantworten", "Answering a complaint"],
    casesPerWeek: 28,
    people: [
      { name: "Tom", hoursPerDay: 3.5 },
      { name: "Kofi", hoursPerDay: 1 },
    ],
    steps: [
      {
        name: ["Meldung einordnen", "Sort the complaint"], who: "Tom", minutes: 5, mode: "alone", error: 0.08,
        good: ["Defekt, Falschlieferung oder Transportschaden, nichts anderes.", "Defect, wrong delivery or transport damage, nothing else."],
      },
      {
        name: ["Bestellung und Foto ansehen", "Look at the order and photo"], who: "Tom", minutes: 9, mode: "person",
        good: ["Tom hat das Foto gesehen.", "Tom has seen the photo."],
      },
      {
        name: ["Ersatz oder Gutschrift", "Replacement or credit"], who: "Tom", minutes: 5, mode: "person",
        good: ["Die Entscheidung trifft Tom selbst.", "Tom makes this decision himself."],
      },
      {
        name: ["Antwort schreiben", "Write the reply"], who: "Tom", minutes: 12, mode: "approve", check: 3, error: 0.1,
        good: ["Die Antwort nennt Toms Entscheidung und verspricht nichts darüber hinaus.", "The reply states Tom's decision and promises nothing more."],
      },
      {
        name: ["Rücksendung anlegen", "Set up the return"], who: "Kofi", minutes: 6, mode: "rule",
        good: ["Adresse und Artikel stammen aus der Bestellung.", "Address and items come from the order."],
      },
    ],
  },
  posteingang: {
    name: ["Posteingang sortieren", "Sorting the inbox"],
    casesPerWeek: 260,
    people: [{ name: "Mehmet", hoursPerDay: 2.5 }],
    steps: [
      {
        name: ["Mail zuordnen", "Assign the email"], who: "Mehmet", minutes: 1.5, mode: "approve", check: 1.25, error: 0.1,
        good: ["Die Mail landet bei der Person, die sie beantworten kann.", "The email reaches the person who can answer it."],
      },
      {
        name: ["Eilige Fälle markieren", "Mark urgent cases"], who: "Mehmet", minutes: 1, mode: "approve", check: 1, error: 0.1,
        good: ["Eilig ist nur, was heute noch jemand braucht.", "Urgent means that somebody needs it today."],
      },
    ],
  },
};

export function presetName(id: PresetId, locale: Locale): string {
  return PRESETS[id].name[locale === "de" ? 0 : 1];
}

/** The example as a workflow with the plan many firms would try first. */
export function presetWorkflow(id: PresetId, locale: Locale): Workflow {
  const word = locale === "de" ? 0 : 1;
  const preset = PRESETS[id];
  return {
    name: preset.name[word],
    casesPerWeek: preset.casesPerWeek,
    people: preset.people,
    steps: preset.steps.map(
      (step, i): Step => ({
        id: `${id}-${i + 1}`,
        name: step.name[word],
        who: step.who,
        checker: step.checker ?? step.who,
        minutes: step.minutes,
        mode: step.mode,
        checkMinutes: step.check ?? defaultCheckMinutes(step.minutes),
        aiErrorRate: step.error ?? DEFAULTS.aiErrorRate,
        goodWhen: step.good[word],
      }),
    ),
    personErrorRate: DEFAULTS.personErrorRate,
    catchRate: DEFAULTS.catchRate,
    sampleShare: DEFAULTS.sampleShare,
  };
}
