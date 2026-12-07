"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DemoDock, DemoGlasStage, revealIfOffscreen, useBeatClock, useBeatGate, useOnRestart } from "@/components/demos/shell";
import { feldFor, GlasButton, GlasSegmented, GlasToggle } from "@/components/demos/glas";
import { BEATS, type BeatId } from "@/lib/demo-cases/betrieb-kosten-stilllegung/beats";
import type { W09Copy } from "@/lib/demo-cases/betrieb-kosten-stilllegung/copy";
import { ownSheet, type Model, type OwnApp, type RingId } from "@/lib/demo-cases/betrieb-kosten-stilllegung/model";
import { TakeHome, type TakeFiles } from "./digest";
import { DockCaption } from "./dock-caption";
import { formatter } from "./fmt";
import { KostenStage, PauseStage, RechnungStage, type Per } from "./scenes";
import { OWN_APPS, OwnStage, ReihenfolgeStage, RingeStage, type DnsWhen } from "./scenes-close";
import "./w09.css";

const NO_PLACED: Readonly<Record<string, RingId | undefined>> = {};
const NO_APPS: readonly OwnApp[] = Array.from({ length: OWN_APPS }, () => ({ active: 0, fixedEur: 0 }));
const FREE_SCENES = ["kosten", "rechnung", "pause", "ringe", "reihenfolge", "eigene-apps"] as const;
type FreeScene = (typeof FREE_SCENES)[number];

export default function Demo({ copy, model, files }: { readonly copy: W09Copy; readonly model: Model; readonly files: TakeFiles }) {
  const clock = useBeatClock();
  const fmt = useMemo(() => formatter(copy), [copy]);
  const reduced = clock.reducedMotion;
  const free = clock.phase === "free";
  const view: BeatId | "free" = free ? "free" : (clock.beat.id as BeatId);

  const [pick, setPick] = useState<string | null>(null);
  const [kept, setKept] = useState(false);
  const [per, setPer] = useState<Per>("active");
  const [paused, setPaused] = useState(false);
  const [placed, setPlaced] = useState<Readonly<Record<string, RingId | undefined>>>(NO_PLACED);
  const [when, setWhen] = useState<DnsWhen>("last");
  const [apps, setApps] = useState<readonly OwnApp[]>(NO_APPS);
  const [freeScene, setFreeScene] = useState<FreeScene>("rechnung");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const shownView = useRef(view);

  useOnRestart(() => {
    setPick(null);
    setKept(false);
    setPer("active");
    setPaused(false);
    setPlaced(NO_PLACED);
    setWhen("last");
    setApps(NO_APPS);
  });
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    revealIfOffscreen(stageRef.current, reduced);
  }, [reduced, view]);
  useEffect(() => {
    const index = window.location.hash === "#mitnehmen" ? BEATS.findIndex((beat) => beat.id === "mitnehmen") : -1;
    if (index >= 0) clock.seek(index, "load");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scene: BeatId = free ? freeScene : (view as BeatId);
  const total = model.actions.length;
  const placedCount = model.actions.filter((action) => placed[action.id]).length;
  const matched = model.actions.filter((action) => placed[action.id] === action.ring).length;
  const sheet = ownSheet(apps);
  const cost = model.costs.find((row) => row.app === model.facts.app);
  const leader = model.costs[0];
  useBeatGate(view === "kosten" ? kept : view === "pause" ? paused : view === "ringe" ? placedCount === total : view === "reihenfolge" ? when === "first" : null);

  const progress = (id: BeatId): number => (view === id && !reduced ? clock.progress : 1);
  const trap = model.actions.find((action) => action.person && action.ring === "read");
  const caption = ((): string[] => {
    switch (scene) {
      case "kosten":
        if (kept) return [...copy.kosten.captionKept];
        return pick ? copy.kosten.captionPicked.map((line) => fmt.t(line, { app: pick })) : copy.kosten.caption.map((line) => fmt.t(line, { apps: model.costs.length }));
      case "rechnung": {
        if (per === "account") return copy.rechnung.captionAccount.map((line) => fmt.t(line, { app: model.facts.app, eur: fmt.eur(cost?.perAccount ?? 0) }));
        const lines = copy.rechnung.caption.map((line) => fmt.t(line, { app: leader?.app ?? "", eur: fmt.eur(leader?.perActive ?? 0) }));
        if (!kept || !pick) return lines;
        const rank = model.costs.findIndex((row) => row.app === pick) + 1;
        return [...lines, pick === leader?.app ? fmt.t(copy.rechnung.captionMatch, { app: pick }) : fmt.t(copy.rechnung.captionOther, { pick, rank })];
      }
      case "pause": {
        const values = { app: model.facts.app, total: fmt.eur(cost?.totalCents ?? 0), running: fmt.eur(model.pause.runningCents) };
        return (paused ? copy.pause.captionPaused : copy.pause.caption).map((line) => fmt.t(line, values));
      }
      case "ringe":
        if (placedCount === total) return copy.ringe.captionDone.map((line) => fmt.t(line, { total, matched, id: trap?.id ?? "" }));
        if (placedCount > 0) return copy.ringe.captionProgress.map((line) => fmt.t(line, { n: placedCount, total, matched }));
        return copy.ringe.caption.map((line) => fmt.t(line, { total, app: model.facts.app }));
      case "reihenfolge":
        return when === "first" ? [...copy.reihenfolge.captionFirst] : [...copy.reihenfolge.captionLast];
      case "eigene-apps":
        if (sheet.counted === 1) return [...copy.own.captionCountedOne];
        return sheet.counted > 0 && sheet.first !== null ? copy.own.captionCounted.map((line) => fmt.t(line, { n: sheet.counted, first: (sheet.first ?? 0) + 1 })) : copy.own.caption.map((line) => fmt.t(line, { n: OWN_APPS }));
      case "mitnehmen":
        return [...copy.digest.caption];
    }
  })();
  const sentences = free ? [copy.free.caption] : caption;

  const controls = (): ReactNode => {
    const own = ((): ReactNode => {
      switch (scene) {
        case "kosten":
          return kept ? null : (
            <>
              {pick ? (
                <GlasButton
                  variant="prominent"
                  size="compact"
                  onClick={() => {
                    setKept(true);
                    clock.commit();
                  }}
                  data-w09-commit="keep"
                >
                  {copy.kosten.keep}
                </GlasButton>
              ) : null}
              {pick || free ? null : (
                <GlasButton
                  variant="plain"
                  size="compact"
                  onClick={() => {
                    clock.commit();
                    clock.seek(clock.index + 1, "user");
                  }}
                  data-w09-commit="skip"
                >
                  {copy.kosten.skip}
                </GlasButton>
              )}
            </>
          );
        case "rechnung":
          return <GlasSegmented label={copy.rechnung.group} options={[{ value: "active", label: copy.rechnung.views.active }, { value: "account", label: copy.rechnung.views.account }]} value={per} onChange={(value) => setPer(value as Per)} />;
        case "pause":
          return <GlasToggle checked={paused} onChange={setPaused} label={fmt.t(copy.pause.toggle, { app: model.facts.app })} description={copy.pause.toggleNote} />;
        case "reihenfolge":
          return <GlasSegmented label={copy.reihenfolge.group} wrap options={[{ value: "last", label: copy.reihenfolge.options.last }, { value: "first", label: copy.reihenfolge.options.first }]} value={when} onChange={(value) => setWhen(value as DnsWhen)} />;
        default:
          return null;
      }
    })();
    if (!free) return own;
    return (
      <>
        <GlasSegmented label={copy.free.group} wrap options={FREE_SCENES.map((id) => ({ value: id, label: copy.free.scenes[id] }))} value={freeScene} onChange={(value) => setFreeScene(value as FreeScene)} />
        {own}
      </>
    );
  };

  const feld = feldFor("ash", [
    { x: 0.2, y: 0.35 },
    { x: 0.82, y: 0.55 },
    { x: 0.5, y: scene === "mitnehmen" ? 0.5 : 0.96 },
  ]);

  const body = ((): ReactNode => {
    switch (scene) {
      case "kosten":
        return <KostenStage model={model} copy={copy} fmt={fmt} pick={pick} onPick={setPick} locked={kept} progress={progress("kosten")} />;
      case "rechnung":
        return <RechnungStage model={model} copy={copy} fmt={fmt} per={per} pick={kept ? pick : null} progress={progress("rechnung")} />;
      case "pause":
        return <PauseStage model={model} copy={copy} fmt={fmt} paused={paused} progress={progress("pause")} />;
      case "ringe":
        return <RingeStage model={model} copy={copy} fmt={fmt} placed={placed} onPlace={(id, ring) => setPlaced((current) => ({ ...current, [id]: ring }))} progress={progress("ringe")} />;
      case "reihenfolge":
        return <ReihenfolgeStage model={model} copy={copy} fmt={fmt} when={when} progress={progress("reihenfolge")} />;
      case "eigene-apps":
        return <OwnStage copy={copy} fmt={fmt} apps={apps} onChange={(index, app) => setApps((current) => current.map((entry, at) => (at === index ? app : entry)))} progress={progress("eigene-apps")} />;
      case "mitnehmen":
        return (
          <div className="w09-digest" data-w09-digest="">
            <TakeHome model={model} copy={copy} fmt={fmt} files={files} apps={apps} />
          </div>
        );
    }
  })();

  return (
    <div className="w09" data-w09-view={view} data-w09-scene={scene} ref={stageRef}>
      <DemoGlasStage
        label={copy.stageLabel}
        feld={feld}
        className="w09-stage"
        restartInDock
        dock={
          <DemoDock className="w09-dock" compact restart>
            {clock.phase === "intro" ? null : <DockCaption sentences={sentences} more={copy.captionMore} less={copy.captionLess} />}
            {clock.phase === "intro" ? null : controls()}
          </DemoDock>
        }
      >
        <div className="w09-data" data-w09-data={scene}>
          {body}
        </div>
      </DemoGlasStage>
    </div>
  );
}
