/**
 * Every number the W08 demo draws equals the answer key of the kit it ships with: the model reads the kit's data files of
 * the zip again (its own parsers, no code of the kit generator) and meets answers/expected.json, and the alert rule it
 * draws meets the alerts the answer key counts.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { modelFor, rawKit } from "./kit";
import { applyRuns, conditionPasses, ownSheet, secondsOf, snapshotAt, targetFor, triggerFor } from "./model";

const clock = (at: number): string => new Date(at * 1000).toISOString().slice(11, 16);

describe.each(["en", "de"] as const)("the %s model against answers/expected.json", (locale) => {
  const raw = rawKit(locale);
  const key = raw.expected;
  const model = modelFor(locale);

  it("counts the services, the actions, the checks, the deployments and the log", () => {
    expect(model.services).toHaveLength(key["rows.services"] as number);
    expect(model.actions).toHaveLength(key["rows.actions"] as number);
    expect(model.checks).toHaveLength(key["rows.checks"] as number);
    expect(model.deployments).toHaveLength(key["rows.deployments"] as number);
    expect(model.log).toHaveLength(key["rows.checks_24h"] as number);
    expect(model.facts.windowStart).toBe(secondsOf(key["data.window_start"] as string));
  });

  it("gives every service the target, the region and the trigger of the key", () => {
    for (const service of model.services) {
      const target = targetFor(service);
      expect(target, service.id).toBe(key[`zielkarte.${service.id}.ziel`]);
      expect(triggerFor(target), service.id).toBe(key[`zielkarte.${service.id}.trigger`]);
      expect(key[`zielkarte.${service.id}.region`]).toBe("eu_named");
    }
  });

  it("sorts the twelve actions as the key does", () => {
    expect(model.actions.filter((action) => action.alone).map((action) => action.id)).toEqual(key["actions.allein"]);
    expect(model.actions.filter((action) => !action.alone).map((action) => action.id)).toEqual(key["actions.fragen"]);
    expect(model.actions.filter((action) => action.alone)).toHaveLength(key["actions.allein_count"] as number);
  });

  it("reads the toy script: three sections, two rows in section 2, the second run changes none after the fix", () => {
    expect(model.apply.sections).toBe(key["apply.sections"]);
    expect(model.apply.rows).toBe(key["apply.section2.rows_after"]);
    expect(model.apply.asksFirst).toBe(false);
    const fixed = applyRuns(model.apply, true);
    expect(fixed.secondChanges).toBe(key["apply.section2.second_run_changes_after_fix"]);
    expect(fixed).toMatchObject({ ok: 3, open: 0, fail: 0 });
    const shipped = applyRuns(model.apply, false);
    expect(shipped.secondChanges).toBe(model.apply.rows);
    expect(shipped).toMatchObject({ ok: 2, fail: 1 });
  });

  it("splits the claims as the key does and lets the right token through the right condition", () => {
    const claims = model.claims;
    expect(claims.count).toBe(key["claims.count"]);
    expect(claims.same).toEqual(key["claims.same"]);
    expect(claims.differ).toEqual(key["claims.differ"]);
    expect(Number(claims.a.repository_owner_id)).toBe(key["claims.owner_id"]);
    expect(Number(claims.a.repository_id)).toBe(key["claims.repo_id"]);
    expect(claims.today).toBe(key["claims.old_condition"]);
    expect(claims.options.find((option) => option.id === "today")?.passes).toEqual({ a: true, b: true });
    expect([claims.options[0], claims.options[1]].filter((option) => option?.passes.a && option.passes.b)).toHaveLength(2);
    expect(claims.options.filter((option) => option.passes.a && option.passes.b)).toHaveLength(key["claims.workflows_allowed_today"] as number);
    const release = claims.options.find((option) => option.id === "release");
    const check = claims.options.find((option) => option.id === "check");
    expect(release?.condition).toBe(key["claims.new_condition"]);
    expect(check?.condition).toBe(key["claims.new_condition_check"]);
    expect(release?.passes).toEqual({ a: true, b: false });
    expect(check?.passes).toEqual({ a: false, b: true });
    expect(claims.workflows).toEqual({ a: key["claims.deploy_workflow"], b: key["claims.check_workflow"] });
    expect(conditionPasses('assertion.ref == "x"', { ref: "y" })).toBe(false);
  });

  it("finds the one blocking check and nine advisory ones", () => {
    const blocking = model.checks.filter((check) => check.misses.length === 0);
    expect(blocking.map((check) => check.name)).toEqual([key["checks.blocking"]]);
    expect(model.checks.length - blocking.length).toBe(key["checks.advisory_count"]);
    const trap = model.checks.find((check) => check.name === key["checks.trap_main"]);
    expect(trap?.misses).toEqual(["head"]);
    expect(model.facts.maxMinutes).toBe(key["rules.block_max_min"]);
    expect(model.facts.maxFlakePct).toBe(key["rules.block_max_flake_pct"]);
  });

  it("finds the way back of the planted service and the release that replaced it", () => {
    expect(model.facts.service).toBe(key["planted.service"]);
    expect(model.rollback.revision).toBe(key["rollback.revision"]);
    expect(model.rollback.digest).toBe(key["rollback.digest"]);
    expect(model.rollback.current).toBe(key["planted.revision"]);
    const skipped = model.deployments.find((row) => row.service === model.facts.service && row.revision === key["rollback.skipped"]);
    expect(skipped?.state).toBe("failed");
    expect(skipped?.trafficTo).toBe(0);
    const promote = model.deployments.find((row) => row.revision === key["planted.revision"] && row.service === model.facts.service);
    expect(promote?.ts).toBe(key["planted.promote_ts"]);
    expect(promote?.commit).toBe(key["planted.commit"]);
  });

  it("finds the false green, the silent beats, the dropped runs and the six alerts", () => {
    expect(model.firstFalseGreen).toBe(secondsOf(key["false_green.first_ts"] as string));
    expect(clock(model.firstFalseGreen)).toBe(`${String(key["false_green.hour_utc"]).padStart(2, "0")}:30`);
    expect(model.alerts).toHaveLength(key["alerts.count"] as number);
    expect(model.alerts.filter((alert) => alert.component === "erinnerungen" && alert.kind === "silent")).toHaveLength(key["alerts.job_silent"] as number);
    expect(model.alerts.filter((alert) => alert.kind === "down").map((alert) => alert.at)).toEqual([secondsOf(key["booking.first_503_ts"] as string)]);
    const board = model.alerts.find((alert) => alert.kind === "silent" && alert.component === "auftragsboard");
    expect(board?.at).toBe(secondsOf(key["heartbeat.alert_ts"] as string));
    expect(model.alerts.filter((alert) => !alert.needsRule)).toHaveLength(1);
    expect(model.facts.appSilenceMin).toBe(model.facts.appBeatMin * model.facts.factor);
    expect(model.facts.jobSilenceMin).toBe(model.facts.jobBeatMin * model.facts.factor);
    expect(model.log.filter((event) => event.component === "erinnerungen" && event.kind === "hb")).toHaveLength(48 - (key["job.dropped_runs"] as number));
    expect(model.log.filter((event) => event.status === 503)).toHaveLength(key["booking.count_503"] as number);
  });

  it("shows a green dashboard and a sign-in page from the first false green on", () => {
    const before = snapshotAt(model.log, model.firstFalseGreen - 600, model.rules);
    const after = snapshotAt(model.log, model.firstFalseGreen, model.rules);
    const board = (shot: typeof before) => shot.rows.find((row) => row.component === "auftragsboard");
    expect(board(before)?.onSignIn).toBe(false);
    expect(board(after)?.onSignIn).toBe(true);
    expect(after.dashboardGreen).toBe(true);
    const late = snapshotAt(model.log, secondsOf(key["booking.first_503_ts"] as string), model.rules);
    expect(late.dashboardGreen).toBe(false);
    const quiet = snapshotAt(model.log, secondsOf(key["heartbeat.gap_start"] as string) + 1200, model.rules);
    expect(quiet.rows.find((row) => row.component === "auftragsboard")?.silent).toBe(true);
    expect(quiet.dashboardGreen).toBe(true);
  });

  it("carries the prompts and the instructions of the kit word for word", () => {
    expect(model.prompts.step5).toBe(raw.prompts.step5);
    expect(model.prompts.step5.length).toBeGreaterThan(40);
    expect(model.instructions).toContain(locale === "en" ? "Silence is the alert" : "Stille ist der Alarm");
    expect(model.instructions).toBe(raw.instructions);
  });
});

describe("the visitor's own services", () => {
  it("count what follows from the routes, and nothing else", () => {
    expect(ownSheet({ web_platform: 2, postgres: 1, container_service: 1, container_job: 1 })).toEqual({ services: 5, promotions: 3, migrations: 1, silenceAlerts: 2, pathChecks: 1 });
    expect(ownSheet({ web_platform: 0, postgres: 0, container_service: 0, container_job: 0 }).services).toBe(0);
  });
});
