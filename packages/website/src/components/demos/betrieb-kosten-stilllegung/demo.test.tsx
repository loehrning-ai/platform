import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlasRoot } from "@/components/demos/glas/glas-root";
import { BeatClockProvider, useBeatClock, type BeatClock } from "@/components/demos/shell/beat-clock";
import { DemoV4Provider } from "@/components/demos/shell/demo-v4-context";
import { BEATS } from "@/lib/demo-cases/betrieb-kosten-stilllegung/beats";
import { COPY } from "@/lib/demo-cases/betrieb-kosten-stilllegung/copy";
import { INTRO } from "@/lib/demo-cases/betrieb-kosten-stilllegung/intro";
import { modelFor } from "@/lib/demo-cases/betrieb-kosten-stilllegung/kit";
import { formatter } from "./fmt";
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

const files = { skill: { href: "/skills/stilllegung-pruefen.zip", download: "stilllegung-pruefen.zip", size: "5 KB" }, kit: { href: "/kit.zip", download: "kit.zip", size: "40 KB" }, shown: ["project-instructions.md"] };
const intro = { kicker: "k", title: "t", sentences: ["a", "b", "c", "d"] as const, start: "s", explore: "e", footnote: "f", news: ["n"] };

function mount(locale: "de" | "en") {
  const tone = "hell" as const;
  return render(
    <GlasRoot as="article" tone={tone}>
      <BeatClockProvider beats={BEATS} locale={locale} shell="v4">
        <DemoV4Provider value={{ intro: intro as never, stageTone: tone }}>
          <Grab />
          <Demo copy={COPY[locale]} model={modelFor(locale)} files={files} />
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

const radio = (container: HTMLElement, text: string): Element => {
  const found = [...container.querySelectorAll(".glas-seg [role='radio']")].find((node) => node.textContent === text);
  if (!found) throw new Error(`no option "${text}"`);
  return found;
};

describe("W09 demo scenes", () => {
  for (const locale of ["de", "en"] as const) {
    it(`${locale}: draws every scene from the model without an open slot or a dash`, () => {
      const { container } = mount(locale);
      act(() => clock.start());
      for (const beat of BEATS) {
        go(beat.id);
        const data = container.querySelector("[data-w09-data]");
        expect(data, beat.id).not.toBeNull();
        expect(data?.textContent ?? "", beat.id).not.toMatch(/\{\w+\}/);
        expect(container.querySelector("[data-w09-caption]")?.textContent ?? "", beat.id).not.toMatch(/\{\w+\}/);
        expect(`${data?.textContent ?? ""}`, beat.id).not.toMatch(/[–—]/);
      }
    });
  }

  it("de: the pick is held, then the bill names the costliest app per active person and flags it", () => {
    const model = modelFor("de");
    const fmt = formatter(COPY.de);
    const { container } = mount("de");
    act(() => clock.start());
    expect(container.querySelectorAll("[data-w09-app]")).toHaveLength(model.costs.length);
    fireEvent.click(chip(container, "[data-w09-app='lagerliste']", "lagerliste"));
    const keep = container.querySelector("[data-w09-commit='keep']") as HTMLElement;
    fireEvent.click(keep);
    go("rechnung");
    const bars = [...container.querySelectorAll("[data-w09-bar]")].map((node) => node.getAttribute("data-w09-bar"));
    expect(bars).toEqual(model.costs.map((row) => row.app));
    const top = container.querySelector(`[data-w09-bar='${model.facts.app}'] .w09-bar-value`);
    expect(top?.textContent).toBe(`${fmt.eur(model.costs[0]?.perActive ?? 0)} EUR`);
    expect(top?.hasAttribute("data-flag")).toBe(true);
    expect(container.querySelector("[data-w09-caption]")?.textContent).toContain("Platz 2");
    fireEvent.click(radio(container, COPY.de.rechnung.views.account));
    expect(container.querySelector("[data-w09-bill]")?.getAttribute("data-w09-bill")).toBe("account");
    expect(container.querySelector("[data-w09-bar] .w09-bar-value[data-flag]")).toBeNull();
  });

  it("de: pausing stops only the requests and leaves the database, the storage and the mails running", () => {
    const model = modelFor("de");
    const fmt = formatter(COPY.de);
    const { container } = mount("de");
    act(() => clock.start());
    go("pause");
    expect(container.querySelectorAll("[data-w09-line][data-off]")).toHaveLength(0);
    fireEvent.click(container.querySelector(".glas-toggle, [role='switch']") as Element);
    expect(container.querySelector("[data-w09-pause]")?.getAttribute("data-w09-pause")).toBe("paused");
    const off = [...container.querySelectorAll("[data-w09-line][data-off]")].map((node) => node.getAttribute("data-w09-line"));
    expect(off).toEqual(model.pause.stopped.map((line) => line.item));
    expect(container.querySelector("[data-w09-sum]")?.textContent).toContain(fmt.eur(model.pause.runningCents));
    expect(container.querySelector("[data-w09-fact]")?.getAttribute("data-w09-fact")).toBe(model.dated.noPause.id);
  });

  it("en: sorting every action as the key does matches all of them and names who presses", () => {
    const model = modelFor("en");
    const { container } = mount("en");
    act(() => clock.start());
    go("ringe");
    for (const action of model.actions) fireEvent.click(chip(container, `[data-w09-action='${action.id}']`, COPY.en.ringe.chips[action.ring]));
    expect(container.querySelectorAll("[data-w09-verdict='right']")).toHaveLength(model.actions.length);
    expect(container.querySelector("[data-w09-caption]")?.textContent).toContain(`${model.actions.length} match the kit`);
    const trap = model.actions.find((action) => action.key === "export_db");
    expect(container.querySelector(`[data-w09-action='${trap?.id}'] [data-w09-verdict]`)?.textContent).toContain(COPY.en.ringe.person);
  });

  it("de: DNS last breaks a rule and leaves the target free; DNS first meets every rule", () => {
    const model = modelFor("de");
    const { container } = mount("de");
    act(() => clock.start());
    go("reihenfolge");
    const steps = () => [...container.querySelectorAll("[data-w09-step]")].map((node) => node.getAttribute("data-w09-step"));
    expect(steps()).toEqual([...model.orders.dnsLast]);
    expect(Number(container.querySelector("[data-w09-met]")?.getAttribute("data-w09-met"))).toBeLessThan(model.rules.length);
    expect(container.querySelector(`[data-w09-step='${model.stepIds.cname}']`)?.hasAttribute("data-flag")).toBe(true);
    fireEvent.click(radio(container, COPY.de.reihenfolge.options.first));
    expect(steps()).toEqual([...model.orders.right]);
    expect(Number(container.querySelector("[data-w09-met]")?.getAttribute("data-w09-met"))).toBe(model.rules.length);
    expect(container.querySelector(`[data-w09-step='${model.stepIds.dbDelete}']`)?.textContent).toContain(COPY.de.reihenfolge.backs.delete_db);
  });

  it("de: the own scene counts apps into numbers only and keeps no name", () => {
    const { container } = mount("de");
    act(() => clock.start());
    go("eigene-apps");
    expect(container.querySelector("[data-w09-sheet]")?.textContent).toContain(COPY.de.own.empty);
    expect(container.querySelectorAll("[data-w09-own-app]")).toHaveLength(3);
    const sliders = [...container.querySelectorAll("[role='slider']")] as HTMLElement[];
    expect(sliders).toHaveLength(6);
    act(() => {
      fireEvent.keyDown(sliders[1] as HTMLElement, { key: "PageUp" });
    });
    expect(container.querySelector("[data-w09-sheet]")?.textContent).toContain("Prüf zuerst App 1");
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);
  });

  it("the last scene ends with the take-home and shows no placeholder for a recording that has not been made", () => {
    for (const locale of ["de", "en"] as const) {
      const { container } = mount(locale);
      act(() => clock.start());
      go("mitnehmen");
      expect(container.querySelectorAll("[data-w09-take]"), locale).toHaveLength(6);
      expect(container.querySelector("[data-w09-norecorded]"), locale).toBeNull();
      expect(container.querySelector(".w09-norec"), locale).toBeNull();
      expect(container.textContent, locale).not.toMatch(/Noch nicht aufgezeichnet|Hier läuft später|Not recorded yet|will run here/);
      cleanup();
    }
  });

  it("en: free mode offers the six scenes in a picker and draws the chosen one", () => {
    const { container } = mount("en");
    act(() => clock.explore());
    expect(container.querySelector("[data-w09-view='free']")).not.toBeNull();
    expect(container.querySelector("[data-w09-scene]")?.getAttribute("data-w09-scene")).toBe("rechnung");
    fireEvent.click(radio(container, COPY.en.free.scenes.reihenfolge));
    expect(container.querySelector("[data-w09-scene]")?.getAttribute("data-w09-scene")).toBe("reihenfolge");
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
