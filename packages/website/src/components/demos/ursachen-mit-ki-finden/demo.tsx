"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DemoDock, DemoGlasStage, revealIfOffscreen, useBeatClock, useBeatGate, useOnRestart } from "@/components/demos/shell";
import { feldFor, GlasButton, GlasChip, GlasSlider } from "@/components/demos/glas";
import { BEATS, type BeatId } from "@/lib/demo-cases/ursachen-mit-ki-finden/beats";
import type { W07Copy } from "@/lib/demo-cases/ursachen-mit-ki-finden/copy";
import { SUSPECTS, type Model, type StratumId, type SuspectId } from "@/lib/demo-cases/ursachen-mit-ki-finden/model";
import { DigestCard, NotRecorded, TakeHome, type TakeFiles } from "./digest";
import { DockCaption } from "./dock-caption";
import { formatter } from "./fmt";
import { STRATUM_ORDER } from "./geometry";
import { CoreSample, DrillIdle, JoinReadout, OwnPanel } from "./panels";
import { AustriaOverlay, DrillOverlay, JoinOverlay, PickOverlay, TimeOverlay } from "./scenes";
import { Section } from "./section";
import "./w07.css";

const NO_DRILLED: ReadonlySet<SuspectId> = new Set();
const DIGEST_DAY = "2026-11-04";

export default function Demo({ copy, model, files, recorded }: { readonly copy: W07Copy; readonly model: Model; readonly files: TakeFiles; readonly recorded: boolean }) {
  const clock = useBeatClock();
  const fmt = useMemo(() => formatter(copy), [copy]);
  const reduced = clock.reducedMotion;
  const free = clock.phase === "free";
  const view: BeatId | "free" = free ? "free" : (clock.beat.id as BeatId);
  const { facts, series } = model;
  const count = series.days.length;
  const boundary = series.days.indexOf(facts.boundary);
  const atTruth = series.days.indexOf(facts.atFrom);

  const [layer, setLayer] = useState<StratumId | null>(null);
  const [threshold, setThreshold] = useState(50);
  const [kept, setKept] = useState(false);
  const [suspect, setSuspect] = useState<SuspectId | null>(null);
  const [drilled, setDrilled] = useState<ReadonlySet<SuspectId>>(NO_DRILLED);
  const [joinAt, setJoinAt] = useState(boundary - 12);
  const [guess, setGuess] = useState(atTruth - 5);
  const [opened, setOpened] = useState(false);
  const [sources, setSources] = useState<readonly StratumId[]>([]);
  const [change, setChange] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const shownView = useRef(view);

  useOnRestart(() => {
    setLayer(null);
    setThreshold(50);
    setKept(false);
    setSuspect(null);
    setDrilled(NO_DRILLED);
    setJoinAt(boundary - 12);
    setGuess(atTruth - 5);
    setOpened(false);
    setSources([]);
    setChange(null);
  });
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    revealIfOffscreen(stageRef.current, reduced);
  }, [reduced, view]);
  useEffect(() => {
    const index = window.location.hash === "#mitnehmen" ? BEATS.findIndex((beat) => beat.id === "digest") : -1;
    if (index >= 0) clock.seek(index, "load");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const oldDe = model.courier.find((row) => row.country === "DE" && row.band === "over_2kg" && row.to !== "");
  const newDe = model.courier.find((row) => row.country === "DE" && row.band === "over_2kg" && row.to === "");
  const snapped = joinAt === boundary;
  const ownReady = sources.length === 2 && change !== null;
  useBeatGate(view === "verdacht" ? kept : view === "bohren" ? drilled.size > 0 : view === "verbinden" ? snapped : view === "oesterreich" ? opened : view === "eigene-quellen" ? ownReady : null);

  const fill = view === "verdacht" && !reduced ? clock.progress : 1;
  const pins = view === "zeitachse" && !reduced ? Math.min(1, clock.progress * 2) : 1;
  const layerName = layer ? copy.strata[layer] : "";
  const totalRows = STRATUM_ORDER.reduce((sum, id) => sum + model.rows[id], 0);
  const lowDrop = fmt.num(facts.deDropPct, 0);

  const pickLayer = (id: StratumId) => {
    if (kept) return;
    setLayer(id);
  };
  const pickSuspect = (id: SuspectId) => {
    setSuspect(id);
    setDrilled((current) => new Set([...current, id]));
  };
  const toggleSource = (id: StratumId) => setSources((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : current.length < 2 ? [...current, id] : current));

  const caption = ((): string[] => {
    switch (view) {
      case "verdacht":
        return kept ? copy.verdacht.captionKept.map((line) => fmt.t(line, { layer: layerName, n: threshold })) : layer ? copy.verdacht.captionPicked.map((line) => fmt.t(line, { layer: layerName })) : [...copy.verdacht.caption];
      case "zeitachse":
        return copy.zeit.caption.map((line) =>
          fmt.t(line, { low: fmt.date(facts.firstLowDay), drop: lowDrop, base: fmt.num(facts.deBase, 1), after: fmt.num(facts.deAfter, 1), entries: facts.logEntries, first: fmt.date(facts.firstAfter) }),
        );
      case "bohren":
        return suspect ? [copy.bohren.suspects[suspect].test] : [...copy.bohren.captionStart];
      case "verbinden":
        return snapped
          ? copy.join.captionOn.map((line) => fmt.t(line, { before: fmt.num(facts.deHeavyBase, 1), after: fmt.num(facts.deHeavyAfter, 1), date: fmt.date(facts.boundary), daysBefore: fmt.days(oldDe?.daysMin ?? 0, oldDe?.daysMax ?? 0), daysAfter: fmt.days(newDe?.daysMin ?? 0, newDe?.daysMax ?? 0), passBefore: fmt.num(facts.shipPassBase, 1), passAfter: fmt.num(facts.shipPassAfter, 1) }))
          : [...copy.join.captionOff];
      case "oesterreich":
        return opened
          ? [
              ...(guess === atTruth ? copy.austria.captionHit : copy.austria.captionMiss).map((line) =>
                fmt.t(line, { date: fmt.date(facts.atFrom), n: Math.abs(guess - atTruth), base: fmt.num(facts.atBase, 1), after: fmt.num(facts.atAfter, 1), change: fmt.signed(facts.atChangePct), light: fmt.signed(facts.atLightChangePct) }),
              ),
              fmt.t(copy.austria.captionNl, { date: fmt.date(model.courier.find((row) => row.country === "NL" && row.band === "over_2kg" && row.to === "")?.from ?? facts.atFrom) }),
            ]
          : [...copy.austria.captionStart];
      case "eigene-quellen":
        return [...copy.own.caption];
      case "digest":
        return copy.digest.caption.map((line) => fmt.t(line, { date: fmt.date(DIGEST_DAY) }));
      case "free":
        return [copy.free.caption];
    }
  })();

  const overlays = (): ReactNode => {
    switch (view) {
      case "verdacht":
        return <PickOverlay onPick={pickLayer} />;
      case "zeitachse":
        return <TimeOverlay model={model} copy={copy} fmt={fmt} pins={pins} />;
      case "bohren":
        return <DrillOverlay model={model} suspect={suspect} drilled={drilled} />;
      case "verbinden":
        return <JoinOverlay model={model} copy={copy} fmt={fmt} at={joinAt} snapped={snapped} />;
      case "oesterreich":
        return <AustriaOverlay model={model} copy={copy} fmt={fmt} guess={guess} open={opened} />;
      case "free":
        return (
          <>
            <DrillOverlay model={model} suspect={suspect} drilled={drilled} />
            <JoinOverlay model={model} copy={copy} fmt={fmt} at={joinAt} snapped={snapped} />
          </>
        );
      default:
        return null;
    }
  };

  const side = (): ReactNode => {
    switch (view) {
      case "bohren":
      case "free":
        return suspect ? <CoreSample model={model} copy={copy} fmt={fmt} suspect={suspect} threshold={kept ? threshold : null} /> : <DrillIdle copy={copy} layer={layer} />;
      case "verbinden":
        return <JoinReadout model={model} copy={copy} fmt={fmt} at={joinAt} snapped={snapped} />;
      case "oesterreich": {
        const at = model.courier.find((row) => row.country === "AT" && row.band === "over_2kg" && row.to === "");
        const oldAt = model.courier.find((row) => row.country === "AT" && row.band === "over_2kg" && row.to !== "");
        const nl = model.courier.find((row) => row.country === "NL" && row.band === "over_2kg" && row.to === "");
        return (
          <div className="w07-rows" data-w07-rows="">
            {at && oldAt ? <p>{fmt.t(copy.austria.rowAt, { date: fmt.date(at.from), service: at.service, days: fmt.days(at.daysMin, at.daysMax), cost: at.cost, oldService: oldAt.service, oldDays: fmt.days(oldAt.daysMin, oldAt.daysMax) })}</p> : null}
            {opened && nl ? <p>{fmt.t(copy.austria.rowNl, { date: fmt.date(nl.from), days: fmt.days(nl.daysMin, nl.daysMax) })}</p> : null}
          </div>
        );
      }
      case "eigene-quellen":
        return <OwnPanel copy={copy} fmt={fmt} sources={sources} change={change} onSource={toggleSource} onChange={setChange} />;
      default:
        return null;
    }
  };

  const suspectChips = (
    <div className="w07-picks" role="group" aria-label={copy.bohren.group} data-w07-suspects="">
      {SUSPECTS.map((entry) => (
        <GlasChip key={entry.id} kind="filter" selected={suspect === entry.id} onClick={() => pickSuspect(entry.id)}>
          {fmt.t(copy.bohren.suspects[entry.id].chip, { date: fmt.date({ deploy: facts.deployDate, meta: facts.metaDate, payment: facts.paymentDate, goods_demand: facts.firstLowDay, delivery: facts.boundary }[entry.id]) })}
        </GlasChip>
      ))}
    </div>
  );
  const joinSlider = (
    <div className="w07-slider"><GlasSlider
      label={copy.join.sliderLabel}
      value={joinAt}
      min={Math.max(0, boundary - 18)}
      max={Math.min(count - 1, boundary + 18)}
      step={1}
      bigStep={7}
      onChange={setJoinAt}
      format={(value) => fmt.t(copy.join.sliderValue, { date: fmt.date(series.days[value] as string) })}
      valueText={(value) => fmt.t(copy.join.sliderValue, { date: fmt.date(series.days[value] as string) })}
    /></div>
  );

  const controls = (): ReactNode => {
    switch (view) {
      case "verdacht":
        return (
          <>
            <div className="w07-picks" role="group" aria-label={copy.verdacht.group} data-w07-layers="">
              {STRATUM_ORDER.map((id) => (
                <GlasChip key={id} kind="filter" selected={layer === id} onClick={() => pickLayer(id)}>
                  {copy.strata[id]}
                </GlasChip>
              ))}
              {!layer && !kept ? (
                <GlasButton
                  variant="plain"
                  size="compact"
                  onClick={() => {
                    clock.commit();
                    clock.seek(clock.index + 1, "user");
                  }}
                  data-w07-commit="skip"
                >
                  {copy.verdacht.skip}
                </GlasButton>
              ) : null}
            </div>
            {layer && !kept ? (
              <div className="w07-slider"><GlasSlider
                label={copy.verdacht.sliderLabel}
                value={threshold}
                min={5}
                max={90}
                step={5}
                bigStep={10}
                onChange={setThreshold}
                format={(value) => fmt.t(copy.verdacht.sliderValue, { n: value })}
                valueText={(value) => fmt.t(copy.verdacht.sliderValue, { n: value })}
                hint={copy.verdacht.sliderHint}
              /></div>
            ) : null}
            {layer && !kept ? (
              <GlasButton
                variant="prominent"
                size="compact"
                onClick={() => {
                  setKept(true);
                  clock.commit();
                }}
                data-w07-commit="keep"
              >
                {copy.verdacht.keep}
              </GlasButton>
            ) : null}
          </>
        );
      case "bohren":
        return suspectChips;
      case "verbinden":
        return joinSlider;
      case "oesterreich":
        return (
          <>
            <div className="w07-slider"><GlasSlider
              label={copy.austria.sliderLabel}
              value={guess}
              min={Math.max(0, atTruth - 8)}
              max={Math.min(count - 1, atTruth + 8)}
              step={1}
              bigStep={7}
              disabled={opened}
              onChange={setGuess}
              format={(value) => fmt.t(copy.austria.sliderValue, { date: fmt.date(series.days[value] as string) })}
              valueText={(value) => fmt.t(copy.austria.sliderValue, { date: fmt.date(series.days[value] as string) })}
            /></div>
            {opened ? null : (
              <GlasButton variant="prominent" size="compact" onClick={() => setOpened(true)} data-w07-open="">
                {copy.austria.open}
              </GlasButton>
            )}
          </>
        );
      case "free":
        return (
          <>
            {suspectChips}
            {joinSlider}
          </>
        );
      default:
        return null;
    }
  };

  const feld = feldFor("tide", [
    { x: 0.2, y: 0.4 },
    { x: 0.8, y: 0.5 },
    { x: 0.5, y: view === "digest" ? 0.5 : 0.96 },
  ]);

  const dim = view === "eigene-quellen" ? STRATUM_ORDER.filter((id) => !sources.includes(id)) : view === "bohren" && suspect ? STRATUM_ORDER.filter((id) => id !== SUSPECTS.find((entry) => entry.id === suspect)?.stratum) : [];

  const sideNode = view === "digest" ? null : side();
  const stageBody =
    view === "digest" ? (
      <div className="w07-digest" data-w07-digest="">
        <DigestCard model={model} copy={copy} fmt={fmt} asOf={DIGEST_DAY} />
        <div className="w07-digest-side">
          <TakeHome model={model} copy={copy} fmt={fmt} files={files} />
          {recorded ? null : <NotRecorded copy={copy} />}
        </div>
      </div>
    ) : (
      <>
        <div className="w07-main">
          <Section
            model={model}
            copy={copy}
            fmt={fmt}
            fill={fill}
            pick={view === "verdacht" ? layer : null}
            dim={dim}
            terrain={view === "oesterreich" && opened ? "at" : "de"}
            lowDay={view === "zeitachse" || view === "bohren"}
            label={copy.stageLabel}
          >
            {overlays()}
          </Section>
          {view === "verdacht" ? <p className="w07-total">{fmt.t(copy.verdacht.total, { rows: fmt.int(totalRows) })}</p> : null}
        </div>
        {sideNode ? <div className="w07-side">{sideNode}</div> : null}
      </>
    );

  return (
    <div className="w07" data-w07-view={view} ref={stageRef}>
      <DemoGlasStage
        label={copy.stageLabel}
        feld={feld}
        className="w07-stage"
        restartInDock
        dock={
          <DemoDock className="w07-dock" compact restart>
            {clock.phase === "intro" ? null : <DockCaption sentences={caption} more={copy.captionMore} less={copy.captionLess} />}
            {clock.phase === "intro" ? null : controls()}
          </DemoDock>
        }
      >
        <div className="w07-data" data-view={view} data-w07-data={view} data-side={sideNode ? "" : undefined}>
          {stageBody}
        </div>
      </DemoGlasStage>
    </div>
  );
}
