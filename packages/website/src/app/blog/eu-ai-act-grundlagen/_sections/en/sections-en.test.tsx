import type { ComponentType } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DeineRechte } from "../deine-rechte";
import { Grundlagen } from "../grundlagen";
import { Einstieg } from "../einstieg";
import { Praxis } from "../praxis";
import { Quellen } from "../quellen";
import { Risikoklassen } from "../risikoklassen";
import { Stand2026 } from "../stand-2026";
import { Zeitplan } from "../zeitplan";
import { DeineRechteEn } from "./deine-rechte";
import { GrundlagenEn } from "./grundlagen";
import { EinstiegEn } from "./einstieg";
import { PraxisEn } from "./praxis";
import { QuellenEn } from "./quellen";
import { RisikoklassenEn } from "./risikoklassen";
import { Stand2026En } from "./stand-2026";
import { ZeitplanEn } from "./zeitplan";

afterEach(cleanup);

const SECTION_PAIRS: readonly (readonly [
  string,
  ComponentType,
  ComponentType,
])[] = [
  ["introduction", Einstieg, EinstiegEn],
  ["foundations", Grundlagen, GrundlagenEn],
  ["risk classes", Risikoklassen, RisikoklassenEn],
  ["timeline", Zeitplan, ZeitplanEn],
  ["2026 position", Stand2026, Stand2026En],
  ["rights", DeineRechte, DeineRechteEn],
  ["practical steps", Praxis, PraxisEn],
  ["sources", Quellen, QuellenEn],
];

const EXTERNAL_SOURCE_URLS = [
  "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32024R1689",
  "https://eur-lex.europa.eu/eli/reg/2026/1744/oj",
  "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0359(COD)",
  "https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers",
  "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
  "https://www.recht.bund.de/bgbl/1/2026/223/VO.html",
  "https://www.bundesnetzagentur.de/DE/Fachthemen/Digitales/KI/18_Beschwerdestelle/start.html",
  "https://www.bundestag.de/dokumente/textarchiv/2026/kw24-de-ki-1183820",
] as const;

function elementShape(element: Element): unknown {
  return {
    tag: element.tagName.toLowerCase(),
    id: element.getAttribute("id"),
    className: element.getAttribute("class"),
    dataRepeats: element.getAttribute("data-repeats"),
    target: element.getAttribute("target"),
    rel: element.getAttribute("rel"),
    children: Array.from(element.children, elementShape),
  };
}

function renderShape(Component: ComponentType): unknown {
  const { container, unmount } = render(<Component />);
  const shape = Array.from(container.children, elementShape);
  unmount();
  return shape;
}

function EnglishSections() {
  return (
    <>
      <EinstiegEn />
      <GrundlagenEn />
      <RisikoklassenEn />
      <ZeitplanEn />
      <Stand2026En />
      <DeineRechteEn />
      <PraxisEn />
      <QuellenEn />
    </>
  );
}

describe("English EU AI Act article sections", () => {
  it.each(SECTION_PAIRS)(
    "%s preserves the reviewed German DOM structure and CSS hooks",
    (_name, GermanSection, EnglishSection) => {
      expect(renderShape(EnglishSection)).toEqual(renderShape(GermanSection));
    },
  );

  it("renders every required section with reviewed English legal copy", () => {
    render(<EnglishSections />);

    for (const id of [
      "einstieg",
      "grundlagen",
      "risikoklassen",
      "zeitplan",
      "stand",
      "rechte",
      "praxis",
      "quellen",
    ]) {
      expect(document.getElementById(id), `section #${id}`).not.toBeNull();
    }

    // Legal references and dates are joined by U+00A0.
    const text = (document.body.textContent ?? "").replaceAll("\u00a0", " ");
    for (const requiredText of [
      "Regulation (EU) 2024/1689",
      "Regulation (EU) 2026/1744",
      "Article 4",
      "Article 50",
      "Article 85",
      "Article 86",
      "2 August 2026",
      "2 December 2027",
      "2 August 2028",
      "2 December 2026",
      "28 July 2026",
      "25 December 2026",
      "This explanation is not legal advice.",
    ]) {
      expect(text).toContain(requiredText);
    }
    expect(text).not.toMatch(/Quelle:|Deine Rechte|Weiterlesen|Was du jetzt/);
    expect(document.querySelectorAll("#risikoklassen ol > li")).toHaveLength(4);
    expect(document.querySelectorAll("#zeitplan ol > li")).toHaveLength(6);
    expect(document.querySelectorAll("#rechte li h3")).toHaveLength(6);
  });

  it("preserves every reviewed external source URL", () => {
    const { container } = render(<QuellenEn />);
    const externalLinks = Array.from(
      container.querySelectorAll<HTMLAnchorElement>("li a[href]"),
      (anchor) => anchor.href,
    );

    expect(externalLinks).toEqual(EXTERNAL_SOURCE_URLS);
    for (const anchor of container.querySelectorAll<HTMLAnchorElement>(
      "li a[href]",
    )) {
      expect(anchor.target).toBe("_blank");
      expect(anchor.rel).toBe("noopener noreferrer");
    }
  });
});
