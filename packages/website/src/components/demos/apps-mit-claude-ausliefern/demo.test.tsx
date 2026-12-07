import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlasRoot } from "@/components/demos/glas/glas-root";
import { BeatClockProvider, useBeatClock, type BeatClock } from "@/components/demos/shell/beat-clock";
import { DemoV4Provider } from "@/components/demos/shell/demo-v4-context";
import { BEATS } from "@/lib/demo-cases/apps-mit-claude-ausliefern/beats";
import { COPY } from "@/lib/demo-cases/apps-mit-claude-ausliefern/copy";
import { INTRO } from "@/lib/demo-cases/apps-mit-claude-ausliefern/intro";
import { modelFor } from "@/lib/demo-cases/apps-mit-claude-ausliefern/kit";
import { targetFor } from "@/lib/demo-cases/apps-mit-claude-ausliefern/model";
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

const files = { skill: { href: "/skills/ausliefern-pruefen.zip", download: "ausliefern-pruefen.zip", size: "5 KB" }, kit: { href: "/kit.zip", download: "kit.zip", size: "112 KB" }, shown: ["project-instructions.md"] };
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

const chip = (container: HTMLElement, selector: string, text: string): HTMLElement => {
  const found = [...container.querySelectorAll(`${selector} .glas-chip`)].find((node) => node.textContent === text);
  if (!found) throw new Error(`no chip "${text}" in ${selector}`);
  return found as HTMLElement;
};

describe("W08 demo scenes", () => {
  for (const locale of ["de", "en"] as const) {
    it(`${locale}: draws every scene from the model without an open slot or a dash`, () => {
      const { container } = mount(locale);
      act(() => clock.start());
      for (const beat of BEATS) {
        go(beat.id);
        const data = container.querySelector("[data-w08-data]");
        expect(data, beat.id).not.toBeNull();
        expect(data?.textContent ?? "", beat.id).not.toMatch(/\{\w+\}/);
        expect(container.querySelector("[data-w08-caption]")?.textContent ?? "", beat.id).not.toMatch(/\{\w+\}/);
        expect(`${data?.textContent ?? ""}`, beat.id).not.toMatch(/[\u2013\u2014]/);
      }
    });
  }

  it("de: the four cards give each service its target and the kit's map marks a matching pick", () => {
    const model = modelFor("de");
    const { container } = mount("de");
    act(() => clock.start());
    expect(container.querySelectorAll("[data-w08-service]")).toHaveLength(4);
    for (const service of model.services) {
      const card = container.querySelector(`[data-w08-service="${service.id}"]`) as HTMLElement;
      fireEvent.click(chip(card, ".w08-picks", COPY.de.targets[targetFor(service)]));
    }
    expect(container.querySelector("[data-w08-commit='keep']")).not.toBeNull();
    fireEvent.click(container.querySelector("[data-w08-commit='keep']") as HTMLElement);
    go("weg");
    expect(container.querySelectorAll("[data-w08-mine='match']")).toHaveLength(4);
    expect(container.querySelector('[data-w08-service="erinnerungen"]')?.getAttribute("data-target")).toBe("container_job");
    expect(container.querySelector("[data-w08-caption]")?.textContent).toContain("4 von 4");
  });

  it("de: sorting the twelve actions as the key does, and the fix of section 2, make the second run change nothing", () => {
    const model = modelFor("de");
    const { container } = mount("de");
    act(() => clock.start());
    go("freigabe");
    expect(container.querySelector("[data-w08-second]")?.getAttribute("data-w08-second")).toBe("2");
    expect(container.querySelector("[data-w08-script]")?.textContent).toContain("FAIL 1");
    for (const action of model.actions) {
      const row = container.querySelector(`[data-w08-action="${action.id}"]`) as HTMLElement;
      fireEvent.click(chip(row, ".w08-sort", action.alone ? COPY.de.freigabe.alone : COPY.de.freigabe.ask));
    }
    expect(container.querySelectorAll('[data-w08-verdict="right"]')).toHaveLength(12);
    expect(container.querySelector("[data-w08-caption]")?.textContent).toContain("12 stimmen");
    const wrong = container.querySelector('[data-w08-action="A08"]') as HTMLElement;
    fireEvent.click(chip(wrong, ".w08-sort", COPY.de.freigabe.alone));
    expect(container.querySelector('[data-w08-action="A08"] [data-w08-verdict]')?.getAttribute("data-w08-verdict")).toBe("other");
    fireEvent.click(container.querySelector("[data-w08-script] [role='switch']") as HTMLElement);
    expect(container.querySelector("[data-w08-second]")?.getAttribute("data-w08-second")).toBe("0");
    expect(container.querySelector("[data-w08-script]")?.textContent).toContain("OK 3 OPEN 0 FAIL 0");
    expect(container.querySelector("[data-w08-line]")?.getAttribute("data-w08-line")).toBe("fixed");
  });

  it("en: binding each account to its workflow file lets exactly one token in; a sub condition separates nothing", () => {
    const { container } = mount("en");
    act(() => clock.start());
    go("bindung");
    const deploy = () => container.querySelector('[data-w08-account="sa-deploy"]') as HTMLElement;
    const check = () => container.querySelector('[data-w08-account="sa-check"]') as HTMLElement;
    fireEvent.click(chip(deploy(), ".w08-picks", "Plus sub"));
    expect(deploy().getAttribute("data-right")).toBe("no");
    expect(deploy().textContent).toContain("both workflows");
    fireEvent.click(chip(deploy(), ".w08-picks", "Only release.yml"));
    fireEvent.click(chip(check(), ".w08-picks", "Only ci.yml"));
    expect(deploy().getAttribute("data-right")).toBe("yes");
    expect(check().getAttribute("data-right")).toBe("yes");
    expect(deploy().textContent).toContain("only release.yml");
    expect(deploy().querySelector(".w08-cond")?.textContent).toContain("release.yml@refs/heads/main");
    expect(container.querySelector("[data-w08-caption]")?.textContent).toContain("no password");
  });

  it("de: the gate names smoke-kopf as the one blocking check and rev-0005 with its digest as the way back", () => {
    const model = modelFor("de");
    const { container } = mount("de");
    act(() => clock.start());
    go("tor");
    expect(container.querySelectorAll("[data-w08-check]")).toHaveLength(10);
    fireEvent.click(chip(container, "[data-w08-check='smoke-main']", "smoke-main"));
    expect(container.querySelector("[data-w08-crit]")?.textContent).toContain("Bleibt beratend");
    expect(container.querySelector("[data-w08-check='smoke-main']")?.getAttribute("data-blocks")).toBe("no");
    fireEvent.click(chip(container, "[data-w08-check='smoke-kopf']", "smoke-kopf"));
    expect(container.querySelector("[data-w08-check='smoke-kopf']")?.getAttribute("data-blocks")).toBe("yes");
    fireEvent.click(chip(container, "[data-w08-revision='rev-0006']", "rev-0006"));
    expect(container.querySelector("[data-w08-role]")?.getAttribute("data-w08-role")).toBe("failed");
    fireEvent.click(chip(container, "[data-w08-revision='rev-0005']", "rev-0005"));
    expect(container.querySelector("[data-w08-role]")?.getAttribute("data-w08-role")).toBe("back");
    expect(container.querySelector("[data-w08-role]")?.textContent).toContain(model.rollback.digest);
    expect(container.querySelector("[data-w08-caption]")?.textContent).toContain("ein Weg zurück");
  });

  it("de: the log is green until the visitor finds the hour of the sign-in page, and the rules raise six alerts", () => {
    const model = modelFor("de");
    const { container } = mount("de");
    act(() => clock.start());
    go("puls");
    const slider = container.querySelector('[role="slider"]') as HTMLElement;
    fireEvent.click(container.querySelector("[data-w08-mark]") as HTMLElement);
    expect(container.querySelector("[data-w08-caption]")?.textContent).toContain("Pfad noch die Gesundheitsseite");
    const target = (model.firstFalseGreen - model.facts.windowStart) / 600;
    while (Number(slider.getAttribute("aria-valuenow")) < target) fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(container.querySelector('[data-w08-row="auftragsboard"] [data-w08-cell="path"]')?.hasAttribute("data-flag")).toBe(true);
    expect(container.querySelector("[data-w08-dashboard]")?.getAttribute("data-w08-dashboard")).toBe("green");
    fireEvent.click(container.querySelector("[data-w08-mark]") as HTMLElement);
    expect(container.querySelector("[data-w08-caption]")?.textContent).toContain("10:30 UTC");
    expect(container.querySelector("[data-w08-mark]")).toBeNull();
    fireEvent.keyDown(slider, { key: "End" });
    expect(container.querySelectorAll("[data-w08-alert]")).toHaveLength(1);
    fireEvent.click(container.querySelector(".w08-dock [role='switch']") as HTMLElement);
    expect(container.querySelectorAll("[data-w08-alert]")).toHaveLength(6);
    expect(container.querySelectorAll("[data-w08-alert='silent']")).toHaveLength(4);
    expect(container.querySelector("[data-w08-dashboard]")?.getAttribute("data-w08-dashboard")).toBe("green");
    fireEvent.keyDown(slider, { key: "Home" });
    for (let press = 0; press < 16; press += 1) fireEvent.keyDown(slider, { key: "PageUp" });
    expect(slider.getAttribute("aria-valuetext")).toBe("22:00 UTC");
    expect(container.querySelector("[data-w08-dashboard]")?.getAttribute("data-w08-dashboard")).toBe("red");
  }, 30_000);

  it("de: the own scene counts services into numbers only and keeps no name", () => {
    const { container } = mount("de");
    act(() => clock.start());
    go("eigene-dienste");
    expect(container.querySelector("[data-w08-sheet]")?.textContent).toContain(COPY.de.own.empty);
    const sliders = [...container.querySelectorAll('.w08-counts [role="slider"]')] as HTMLElement[];
    expect(sliders).toHaveLength(4);
    fireEvent.keyDown(sliders[0] as HTMLElement, { key: "ArrowRight" });
    fireEvent.keyDown(sliders[2] as HTMLElement, { key: "ArrowRight" });
    fireEvent.keyDown(sliders[2] as HTMLElement, { key: "ArrowRight" });
    expect(container.querySelector("[data-w08-sheet]")?.textContent).toContain("Dienste insgesamt: 3");
    expect(container.querySelector("[data-w08-sheet]")?.textContent).toContain("Alarme für fehlende Zeilen: 2");
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);
  });

  it("de: the last scene shows the take-home and the not-recorded panel until a take exists", () => {
    const { container } = mount("de");
    act(() => clock.start());
    go("mitnehmen");
    expect(container.querySelectorAll("[data-w08-take]")).toHaveLength(6);
    expect(container.querySelector("[data-w08-norecorded]")?.textContent).toContain("Noch nicht aufgezeichnet");
    cleanup();
    const recorded = mount("de", true);
    act(() => clock.start());
    go("mitnehmen");
    expect(recorded.container.querySelector("[data-w08-norecorded]")).toBeNull();
  });

  it("en: free mode offers the six scenes in a picker and draws the chosen one", () => {
    const { container } = mount("en");
    act(() => clock.explore());
    expect(container.querySelector("[data-w08-view='free']")).not.toBeNull();
    expect(container.querySelector("[data-w08-scene]")?.getAttribute("data-w08-scene")).toBe("puls");
    const picker = [...container.querySelectorAll(".glas-seg [role='radio']")];
    expect(picker.length).toBeGreaterThanOrEqual(6);
    fireEvent.click(picker.find((node) => node.textContent === COPY.en.free.scenes.tor) as Element);
    expect(container.querySelector("[data-w08-scene]")?.getAttribute("data-w08-scene")).toBe("tor");
    expect(container.querySelectorAll("[data-w08-check]")).toHaveLength(10);
  });

  it("names no vendor claim without a date and carries no forbidden word, in the copy and the intro", () => {
    const strings = (value: unknown, out: string[] = []): string[] => {
      if (typeof value === "string") out.push(value);
      else if (Array.isArray(value)) for (const inner of value) strings(inner, out);
      else if (value && typeof value === "object") for (const inner of Object.values(value)) strings(inner, out);
      return out;
    };
    for (const locale of ["de", "en"] as const) {
      for (const text of [...strings(COPY[locale]), ...strings(INTRO[locale])]) {
        expect(text, text).not.toMatch(/konform|compliant|Freitag|Friday|dringend|urgent|Deadline|Countdown|Stempel|\bstamp\b|\bscore\b|Punkte/i);
      }
      expect(INTRO[locale].news?.[1], locale).toMatch(/2026/);
    }
  });
});
