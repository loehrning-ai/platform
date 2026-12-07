"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DemoDock, DemoGlasStage, revealIfOffscreen, useBeatClock, useBeatGate, useOnRestart } from "@/components/demos/shell";
import { feldFor, GlasButton, GlasSegmented, GlasSlider, GlasToggle } from "@/components/demos/glas";
import { BEATS, type BeatId } from "@/lib/demo-cases/apps-mit-claude-ausliefern/beats";
import type { W08Copy } from "@/lib/demo-cases/apps-mit-claude-ausliefern/copy";
import { ownSheet, targetFor, type Model, type OwnCounts, type TargetId } from "@/lib/demo-cases/apps-mit-claude-ausliefern/model";
import { NotRecorded, TakeHome, type TakeFiles } from "./digest";
import { DockCaption } from "./dock-caption";
import { formatter } from "./fmt";
import { FreigabeStage, isRight, WegStage, ZielStage, type Sort } from "./scenes";
import { ACCOUNTS, BindungStage, blocks, OwnStage, PulsStage, revisionRole, ruleLabels, revisionsOf, TorStage, WANTED, alertsShown, type AccountId } from "./scenes-run";
import "./w08.css";

const NO_PICKS: Readonly<Record<string, TargetId | null>> = {};
const NO_SORTED: Readonly<Record<string, Sort | undefined>> = {};
const NO_CHOICES: Readonly<Record<AccountId, string | null>> = { "sa-deploy": null, "sa-check": null };
const NO_COUNTS: OwnCounts = { web_platform: 0, postgres: 0, container_service: 0, container_job: 0 };
const FREE_SCENES = ["ziel", "freigabe", "bindung", "tor", "puls", "eigene-dienste"] as const;
type FreeScene = (typeof FREE_SCENES)[number];
/** The slider moves in the steps of the uptime lines (ten minutes). */
const STEP = 600;

export default function Demo({ copy, model, files, recorded }: { readonly copy: W08Copy; readonly model: Model; readonly files: TakeFiles; readonly recorded: boolean }) {
  const clock = useBeatClock();
  const fmt = useMemo(() => formatter(copy), [copy]);
  const reduced = clock.reducedMotion;
  const free = clock.phase === "free";
  const view: BeatId | "free" = free ? "free" : (clock.beat.id as BeatId);

  const [picks, setPicks] = useState<Readonly<Record<string, TargetId | null>>>(NO_PICKS);
  const [kept, setKept] = useState(false);
  const [sorted, setSorted] = useState<Readonly<Record<string, Sort | undefined>>>(NO_SORTED);
  const [fixed, setFixed] = useState(false);
  const [choices, setChoices] = useState<Readonly<Record<AccountId, string | null>>>(NO_CHOICES);
  const [check, setCheck] = useState<string | null>(null);
  const [revision, setRevision] = useState<string | null>(null);
  const [slot, setSlot] = useState(0);
  const [mark, setMark] = useState<"none" | "hit" | "early" | "late">("none");
  const [rules, setRules] = useState(false);
  const [counts, setCounts] = useState<OwnCounts>(NO_COUNTS);
  const [freeScene, setFreeScene] = useState<FreeScene>("puls");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const shownView = useRef(view);

  useOnRestart(() => {
    setPicks(NO_PICKS);
    setKept(false);
    setSorted(NO_SORTED);
    setFixed(false);
    setChoices(NO_CHOICES);
    setCheck(null);
    setRevision(null);
    setSlot(0);
    setMark("none");
    setRules(false);
    setCounts(NO_COUNTS);
  });
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    revealIfOffscreen(stageRef.current, reduced);
  }, [reduced, view]);
  useEffect(() => {
    const hash = window.location.hash;
    const target = hash === "#mitnehmen" ? "mitnehmen" : hash === "#puls" ? "puls" : null;
    const index = BEATS.findIndex((beat) => beat.id === target);
    if (index >= 0) clock.seek(index, "load");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scene: BeatId = free ? freeScene : (view as BeatId);
  const services = model.services;
  const pickedCount = services.filter((service) => picks[service.id]).length;
  const allPicked = pickedCount === services.length;
  const matched = services.filter((service) => picks[service.id] === targetFor(service)).length;
  const sortedCount = model.actions.filter((action) => sorted[action.id]).length;
  const rightCount = model.actions.filter((action) => isRight(model, action.id, sorted[action.id])).length;
  const bound = (account: AccountId): boolean => {
    const option = model.claims.options.find((entry) => entry.id === choices[account]);
    const wanted = WANTED[account];
    return option !== undefined && option.passes[wanted] && !option.passes[wanted === "a" ? "b" : "a"];
  };
  const bindDone = ACCOUNTS.every(bound);
  const pickedCheck = model.checks.find((entry) => entry.id === check) ?? null;
  const revisions = revisionsOf(model.deployments, model.facts.service);
  const pickedRevision = revisions.find((row) => row.revision === revision) ?? null;
  const gateDone = pickedCheck !== null && blocks(pickedCheck) && pickedRevision !== null && revisionRole(pickedRevision, model.rollback) === "back";
  const at = model.facts.windowStart + slot * STEP;
  const slots = Math.round((model.facts.windowEnd - model.facts.windowStart) / STEP);
  const sheet = ownSheet(counts);
  useBeatGate(view === "ziel" ? kept : view === "freigabe" ? sortedCount === model.actions.length : view === "bindung" ? bindDone : view === "tor" ? gateDone : view === "puls" ? mark === "hit" : view === "eigene-dienste" ? sheet.services > 0 : null);

  const progress = (id: BeatId): number => (view === id && !reduced ? clock.progress : 1);
  const caption = ((): string[] => {
    switch (scene) {
      case "ziel":
        return kept ? [...copy.ziel.captionKept] : allPicked ? [...copy.ziel.captionAll] : pickedCount > 0 ? copy.ziel.captionPicked.map((line) => fmt.t(line, { n: pickedCount })) : [...copy.ziel.caption];
      case "weg":
        return kept ? copy.weg.captionMatched.map((line) => fmt.t(line, { matched })) : [...copy.weg.caption];
      case "freigabe":
        return fixed ? [...copy.freigabe.captionFixed] : sortedCount === model.actions.length ? copy.freigabe.captionDone.map((line) => fmt.t(line, { matched: rightCount })) : sortedCount > 0 ? copy.freigabe.captionProgress.map((line) => fmt.t(line, { n: sortedCount, matched: rightCount })) : [...copy.freigabe.caption];
      case "bindung":
        return bindDone ? [...copy.bindung.captionDone] : Object.values(choices).some(Boolean) ? [...copy.bindung.captionPicked] : [...copy.bindung.caption];
      case "tor":
        return gateDone ? [...copy.tor.captionDone] : pickedCheck ? copy.tor.captionCheck.map((line) => fmt.t(line, { name: pickedCheck.name, verdict: blocks(pickedCheck) ? copy.tor.blocks : fmt.t(copy.tor.advisory, { misses: pickedCheck.misses.map((miss) => ruleLabels({ model, copy, fmt })[miss]).join(copy.tor.missesJoin) }) })) : [...copy.tor.caption];
      case "puls": {
        const time = fmt.time(at);
        if (mark === "hit") return rules ? copy.puls.captionRules.map((line) => fmt.t(line, { n: model.alerts.length, factor: fmt.num(model.facts.factor, 1) })) : copy.puls.rightMarked.map((line) => fmt.t(line, { time: fmt.time(model.firstFalseGreen) }));
        if (mark === "early") return copy.puls.early.map((line) => fmt.t(line, { time }));
        if (mark === "late") return [...copy.puls.late];
        return slot === 0 ? [...copy.puls.caption] : copy.puls.captionAt.map((line) => fmt.t(line, { time, text: alertsShown(model.alerts, at, false).length > 0 ? copy.puls.captionAtRed : copy.puls.captionAtGreen }));
      }
      case "eigene-dienste":
        return sheet.services > 0 ? copy.own.captionCounted.map((line) => fmt.t(line, { n: sheet.services, silence: sheet.silenceAlerts })) : [...copy.own.caption];
      case "mitnehmen":
        return [...copy.digest.caption];
    }
  })();
  const sentences = free ? [copy.free.caption] : caption;

  const markAt = () => {
    setMark(at === model.firstFalseGreen ? "hit" : at < model.firstFalseGreen ? "early" : "late");
  };

  const pulsControls = (
    <>
      <div className="w08-slider">
        <GlasSlider
          label={copy.puls.sliderLabel}
          value={slot}
          min={0}
          max={slots}
          step={1}
          bigStep={6}
          onChange={(value) => {
            setSlot(value);
            if (mark !== "hit") setMark("none");
          }}
          format={(value) => fmt.t(copy.puls.sliderValue, { time: fmt.time(model.facts.windowStart + value * STEP) })}
          valueText={(value) => fmt.t(copy.puls.sliderValue, { time: fmt.time(model.facts.windowStart + value * STEP) })}
        />
      </div>
      {mark === "hit" ? null : (
        <GlasButton variant="prominent" size="compact" onClick={markAt} data-w08-mark="">
          {copy.puls.mark}
        </GlasButton>
      )}
      {mark === "hit" || free ? <GlasToggle checked={rules} onChange={setRules} label={copy.puls.rulesToggle} description={copy.puls.rulesNote} /> : null}
    </>
  );

  const controls = (): ReactNode => {
    const own = ((): ReactNode => {
      switch (scene) {
        case "ziel":
          return kept ? null : (
            <>
              {allPicked ? (
                <GlasButton
                  variant="prominent"
                  size="compact"
                  onClick={() => {
                    setKept(true);
                    clock.commit();
                  }}
                  data-w08-commit="keep"
                >
                  {copy.ziel.keep}
                </GlasButton>
              ) : null}
              {pickedCount === 0 && !free ? (
                <GlasButton
                  variant="plain"
                  size="compact"
                  onClick={() => {
                    clock.commit();
                    clock.seek(clock.index + 1, "user");
                  }}
                  data-w08-commit="skip"
                >
                  {copy.ziel.skip}
                </GlasButton>
              ) : null}
            </>
          );
        case "puls":
          return pulsControls;
        default:
          return null;
      }
    })();
    if (!free) return own;
    return (
      <>
        <GlasSegmented
          label={copy.free.group}
          wrap
          options={FREE_SCENES.map((id) => ({ value: id, label: copy.free.scenes[id] }))}
          value={freeScene}
          onChange={(value) => setFreeScene(value)}
        />
        {own}
      </>
    );
  };

  const feld = feldFor("beacon", [
    { x: 0.2, y: 0.4 },
    { x: 0.8, y: 0.5 },
    { x: 0.5, y: scene === "mitnehmen" ? 0.5 : 0.96 },
  ]);

  const body = ((): ReactNode => {
    switch (scene) {
      case "ziel":
        return <ZielStage model={model} copy={copy} fmt={fmt} picks={picks} onPick={(service, target) => setPicks((current) => ({ ...current, [service]: target }))} locked={kept} progress={progress("ziel")} />;
      case "weg":
        return <WegStage model={model} copy={copy} fmt={fmt} picks={kept ? picks : NO_PICKS} progress={progress("weg")} />;
      case "freigabe":
        return <FreigabeStage model={model} copy={copy} fmt={fmt} sorted={sorted} onSort={(id, sort) => setSorted((current) => ({ ...current, [id]: sort }))} fixed={fixed} onFixed={setFixed} progress={progress("freigabe")} />;
      case "bindung":
        return <BindungStage model={model} copy={copy} fmt={fmt} choices={choices} onChoose={(account, option) => setChoices((current) => ({ ...current, [account]: option }))} progress={progress("bindung")} />;
      case "tor":
        return <TorStage model={model} copy={copy} fmt={fmt} check={check} revision={revision} onCheck={setCheck} onRevision={setRevision} progress={progress("tor")} />;
      case "puls":
        return <PulsStage model={model} copy={copy} fmt={fmt} at={at} rules={rules} progress={progress("puls")} />;
      case "eigene-dienste":
        return <OwnStage copy={copy} fmt={fmt} counts={counts} onCount={(route, value) => setCounts((current) => ({ ...current, [route]: value }))} progress={progress("eigene-dienste")} />;
      case "mitnehmen":
        return (
          <div className="w08-digest" data-w08-digest="">
            <TakeHome model={model} copy={copy} fmt={fmt} files={files} counts={counts} />
            {recorded ? null : <NotRecorded copy={copy} />}
          </div>
        );
    }
  })();

  return (
    <div className="w08" data-w08-view={view} data-w08-scene={scene} ref={stageRef}>
      <DemoGlasStage
        label={copy.stageLabel}
        feld={feld}
        className="w08-stage"
        restartInDock
        dock={
          <DemoDock className="w08-dock" compact restart>
            {clock.phase === "intro" ? null : <DockCaption sentences={sentences} more={copy.captionMore} less={copy.captionLess} />}
            {clock.phase === "intro" ? null : controls()}
          </DemoDock>
        }
      >
        <div className="w08-data" data-w08-data={scene}>
          {body}
        </div>
      </DemoGlasStage>
    </div>
  );
}
