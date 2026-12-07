import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  WORKSHOPS,
  WORKSHOPS_BY_LOCALE,
  getWorkshopBySlug,
  getWorkshopSlugs,
  getWorkshops,
  primaryWorkshopMaterial,
  workshopAgendaMinutes,
  type WorkshopMaterial,
} from "./workshops";


/** Kits published in German as well: German edition -> the English one it mirrors. */
const GERMAN_KIT_EDITIONS: Readonly<Record<string, string>> = {
  "/workshops/ki-prognosen-einschaetzen/prognose-pruefen-kit.zip": "/workshops/ki-prognosen-einschaetzen/forecast-check.zip",
  "/workshops/geschaeftsberichte-mit-ki-lesen/northwind-analyst-kit-de.zip":
    "/workshops/geschaeftsberichte-mit-ki-lesen/northwind-analyst-kit.zip",
  "/workshops/esg-berichte-mit-ki/crvena-zemja-nachweisprobe.zip": "/workshops/esg-berichte-mit-ki/crvena-zemja-esg-kit.zip",
  "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit-de.zip": "/workshops/audit-vorbereitung-mit-ki/gradba-audit-kit.zip",
  "/workshops/ursachen-mit-ki-finden/sivec-rca-kit-de.zip": "/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip",
  "/workshops/apps-mit-claude-ausliefern/birkenhof-ship-kit-de.zip": "/workshops/apps-mit-claude-ausliefern/birkenhof-ship-kit.zip",
  "/workshops/betrieb-kosten-stilllegung/birkenhof-close-kit-de.zip": "/workshops/betrieb-kosten-stilllegung/birkenhof-close-kit.zip",
};

/** Kits that carry both languages in one zip: the material is labelled in the page's language. */
const BILINGUAL_KITS: ReadonlySet<string> = new Set(["/workshops/datenbereitschaft-fuer-ki/data-readiness-kit.zip"]);

/**
 * A deck published in two editions: the German page links slides.html (German),
 * the English page en/slides.html (English), built from one copy source.
 */
const DECK_EDITIONS: ReadonlySet<string> = new Set(["audit-vorbereitung-mit-ki", "ursachen-mit-ki-finden", "apps-mit-claude-ausliefern", "betrieb-kosten-stilllegung"]);
const isDeckEdition = (slug: string, material: WorkshopMaterial) => material.role === "deck" && DECK_EDITIONS.has(slug);

/**
 * Workshops whose deck and kit exist in German only (Workshop 06: German paperwork, a German case). The
 * English page describes them in English and labels them German, so nobody expects an English file.
 */
const GERMAN_ONLY: ReadonlySet<string> = new Set(["angebote-mit-ki-vergleichen"]);

describe("workshops catalog", () => {
  it("is non-empty", () => {
    expect(WORKSHOPS.length).toBeGreaterThan(0);
  });

  it("has unique slugs", () => {
    const slugs = WORKSHOPS.map((workshop) => workshop.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has all required string fields non-empty for every workshop", () => {
    for (const workshop of WORKSHOPS) {
      expect(
        workshop.slug.trim().length,
        `${workshop.slug}.slug`,
      ).toBeGreaterThan(0);
      expect(
        workshop.title.trim().length,
        `${workshop.slug}.title`,
      ).toBeGreaterThan(0);
      expect(
        workshop.eyebrow.trim().length,
        `${workshop.slug}.eyebrow`,
      ).toBeGreaterThan(0);
      expect(
        workshop.description.trim().length,
        `${workshop.slug}.description`,
      ).toBeGreaterThan(0);
      expect(
        workshop.format.trim().length,
        `${workshop.slug}.format`,
      ).toBeGreaterThan(0);
      expect(
        workshop.duration.trim().length,
        `${workshop.slug}.duration`,
      ).toBeGreaterThan(0);
      expect(
        workshop.accessNote.trim().length,
        `${workshop.slug}.accessNote`,
      ).toBeGreaterThan(0);
      expect(
        workshop.summary.trim().length,
        `${workshop.slug}.summary`,
      ).toBeGreaterThan(0);
    }
  });

  it("keeps every card summary short enough for a card and a meta description", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        expect(
          workshop.summary.length,
          `${locale}/${workshop.slug}.summary is too long for the card`,
        ).toBeLessThanOrEqual(160);
      }
    }
  });

  it("numbers workshops from data and follows one naming pattern in both locales", () => {
    const formats = {
      de: ["Selbstlern-Kit", "Selbstlern-Kit", "Live-Workshop mit Deck", "Live-Workshop mit Deck", "Live-Workshop mit Deck", "Live-Workshop mit Deck", "Live-Workshop mit Deck", "Live-Workshop mit Deck", "Live-Workshop mit Deck"],
      en: ["Self-study kit", "Self-study kit", "Live workshop with deck", "Live workshop with deck", "Live workshop with deck", "Live workshop with deck", "Live workshop with deck", "Live workshop with deck", "Live workshop with deck"],
    } as const;
    for (const locale of ["de", "en"] as const) {
      const workshops = getWorkshops(locale);
      expect(workshops.map(({ number }) => number)).toEqual(["01", "02", "03", "04", "05", "06", "07", "08", "09"]);
      for (const [index, workshop] of workshops.entries()) {
        expect(workshop.eyebrow).toBe(
          `Workshop ${workshop.number} · ${workshop.topic}`,
        );
        // The catalogue label rounds nothing: it is the live length, or the self-study length.
        const minutes = workshop.minutesLive ?? workshop.minutesSelfStudy;
        expect(workshop.duration).toBe(
          locale === "de" ? `~${minutes} Minuten` : `~${minutes} minutes`,
        );
        expect(workshop.format).toBe(formats[locale][index]);
        expect(workshop.outcome.trim().length).toBeGreaterThan(0);
        expect(workshop.accessNote.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(2);
        for (const material of workshop.materials) {
          expect(material.label).not.toMatch(/\(|\)|Englisch|English|öffnen|\bOpen\b/);
          if (material.kind !== "html") {
            expect(material.label).toMatch(new RegExp(`\\.${material.kind}$`));
          }
        }
      }
    }
    expect(getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen", "de")?.eyebrow).toBe(
      "Workshop 02 · Geschäftsberichte",
    );
    expect(
      getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen", "de")?.materials[0]?.label,
    ).toBe("Deck · 15 Folien");
    expect(
      getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen", "en")?.materials[0]?.label,
    ).toBe("Deck · 15 slides");
  });

  it("gives every real-world second case a source and a decision", () => {
    for (const workshop of WORKSHOPS) {
      const realWorld = workshop.realWorldCase;
      if (!realWorld) continue;
      expect(
        realWorld.companyName.trim().length,
        `${workshop.slug}.realWorldCase`,
      ).toBeGreaterThan(0);
      expect(
        realWorld.source.trim().length,
        `${workshop.slug}.realWorldCase.source`,
      ).toBeGreaterThan(0);
      expect(realWorld.decisionQuestion.trim().length).toBeGreaterThan(0);
      expect(realWorld.metrics.length).toBeGreaterThan(0);
    }
  });

  it("has at least one audience entry per workshop, all non-empty", () => {
    for (const workshop of WORKSHOPS) {
      expect(
        workshop.audience.length,
        `${workshop.slug}.audience`,
      ).toBeGreaterThan(0);
      for (const line of workshop.audience) {
        expect(
          line.trim().length,
          `${workshop.slug}.audience item`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("has five to seven non-empty build-flow steps per workshop", () => {
    for (const workshop of WORKSHOPS) {
      expect(
        workshop.steps.length,
        `${workshop.slug}.steps`,
      ).toBeGreaterThanOrEqual(5);
      expect(
        workshop.steps.length,
        `${workshop.slug}.steps`,
      ).toBeLessThanOrEqual(7);
      for (const step of workshop.steps) {
        expect(step.n.trim().length, `${workshop.slug} step.n`).toBeGreaterThan(
          0,
        );
        expect(
          step.title.trim().length,
          `${workshop.slug} step.title`,
        ).toBeGreaterThan(0);
        expect(
          step.description.trim().length,
          `${workshop.slug} step.description`,
        ).toBeGreaterThan(0);
        expect(
          step.tool.trim().length,
          `${workshop.slug} step.tool`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("states plainly whether each case study is fictional, with non-empty narrative and metrics", () => {
    for (const workshop of WORKSHOPS) {
      const { caseStudy } = workshop;
      expect(
        typeof caseStudy.isFictional,
        `${workshop.slug}.caseStudy.isFictional`,
      ).toBe("boolean");
      expect(caseStudy.companyName.trim().length).toBeGreaterThan(0);
      expect(caseStudy.narrative.trim().length).toBeGreaterThan(0);
      expect(caseStudy.decisionQuestion.trim().length).toBeGreaterThan(0);
      expect(caseStudy.metrics.length).toBeGreaterThan(0);
      expect(caseStudy.dataLimitations.length).toBeGreaterThan(0);
      for (const metric of caseStudy.metrics) {
        expect(metric.label.trim().length).toBeGreaterThan(0);
        expect(metric.value.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("references materials that exist as real files under public/workshops/<slug>/", () => {
    for (const workshop of WORKSHOPS) {
      expect(
        workshop.materials.length,
        `${workshop.slug}.materials`,
      ).toBeGreaterThan(0);
      for (const material of workshop.materials) {
        // The practice demo is a page of this site, not a published file.
        if (material.role === "demo") {
          expect(material.href).toBe(`/demos/${workshop.slug}?source=workshop`);
          continue;
        }
        expect(material.href.startsWith(`/workshops/${workshop.slug}/`), material.href).toBe(true);
        // An in-page fragment (#section) addresses part of an existing file.
        const relativePath = material.href.replace(/^\//, "").split("#")[0];
        const filePath = resolve(process.cwd(), "public", relativePath);
        expect(existsSync(filePath), `missing file for ${material.href}`).toBe(
          true,
        );
        expect(["de", "en"]).toContain(material.language);
      }
    }
  });

  it("keeps German and English catalogs structurally aligned", () => {
    const german = WORKSHOPS_BY_LOCALE.de;
    const english = WORKSHOPS_BY_LOCALE.en;

    expect(english.map(({ slug }) => slug)).toEqual(
      german.map(({ slug }) => slug),
    );
    for (const germanWorkshop of german) {
      const englishWorkshop = getWorkshopBySlug(germanWorkshop.slug, "en");
      expect(englishWorkshop).toBeDefined();
      expect(englishWorkshop?.title).not.toBe(germanWorkshop.title);
      expect(englishWorkshop?.steps.map(({ n }) => n)).toEqual(
        germanWorkshop.steps.map(({ n }) => n),
      );
      // The demo material is the same page in each locale: /en/demos/<slug>
      // in English, in the page's own language. A kit with a German edition
      // is the same material as its English one. A deck published in both
      // languages is the same deck in the page's language: its English
      // edition lives under en/slides.html.
      const materialShape = (material: WorkshopMaterial) => {
        const { href, kind, language, role, phase, minutes, optional, primary } = material;
        const edition = isDeckEdition(germanWorkshop.slug, material);
        return {
          href:
            role === "demo"
              ? href.replace(/^\/en\//, "/")
              : edition
                ? href.replace(/\/en\/slides\.html$/, "/slides.html")
                : (GERMAN_KIT_EDITIONS[href] ?? href.replace(/\/en\/slides\.html$/, "/slides.html")),
          kind,
          language:
            role === "demo" ||
            edition ||
            BILINGUAL_KITS.has(href) ||
            (role === "deck" && (language !== "en" || href.endsWith("/en/slides.html")))
              ? "page"
              : href in GERMAN_KIT_EDITIONS
                ? "en"
                : language,
          role,
          phase,
          minutes,
          optional,
          primary,
        };
      };
      expect(englishWorkshop?.materials.map(materialShape)).toEqual(
        germanWorkshop.materials.map(materialShape),
      );
      expect(
        englishWorkshop?.agenda.map(({ minutes, mode, activity, optional }) => ({
          minutes,
          mode,
          activity,
          optional,
        })),
      ).toEqual(
        germanWorkshop.agenda.map(({ minutes, mode, activity, optional }) => ({
          minutes,
          mode,
          activity,
          optional,
        })),
      );
      expect(englishWorkshop?.outcomes).toHaveLength(
        germanWorkshop.outcomes.length,
      );
      expect(englishWorkshop?.minutesLive).toBe(germanWorkshop.minutesLive);
      expect(englishWorkshop?.minutesSelfStudy).toBe(
        germanWorkshop.minutesSelfStudy,
      );
      expect(englishWorkshop?.agendaSource).toBe(germanWorkshop.agendaSource);
      expect({ ...englishWorkshop?.provenance, note: "" }).toEqual({
        ...germanWorkshop.provenance,
        note: "",
      });
      expect(
        englishWorkshop?.caseStudy.metrics.map(({ value }) => value),
      ).toHaveLength(germanWorkshop.caseStudy.metrics.length);
      expect(englishWorkshop?.caseStudy.dataLimitations).toHaveLength(
        germanWorkshop.caseStudy.dataLimitations.length,
      );
      expect(Boolean(englishWorkshop?.realWorldCase)).toBe(
        Boolean(germanWorkshop.realWorldCase),
      );
    }
  });

  it("states that every currently published material is English, apart from the German-only workshop", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        for (const material of workshop.materials) {
          // The practice demo is a page in the reader's language, and so is a deck with editions.
          if (material.role === "demo" || isDeckEdition(workshop.slug, material)) {
            expect(material.language).toBe(locale);
            continue;
          }
          // A kit with both languages in one zip is labelled in the page's language.
          if (BILINGUAL_KITS.has(material.href)) {
            expect(material.language, material.href).toBe(locale);
            continue;
          }
          // A kit with a German edition offers it on the German page only.
          if (material.href in GERMAN_KIT_EDITIONS) {
            expect(locale).toBe("de");
            expect(material.language).toBe("de");
            continue;
          }
          // A workshop published in German only says so on both pages.
          if (GERMAN_ONLY.has(workshop.slug)) {
            expect(material.language, `${locale}/${workshop.slug}/${material.href}`).toBe("de");
            continue;
          }
          // A deck with a German edition links it on the German page.
          if (material.role === "deck" && material.language === locale) continue;
          expect(
            material.language,
            `${locale}/${workshop.slug}/${material.href}`,
          ).toBe("en");
        }
      }
    }
  });

  it("does not claim that selecting workshop files prevents provider transfer", () => {
    const serialized = JSON.stringify(WORKSHOPS_BY_LOCALE);
    expect(serialized).not.toMatch(
      /nichts wird hochgeladen|nothing is uploaded|no separate upload/i,
    );
    expect(serialized).toMatch(/übertragen werden/i);
    expect(serialized).toMatch(/may be transferred/i);
  });
});


/** Verbs that describe a state of mind rather than something a learner can show. */
const UNOBSERVABLE_OUTCOME = {
  de: /\b(?:verstehen|verstehst|kennen|kennst|kennenlernen|lernst|lernen|wissen|weißt|beherrschen|beherrschst|meistern|Einblick|Gefühl)\b/i,
  en: /\b(?:understand|know|learn|learn about|master|appreciate|get a feel|unlock|empower)\b/i,
} as const;

/** Workshops presented without audience participation: every agenda block is "listen". */
const NARRATED: ReadonlySet<string> = new Set(["ursachen-mit-ki-finden"]);

describe("workshop standard fields", () => {
  it("holds one fixed question and three or four observable outcomes per workshop", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const label = `${locale}/${workshop.slug}`;
        expect(workshop.question.trim().length, label).toBeGreaterThan(10);
        expect(workshop.outcomes.length, label).toBeGreaterThanOrEqual(3);
        expect(workshop.outcomes.length, label).toBeLessThanOrEqual(4);
        for (const outcome of workshop.outcomes) {
          expect(outcome, label).not.toMatch(UNOBSERVABLE_OUTCOME[locale]);
          expect(outcome.split(/\s+/).length, label).toBeLessThanOrEqual(25);
        }
        expect(workshop.notForYou.trim().length, label).toBeGreaterThan(0);
      }
    }
  });

  it("has an agenda whose minutes add up to the stated live and self-study times", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const label = `${locale}/${workshop.slug}`;
        expect(workshop.agenda.length, label).toBeGreaterThanOrEqual(4);
        for (const item of workshop.agenda) {
          expect(item.label.trim().length, label).toBeGreaterThan(0);
          expect(Number.isFinite(item.minutes), label).toBe(true);
          expect(item.minutes, label).toBeGreaterThan(0);
        }
        if (workshop.minutesLive !== undefined) {
          expect(workshopAgendaMinutes(workshop, "live"), label).toBe(
            workshop.minutesLive,
          );
          // A deck workshop may also provide a separate take-home assignment,
          // whose duration is independent of the live agenda.
          if (workshop.agendaSource !== "deck") {
            const selfMinutes = workshopAgendaMinutes(workshop, "self");
            expect(workshop.minutesSelfStudy, label).toBe(
              Math.ceil(selfMinutes / 5) * 5,
            );
            expect(workshop.minutesSelfStudy, label).toBeLessThanOrEqual(
              workshop.minutesLive,
            );
          }
        } else {
          expect(workshop.agenda.every((item) => item.mode === "self"), label).toBe(true);
          expect(workshopAgendaMinutes(workshop, "self"), label).toBe(
            workshop.minutesSelfStudy,
          );
        }
        // A learner acts at least every 15 minutes of main path. A narrated talk is the one exception: its
        // presenter asks the audience for nothing, and the hands-on part is the kit afterwards.
        if (NARRATED.has(workshop.slug)) continue;
        let sinceAction = 0;
        for (const item of workshop.agenda.filter((entry) => entry.mode !== "live")) {
          sinceAction = item.activity === "listen" || item.activity === undefined
            ? sinceAction + item.minutes
            : 0;
          expect(sinceAction, `${label}: ${item.label}`).toBeLessThanOrEqual(15);
        }
      }
    }
  });

  it("states exact needs, what is not needed and two to four things left out", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const label = `${locale}/${workshop.slug}`;
        expect(workshop.needs.length, label).toBeGreaterThan(0);
        expect(workshop.notNeeded.length, label).toBeGreaterThan(0);
        expect(workshop.notCovered.length, label).toBeGreaterThanOrEqual(2);
        expect(workshop.notCovered.length, label).toBeLessThanOrEqual(4);
        for (const line of [...workshop.needs, ...workshop.notNeeded, ...workshop.notCovered]) {
          expect(line.trim().length, label).toBeGreaterThan(0);
        }
      }
    }
  });

  it("records provenance with ISO dates", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const { provenance } = workshop;
        const label = `${locale}/${workshop.slug}`;
        expect(provenance.author.trim().length, label).toBeGreaterThan(0);
        expect(provenance.reviewedAt, label).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if (provenance.liveRunAt) expect(provenance.liveRunAt, label).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if (provenance.aiOutputsRecordedAt) {
          expect(provenance.aiOutputsRecordedAt, label).toMatch(/^\d{4}-\d{2}(?:-\d{2})?$/);
        }
        expect(provenance.note.trim().length, label).toBeGreaterThan(0);
        expect(provenance.data === "synthetic", label).toBe(!workshop.realWorldCase);
      }
    }
  });

  it("gives every material a role and a phase, and marks exactly one place to start", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const label = `${locale}/${workshop.slug}`;
        expect(workshop.materials.filter((material) => material.primary), label).toHaveLength(1);
        const primary = primaryWorkshopMaterial(workshop);
        expect(primary?.optional, label).not.toBe(true);
        for (const material of workshop.materials) {
          expect(["before", "during", "after"], material.href).toContain(material.phase);
          expect(material.role.length, material.href).toBeGreaterThan(0);
          // Downloads say how big they are; pages do not.
          if (material.kind === "html") expect(material.sizeLabel, material.href).toBeUndefined();
          else expect(material.sizeLabel, material.href).toMatch(/^\d+(?:[.,]\d)? (?:KB|MB)$/);
        }
      }
    }
  });

  it("keeps typographic dashes and staged slogans out of every workshop string", () => {
    const serialized = JSON.stringify(WORKSHOPS_BY_LOCALE);
    expect(serialized).not.toMatch(/[\u2014\u2013]/);
    expect(serialized).not.toMatch(
      /verdient ihren Aufwand|earns its (?:cost|keep)|Instructions guide, grants enforce|Anweisungen leiten, Rechte setzen durch|Herzstück|Erster Akt|Zweiter Akt|Dritter Akt|ehrliche Nachfrage|Ohne Code, ohne|No code, no/i,
    );
  });
});

describe("getWorkshopBySlug", () => {
  it("returns the matching workshop", () => {
    const workshop = getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen");
    expect(workshop).toBeDefined();
    expect(workshop?.title).toBe("Geschäftsberichte mit KI lesen");
  });

  it("returns undefined for an unknown slug", () => {
    expect(getWorkshopBySlug("gibt-es-nicht")).toBeUndefined();
  });

  it("returns the reviewed English version", () => {
    expect(
      getWorkshopBySlug("geschaeftsberichte-mit-ki-lesen", "en")?.title,
    ).toBe("Read business reports with AI");
  });
});

describe("workshop demo material", () => {
  it("links every workshop to its demo once, in the page's language, never as the start", () => {
    for (const locale of ["de", "en"] as const) {
      for (const workshop of getWorkshops(locale)) {
        const demos = workshop.materials.filter((material) => material.role === "demo");
        expect(demos, `${locale}/${workshop.slug}`).toHaveLength(1);
        const [demo] = demos;
        // ?source=workshop makes the demo's back control return to this workshop.
        expect(demo?.href).toBe(`${locale === "en" ? "/en" : ""}/demos/${workshop.slug}?source=workshop`);
        expect(demo?.language).toBe(locale);
        // A workshop is its slides (or labs) and its kit; the demo is one link away.
        expect(demo?.primary).toBeUndefined();
        expect(demo?.optional).toBe(true);
        expect(demo?.phase).toBe("during");
        expect(workshop.materials.filter((material) => material.primary)).toHaveLength(1);
      }
    }
  });
});

describe("getWorkshopSlugs", () => {
  it("returns every catalog slug", () => {
    expect(getWorkshopSlugs()).toEqual(
      WORKSHOPS.map((workshop) => workshop.slug),
    );
  });
});
