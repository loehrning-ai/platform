import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlasRoot } from "@/features/workshops/demos/components/glas/glas-root";
import { BeatClockProvider, useBeatClock, type BeatClock } from "@/features/workshops/demos/components/shell/beat-clock";
import { DemoV4Provider } from "@/features/workshops/demos/components/shell/demo-v4-context";
import { BEATS } from "@/features/workshops/ursachen-mit-ki-finden/case/beats";
import { COPY } from "@/features/workshops/ursachen-mit-ki-finden/case/copy";
import { INTRO } from "@/features/workshops/ursachen-mit-ki-finden/case/intro";
import { modelFor } from "@/features/workshops/ursachen-mit-ki-finden/case/kit";
import Demo from "./demo";

vi.mock("server-only", () => ({}));

let clock: BeatClock;
function Grab() {
  clock = useBeatClock();
  return null;
}

function setMotion() {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

/** Round 6 has no paper anywhere: the room takes part by voice, hands or chat, and Claude writes each prediction. */
const PAPER_WORDS = /Papier|\bpaper\b|Ursachenbogen|Quellenplan|Regelkarte|\bBogen\b|root cause sheet|source plan|\bsheets?\b|Blätter|Stift/i;
/** The visitor writes nothing down either: they pick a layer and set a number (Claude may still write its result up). */
const VISITOR_WRITES = /aufschreiben|schreibst .*auf|write down/i;

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const inner of value) strings(inner, out);
  else if (value && typeof value === "object") for (const inner of Object.values(value)) strings(inner, out);
  return out;
}

const files = { skill: { href: "/skills/ursachen-pruefen.zip", download: "ursachen-pruefen.zip", size: "3 KB" }, kit: { href: "/kit.zip", download: "kit.zip", size: "2.0 MB" }, shown: ["project-instructions.md"] };
const intro = { kicker: "k", title: "t", sentences: ["a", "b", "c", "d"] as const, start: "s", explore: "e", footnote: "f", news: ["n"] };

function mount(locale: "de" | "en", recorded = false) {
  const tone = "hell" as const;
  return render(
    <GlasRoot as="article" tone={tone}>
      <BeatClockProvider beats={BEATS} locale={locale} shell="v4">
        <DemoV4Provider value={{ intro: intro as never, stageTone: tone }}>
          <Grab />
          <Demo copy={COPY[locale]} model={modelFor(locale)} files={files} recorded={recorded} />
        </DemoV4Provider>
      </BeatClockProvider>
    </GlasRoot>,
  );
}

beforeEach(() => {
  window.history.replaceState(null, "", "/demos/x");
  setMotion();
});
afterEach(cleanup);

const go = (id: string) =>
  act(() => {
    clock.seek(
      BEATS.findIndex((beat) => beat.id === id),
      "user",
    );
  });

describe("W07 demo scenes", () => {
  for (const locale of ["de", "en"] as const) {
    it(`${locale}: draws every scene from the model without an open slot or a dash`, () => {
      const { container } = mount(locale);
      act(() => clock.start());
      for (const beat of BEATS) {
        go(beat.id);
        const data = container.querySelector("[data-w07-data]");
        expect(data, beat.id).not.toBeNull();
        expect(data?.textContent ?? "", beat.id).not.toMatch(/\{\w+\}/);
        expect(container.querySelector("[data-demo-caption]")?.textContent ?? "", beat.id).not.toMatch(/\{\w+\}/);
        expect(`${data?.textContent ?? ""}`, beat.id).not.toMatch(/[–—]/);
        expect(`${data?.textContent ?? ""}`, beat.id).not.toMatch(PAPER_WORDS);
      }
    });

    it(`${locale}: names no paper and asks nobody to write anything down, in the copy, the intro or the prompts`, () => {
      for (const text of [...strings(COPY[locale]), ...strings(INTRO[locale])]) {
        expect(text, text).not.toMatch(PAPER_WORDS);
        expect(text, text).not.toMatch(VISITOR_WRITES);
      }
      expect(modelFor(locale).morning.digIn).not.toMatch(PAPER_WORDS);
      expect(modelFor(locale).briefing).not.toMatch(PAPER_WORDS);
    });
  }

  it("de: the first scene shows eight layers and the row counts of the kit, and a picked layer keeps its number", () => {
    const { container } = mount("de");
    act(() => clock.start());
    expect(container.querySelectorAll("[data-stratum]")).toHaveLength(8);
    const counts = [...container.querySelectorAll("[data-count]")].map((node) => Number(node.getAttribute("data-count")));
    expect(counts.reduce((sum, value) => sum + value, 0)).toBeGreaterThan(40000);
    const chip = [...container.querySelectorAll("[data-w07-layers] .glas-chip")].find((node) => node.textContent === "Kurier") as HTMLElement;
    fireEvent.click(chip);
    expect(container.querySelector('[data-stratum="courier"][data-picked]')).not.toBeNull();
    expect(container.querySelector("[data-w07-commit='keep']")).not.toBeNull();
  });

  it("de: the rows in the drawing are a pointer shortcut only, the chips are the control", () => {
    const { container } = mount("de");
    act(() => clock.start());
    const picks = container.querySelector("[data-w07-picks]");
    expect(picks?.getAttribute("aria-hidden")).toBe("true");
    expect(picks?.querySelectorAll("rect")).toHaveLength(8);
    expect(picks?.querySelector("[role], [aria-pressed], [tabindex]")).toBeNull();
    fireEvent.click(picks?.querySelector('[data-pick="courier"]') as Element);
    expect(container.querySelector('[data-stratum="courier"][data-picked]')).not.toBeNull();
    expect(container.querySelectorAll("[data-w07-layers] .glas-chip")).toHaveLength(8);
  });

  it("en: drilling the delivery promise supports it, the deploy is refuted and the numbers are the answer key's", () => {
    const { container } = mount("en");
    act(() => clock.start());
    go("bohren");
    const chips = [...container.querySelectorAll("[data-w07-suspects] .glas-chip")] as HTMLElement[];
    expect(chips).toHaveLength(5);
    fireEvent.click(chips[0] as HTMLElement);
    expect(container.querySelector("[data-w07-core='deploy']")?.getAttribute("data-verdict")).toBe("refuted");
    fireEvent.click(chips[4] as HTMLElement);
    const core = container.querySelector("[data-w07-core='delivery']");
    expect(core?.getAttribute("data-verdict")).toBe("supported");
    expect(core?.textContent).toContain("−55.4");
    expect(container.querySelectorAll("[data-hole]")).toHaveLength(2);
  });

  it("de: the line breaks only at the boundary day, where the root grows", () => {
    const model = modelFor("de");
    const { container } = mount("de");
    act(() => clock.start());
    go("verbinden");
    expect(container.querySelector("[data-w07-root]")).toBeNull();
    const slider = container.querySelector('[role="slider"]') as HTMLElement;
    const boundary = model.series.days.indexOf(model.facts.boundary);
    const now = Number(slider.getAttribute("aria-valuenow"));
    expect(now).not.toBe(boundary);
    for (let step = 0; step < Math.abs(boundary - now); step += 1) fireEvent.keyDown(slider, { key: boundary > now ? "ArrowRight" : "ArrowLeft" });
    expect(container.querySelector("[data-w07-root]")).not.toBeNull();
    expect(container.querySelector("[data-w07-readout]")?.textContent).toContain("27,3");
    // Many slider steps each re-render the whole scene: about 9 s alone, more under a busy suite.
  }, 30_000);

  it("en: Austria stays sealed until the visitor opens it, then draws its line and the root", () => {
    const { container } = mount("en");
    act(() => clock.start());
    go("oesterreich");
    expect(container.querySelector("[data-w07-austria]")?.hasAttribute("data-open")).toBe(false);
    expect(container.querySelector("[data-w07-root]")).toBeNull();
    fireEvent.click(container.querySelector("[data-w07-open]") as HTMLElement);
    expect(container.querySelector("[data-w07-austria]")?.hasAttribute("data-open")).toBe(true);
    expect(container.querySelector("[data-w07-root]")).not.toBeNull();
  });

  it("de: the own scene builds one line from two sources and one change, and keeps no row", () => {
    const { container } = mount("de");
    act(() => clock.start());
    go("eigene-quellen");
    const text = () => container.querySelector("[data-w07-line]")?.textContent ?? "";
    expect(text()).toBe(COPY.de.own.lineEmpty);
    const chips = [...container.querySelectorAll("[data-w07-own] .glas-chip")] as HTMLElement[];
    fireEvent.click(chips.find((chip) => chip.textContent === "Bestellungen") as HTMLElement);
    fireEvent.click(chips.find((chip) => chip.textContent === "Kurier") as HTMLElement);
    fireEvent.click(chips.find((chip) => chip.textContent === "Shop-Update") as HTMLElement);
    expect(text()).toBe("Verknüpfe zuerst Bestellungen und Kurier. Trag ab jetzt jede Änderung dieser Art in die Änderungsliste ein: Shop-Update.");
    expect(container.querySelector("[data-w07-count]")?.textContent).toBe("2 von 2 Quellen, 1 von 1 Änderung");
  });

  it("de: the last scene shows an example briefing of 4 Nov with the briefing sentence, the take-home and the not-recorded panel until a take exists", () => {
    const { container } = mount("de");
    act(() => clock.start());
    go("digest");
    const mail = container.querySelector("[data-w07-mail]");
    expect(mail?.querySelectorAll("tr[data-flagged]")).toHaveLength(1);
    expect(mail?.textContent).toContain("Parcel Saver");
    expect(mail?.getAttribute("aria-label")).toContain("Beispiel: Morgenbriefing");
    expect(mail?.querySelector("[data-w07-briefing]")?.textContent).toBe(modelFor("de").briefing);
    expect(container.querySelectorAll("[data-w07-take]")).toHaveLength(5);
    expect(container.querySelector("[data-w07-norecorded]")).not.toBeNull();
    cleanup();
    const recorded = mount("de", true);
    act(() => clock.start());
    go("digest");
    expect(recorded.container.querySelector("[data-w07-norecorded]")).toBeNull();
  });

  it("de: the morning briefing scrubs to the first alert, names the missing courier data first and shows the kit's prompt for digging in", () => {
    const model = modelFor("de");
    const { container } = mount("de");
    act(() => clock.start());
    go("morgen-check");
    const slider = container.querySelector(".w07-am-slider [role='slider']") as HTMLElement;
    expect(slider.getAttribute("aria-valuetext")).toBe(`Morgen des 20.10.2026: Briefing ${model.morning.calmDay}: alles ruhig`);
    const card = () => container.querySelector("[data-w07-morning-card]") as HTMLElement;
    expect(card().getAttribute("data-state")).toBe("calm");
    expect(card().textContent).toContain("Beispiel: Morgenbriefing");
    expect(container.querySelector("[data-w07-handoff-open]")?.hasAttribute("disabled")).toBe(true);
    const target = model.series.days.indexOf(model.facts.flagDe);
    while (Number(slider.getAttribute("aria-valuenow")) < target) fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(card().querySelector("[data-w07-subject]")?.textContent).toBe(`Briefing ${model.facts.flagDe}: 1 Alarm`);
    expect(card().querySelectorAll("tr[data-flagged]")).toHaveLength(1);
    expect(container.querySelector("[data-w07-stake]")).not.toBeNull();
    expect(clock.beatDone).toBe(true);
    fireEvent.click(container.querySelector(".w07-am-toggle [role='switch']") as HTMLElement);
    expect(card().getAttribute("data-state")).toBe("data");
    expect(card().querySelector("[data-w07-health]")?.textContent).toBe("Datenstand: 10 von 12 Tabellen aktuell; 2 fehlen.");
    expect(card().querySelector("[data-w07-bad]")?.textContent).toContain("Kurier: Tarife");
    expect(card().querySelectorAll("tr[data-unsure]")).toHaveLength(1);
    expect(container.querySelector('[data-stratum="courier"][data-missing]')).not.toBeNull();
    fireEvent.click(container.querySelector("[data-w07-handoff-open]") as HTMLElement);
    expect(container.querySelector("[data-w07-prompt]")?.textContent).toBe(model.morning.digIn);
    expect(container.querySelector("[data-w07-handoff]")?.textContent).toContain("prompts/dig-in.md");
    // Claude reads the known causes of the project, so the panel lists the file.
    expect(container.querySelector("[data-w07-handoff]")?.textContent).toContain("known-causes.md");
  });
});
