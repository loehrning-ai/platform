/**
 * The "Lernziel" block of each workshop page: the one sentence the workshop
 * teaches and the three-line card that carries it into your own Claude.
 * Workshops 03 to 06 take both from their demo's copy, so the page, the demo
 * and the skill say the same words (workshop-objectives.test.ts holds them in
 * lockstep); Workshops 01 and 02 take them from their kit's start file and
 * their skill.
 */
import type { Locale } from "@/lib/i18n/locale";
import { COPY as OFFERS } from "@/features/workshops/angebote-mit-ki-vergleichen/case/copy";
import { COPY as AUDIT } from "@/features/workshops/audit-vorbereitung-mit-ki/case/copy";
import { TEST_ORDER } from "@/features/workshops/audit-vorbereitung-mit-ki/case/evidence";
import { COPY as ESG } from "@/features/workshops/esg-berichte-mit-ki/case/copy";
import { DE as READINESS_DE } from "@/features/workshops/datenbereitschaft-fuer-ki/case/copy-de";
import { EN as READINESS_EN } from "@/features/workshops/datenbereitschaft-fuer-ki/case/copy-en";

export interface WorkshopObjective {
  readonly label: string;
  readonly objective: string;
  /** The card, as three lines, in the order the workshop teaches them. */
  readonly card: readonly [string, string, string];
  /** Where the card lives in the kit or the demo. */
  readonly cardSource: string;
  /** A sister workshop that teaches the same card on another case (unlocalized path). */
  readonly related?: { readonly href: string; readonly label: string };
}

/**
 * Workshops 04 and 05 use the same four checks (Zitat, Zeitraum, Umfang, Freigabe; the W04 kit's
 * nachweisprobe.md says so in its first lines): each page points to the other.
 */
const SAME_CHECKS: Record<"esg" | "audit", Record<Locale, { readonly href: string; readonly label: string }>> = {
  esg: {
    de: { href: "/workshops/audit-vorbereitung-mit-ki", label: "Dieselben vier Prüfungen an einem Audit: Workshop 05" },
    en: { href: "/workshops/audit-vorbereitung-mit-ki", label: "The same four checks in an audit: Workshop 05" },
  },
  audit: {
    de: { href: "/workshops/esg-berichte-mit-ki", label: "Dieselben vier Prüfungen an ESG-Antworten: Workshop 04" },
    en: { href: "/workshops/esg-berichte-mit-ki", label: "The same four checks on ESG answers: Workshop 04" },
  },
};

const LABEL: Record<Locale, string> = { de: "Lernziel", en: "Objective" };

function audit(locale: Locale): WorkshopObjective {
  const copy = AUDIT[locale];
  return {
    label: LABEL[locale],
    objective: copy.objective,
    card: [TEST_ORDER.map((test) => copy.test[test]).join(" · "), copy.tool.status, copy.tool.rule],
    cardSource: copy.toolSource,
    related: SAME_CHECKS.audit[locale],
  };
}

function esg(locale: Locale): WorkshopObjective {
  const copy = ESG[locale];
  // Status names in capitals, as on the kit's card (nachweisprobe.md: BELEGT, SCHWACH, LÜCKE), the deck and Workshop 05's card.
  const statuses = copy.regel.statuses
    .map(([key, text]) => `${copy.statuses[key as keyof typeof copy.statuses].toLocaleUpperCase(locale)}: ${text.replace(/\.$/, "")}`)
    .join(". ");
  return {
    label: LABEL[locale],
    objective: copy.regel.objective,
    card: [copy.regel.checks.map(([word]) => word).join(" · "), `${statuses}.`, copy.regel.weakest],
    cardSource: copy.regel.caption,
    related: SAME_CHECKS.esg[locale],
  };
}

/** Workshop 06: the demo's promise and the field card's three lines (karten/feldkarte.md, the method beat). */
function offers(locale: Locale): WorkshopObjective {
  const copy = OFFERS[locale];
  const [basis, bring, decide] = copy.methode.lines;
  if (!basis || !bring || !decide) throw new Error("Workshop 06: the method beat needs three lines");
  return {
    label: LABEL[locale],
    objective: copy.objective,
    card: [basis, bring, decide],
    cardSource: locale === "de" ? "Im Kit: karten/feldkarte.md" : "In the kit: karten/feldkarte.md",
  };
}

const READINESS = { de: READINESS_DE, en: READINESS_EN } as const;

const OBJECTIVES: Readonly<Record<string, Readonly<Record<Locale, WorkshopObjective>>>> = {
  "ki-prognosen-einschaetzen": {
    de: {
      label: LABEL.de,
      objective: "Du prüfst eine Wochenprognose an ihren eigenen alten Fehlern, bevor danach geplant wird.",
      card: [
        "Messlatte: Sind die Fehler kleiner als die von „wie letzte Woche“?",
        "Spanne und Planzahl: Lag das Ist so oft in der 80-%-Spanne, wie sie verspricht, und welche Menge folgt aus den Kosten?",
        "Regel: Welche Woche läuft die Prognose allein, welche entscheidet eine Person?",
      ],
      cardSource: "Im Kit: pruefregel.md",
    },
    en: {
      label: LABEL.en,
      objective: "You check a weekly forecast against its own past errors before anyone plans with it.",
      card: [
        "Baseline: are the errors smaller than those of “same as last week”?",
        "Range and planning number: did the actual land inside the 80 % range as often as it promises, and what quantity follows from the costs?",
        "Rule: in which week does the forecast run alone, and in which does a person decide?",
      ],
      cardSource: "In the kit: release-rule.md",
    },
  },
  "geschaeftsberichte-mit-ki-lesen": {
    de: {
      label: LABEL.de,
      objective:
        "Eine Kennzahl bedeutet nur, was ihr Steckbrief sagt. Du legst Zähler, Nenner und Zeitraum fest, verfolgst eine Zahl bis zu ihren Zeilen und entscheidest erst dann.",
      card: [
        "Zitieren, dann rechnen: jede Zahl mit ihrer Stelle im Material.",
        "Steckbrief je Kennzahl: Zähler, Nenner, Zeitraum, Quelle, Grenze.",
        "Gegenprobe: Dreht eine andere Definition die Richtung, stehen beide nebeneinander.",
      ],
      cardSource: "Im Kit: der Skill kennzahlen-steckbrief",
    },
    en: {
      label: LABEL.en,
      objective:
        "A metric means only what its card says. You pin down numerator, denominator and period, trace one figure to its rows, and only then decide.",
      card: [
        "Quote, then compute: every figure with its place in the material.",
        "A card per metric: numerator, denominator, period, source, limit.",
        "Cross-check: if another definition flips the direction, both stand side by side.",
      ],
      cardSource: "In the kit: the kennzahlen-steckbrief skill",
    },
  },
  "datenbereitschaft-fuer-ki": {
    de: {
      label: LABEL.de,
      objective: READINESS.de.takehome.objective,
      card: [
        "Frage und Sicht: Zeitraum, Art der Zahl und Einheit stehen fest, gerechnet wird nur aus der freigegebenen Sicht.",
        "Art und wer zählt: einen Stand nie über die Zeit addieren, eine Quote aus Zähler und Nenner neu rechnen.",
        "Sperre und Test: Was unter „Nie zeigen“ steht, wird abgelehnt; jede Zahl endet mit ihrer Herkunft.",
      ],
      cardSource: "Im Kit: der Skill kennzahl-fragekarte",
    },
    en: {
      label: LABEL.en,
      objective: READINESS.en.takehome.objective,
      card: [
        "Question and view: period, kind of number and unit are fixed, and only the approved view is used.",
        "Kind and who counts: never add a level over time; recompute a rate from numerator and denominator.",
        "Never show and test: what is listed under never show is refused; every number ends with its trace.",
      ],
      cardSource: "In the kit: the kennzahl-fragekarte skill",
    },
  },
  "esg-berichte-mit-ki": { de: esg("de"), en: esg("en") },
  "audit-vorbereitung-mit-ki": { de: audit("de"), en: audit("en") },
  "angebote-mit-ki-vergleichen": { de: offers("de"), en: offers("en") },
};

export function workshopObjective(slug: string, locale: Locale): WorkshopObjective | undefined {
  return OBJECTIVES[slug]?.[locale];
}

export const WORKSHOP_OBJECTIVE_SLUGS: readonly string[] = Object.keys(OBJECTIVES);
