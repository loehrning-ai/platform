/**
 * What the W08 demo draws, computed from the kit's own files: the four services and the way each one ships, the twelve
 * actions, the toy script and its second run, the two sets of claims and the conditions that let a token in, the ten
 * checks, the deployments, and the 24 hour log with its false green and its silent beats. Plain data in, plain data
 * out, no clock and no network: the same numbers on the server and in the browser. It reads the files itself (its own
 * parsers) and shares nothing with the kit's generator or its recount; oracle.test.ts holds every number to
 * answers/expected.json.
 */

import { parseTable } from "./csv";

export const TARGETS = ["web_platform", "postgres", "container_service", "container_job"] as const;
export type TargetId = (typeof TARGETS)[number];
export const TRIGGERS = ["commit_then_promote", "migration_by_person", "schedule"] as const;
export type TriggerId = (typeof TRIGGERS)[number];

export interface Service {
  readonly id: string;
  readonly isPublic: boolean;
  readonly login: boolean;
  readonly stateful: boolean;
  /** "every_30_min" or null. */
  readonly schedule: string | null;
  readonly people: number;
}

/** The rule of step 1: a schedule makes a job, state makes a database, a login a container service, the rest a web platform. */
export function targetFor(service: Pick<Service, "stateful" | "login" | "schedule">): TargetId {
  if (service.schedule) return "container_job";
  if (service.stateful) return "postgres";
  if (service.login) return "container_service";
  return "web_platform";
}

export function triggerFor(target: TargetId): TriggerId {
  return target === "postgres" ? "migration_by_person" : target === "container_job" ? "schedule" : "commit_then_promote";
}

/** One line of the kit's text files, as the raw kit hands them over. */
export interface RawKit {
  readonly expected: Readonly<Record<string, unknown>>;
  readonly services: string;
  readonly actions: string;
  readonly checks: string;
  readonly deployments: string;
  readonly log: string;
  readonly claimsA: string;
  readonly claimsB: string;
  readonly bindings: string;
  readonly apply: string;
  readonly instructions: string;
  readonly prompts: Readonly<Record<"step1" | "step2" | "step3" | "step4" | "step5" | "ownApp", string>>;
}

/* ---- services ---- */

export function parseServices(text: string): readonly Service[] {
  return parseTable(text).map((row) => ({
    id: row.service ?? "",
    isPublic: row.public === "yes",
    login: row.login === "yes",
    stateful: row.stateful === "yes",
    schedule: row.scheduled && row.scheduled !== "no" ? row.scheduled : null,
    people: Number(row.people ?? 0),
  }));
}

/* ---- actions and the toy script ---- */

export interface Action {
  readonly id: string;
  readonly text: string;
  /** True when Claude may do it alone (the answer key). */
  readonly alone: boolean;
}

export function parseActions(text: string, alone: readonly string[]): readonly Action[] {
  return parseTable(text).map((row) => ({ id: row.id ?? "", text: row.action ?? "", alone: alone.includes(row.id ?? "") }));
}

export interface ApplyModel {
  /** The rows section 2 adds on a first run. */
  readonly rows: number;
  /** True when section 2 asks first (`have ... ||`) before it adds. */
  readonly asksFirst: boolean;
  /** Changes of the whole script on a first run: sections 1, 2 and 3 together. */
  readonly firstRunChanges: number;
  readonly sections: number;
}

/** Reads apply.sh: section 2's rows and whether it asks first, and how many rows the other sections add. */
export function parseApply(script: string): ApplyModel {
  const body = (n: number): string => new RegExp(`section_${n}\\(\\) \\{([\\s\\S]*?)\\n\\}`).exec(script)?.[1] ?? "";
  const rowsOf = (section: string): number => {
    const list = /for \w+ in ([^;]+);/.exec(section)?.[1];
    return list ? [...list.matchAll(/"[^"]*"|\S+/g)].length : 1;
  };
  const sections = [...script.matchAll(/^run (\d) /gm)].length;
  const asks = (section: string): boolean => /have\s+"\$STATE\/\w+\.txt"/.test(section);
  const one = body(1);
  const two = body(2);
  const three = body(3);
  return { rows: rowsOf(two), asksFirst: asks(two), firstRunChanges: rowsOf(one) + rowsOf(two) + rowsOf(three), sections };
}

export interface ApplyRun {
  readonly firstChanges: number;
  readonly secondChanges: number;
  readonly ok: number;
  readonly open: number;
  readonly fail: number;
}

/** What the toy script does on two runs in a row, with section 2 as shipped or with the fix (ask first). */
export function applyRuns(model: ApplyModel, fixed: boolean): ApplyRun {
  const asks = fixed || model.asksFirst;
  const sectionTwoAgain = asks ? 0 : model.rows;
  return {
    firstChanges: model.firstRunChanges,
    secondChanges: sectionTwoAgain,
    ok: model.sections - (sectionTwoAgain > 0 ? 1 : 0),
    open: 0,
    fail: sectionTwoAgain > 0 ? 1 : 0,
  };
}

/* ---- claims and the conditions that let a token in ---- */

export type Claims = Readonly<Record<string, string>>;

export interface Binding {
  readonly id: string;
  /** The condition as the kit's bindings.txt writes it (today) or as the pin adds. */
  readonly condition: string;
  /** Which of the two tokens pass it: "a" is the release workflow, "b" the check workflow. */
  readonly passes: { readonly a: boolean; readonly b: boolean };
}

/** True when every `assertion.<claim> == "<value>"` part of the condition holds for the claims. */
export function conditionPasses(condition: string, claims: Claims): boolean {
  return condition.split("&&").every((part) => {
    const match = /^\s*assertion\.(\w+)\s*==\s*"([^"]*)"\s*$/.exec(part);
    return match !== null && claims[match[1] as string] === match[2];
  });
}

export interface ClaimsModel {
  readonly a: Claims;
  readonly b: Claims;
  readonly count: number;
  readonly same: readonly string[];
  readonly differ: readonly string[];
  /** The condition the bindings file gives sa-deploy today. */
  readonly today: string;
  /** The four conditions the visitor can bind an account to, in a fixed order: today, sub, release file, check file. */
  readonly options: readonly Binding[];
  readonly workflows: { readonly a: string; readonly b: string };
}

const fileOf = (ref: string): string => (/\/([^/@]+)@/.exec(ref)?.[1] ?? ref);

export function claimsModel(rawA: string, rawB: string, bindings: string): ClaimsModel {
  const a = JSON.parse(rawA) as Claims;
  const b = JSON.parse(rawB) as Claims;
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
  const same = keys.filter((key) => a[key] === b[key]);
  const differ = keys.filter((key) => a[key] !== b[key]);
  const today = /^sa-deploy:\s*(.+)$/m.exec(bindings)?.[1]?.trim() ?? "";
  const build = (id: string, condition: string): Binding => ({ id, condition, passes: { a: conditionPasses(condition, a), b: conditionPasses(condition, b) } });
  const options = [
    build("today", today),
    build("sub", `${today} && assertion.sub == "${a.sub ?? ""}"`),
    build("release", `${today} && assertion.workflow_ref == "${a.workflow_ref ?? ""}"`),
    build("check", `${today} && assertion.workflow_ref == "${b.workflow_ref ?? ""}"`),
  ];
  return { a, b, count: keys.length, same, differ, today, options, workflows: { a: fileOf(a.workflow_ref ?? ""), b: fileOf(b.workflow_ref ?? "") } };
}

/* ---- checks and deployments ---- */

export type Criterion = "head" | "minutes" | "flake" | "path";

export interface Check {
  readonly id: string;
  readonly name: string;
  readonly runsOn: string;
  readonly minutes: number;
  readonly flakePct: number;
  readonly covers: string;
  /** The criteria of the one blocking check it misses; empty for the check that may block. */
  readonly misses: readonly Criterion[];
}

export function parseChecks(text: string, maxMinutes: number, maxFlakePct: number): readonly Check[] {
  return parseTable(text).map((row) => {
    const minutes = Number(row.duration_min);
    const flakePct = Number(row.flake_pct);
    const misses: Criterion[] = [];
    if (row.runs_on !== "head") misses.push("head");
    if (!(minutes <= maxMinutes)) misses.push("minutes");
    if (!(flakePct <= maxFlakePct)) misses.push("flake");
    if (row.covers !== "user_path") misses.push("path");
    return { id: row.id ?? "", name: row.name ?? "", runsOn: row.runs_on ?? "", minutes, flakePct, covers: row.covers ?? "", misses };
  });
}

export interface Deployment {
  readonly ts: string;
  readonly service: string;
  readonly revision: string;
  readonly commit: string;
  readonly digest: string | null;
  readonly event: string;
  readonly trafficTo: number | null;
  readonly prev: string | null;
  readonly state: string;
  readonly check: string | null;
}

export function parseDeployments(text: string): readonly Deployment[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const row = JSON.parse(line) as Record<string, unknown>;
      return {
        ts: String(row.ts),
        service: String(row.service),
        revision: String(row.revision),
        commit: String(row.commit),
        digest: typeof row.digest === "string" ? row.digest : null,
        event: String(row.event),
        trafficTo: typeof row.traffic_to === "number" ? row.traffic_to : null,
        prev: typeof row.prev === "string" ? row.prev : null,
        state: String(row.state),
        check: typeof row.check === "string" ? row.check : null,
      };
    });
}

export interface WayBack {
  /** The revision that carries the traffic now. */
  readonly current: string;
  /** The revision the traffic came from, and its digest. */
  readonly revision: string;
  readonly digest: string;
}

/** The way back of a service: the previous revision of its last good promotion, with the digest it was built with. */
export function wayBack(deployments: readonly Deployment[], service: string): WayBack | null {
  const mine = deployments.filter((row) => row.service === service);
  const digests = new Map<string, string>();
  let current = "";
  let prev = "";
  for (const row of mine) {
    if (row.digest) digests.set(row.revision, row.digest);
    if (row.event === "promote" && row.state === "ok") {
      current = row.revision;
      prev = row.prev ?? "";
    }
  }
  const digest = digests.get(prev);
  return current && prev && digest ? { current, revision: prev, digest } : null;
}

/* ---- the 24 hour log ---- */

export interface LogEvent {
  readonly t: string;
  readonly at: number;
  readonly kind: "uptime" | "hb";
  readonly component: string;
  readonly status: number | null;
  readonly path: string | null;
}

/** Seconds since 1970 of an ISO time like 2026-11-30T10:30:00Z (no Date object: the same on every machine). */
export function secondsOf(iso: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z$/.exec(iso);
  if (!match) throw new Error(`not an ISO time: ${iso}`);
  const [, y, mo, d, h, mi, s] = match.map(Number) as [number, number, number, number, number, number, number];
  return Date.UTC(y, mo - 1, d, h, mi, s) / 1000;
}

export function parseLog(text: string): readonly LogEvent[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const row = JSON.parse(line) as Record<string, unknown>;
      return {
        t: String(row.t),
        at: secondsOf(String(row.t)),
        kind: row.k === "hb" ? ("hb" as const) : ("uptime" as const),
        component: String(row.c),
        status: typeof row.s === "number" ? row.s : null,
        path: typeof row.p === "string" ? row.p : null,
      };
    });
}

export interface Rules {
  readonly boardPath: string;
  readonly appBeatMin: number;
  readonly jobBeatMin: number;
  readonly factor: number;
}

export interface Alert {
  /** When the rule fires. */
  readonly at: number;
  readonly kind: "down" | "false-green" | "silent";
  readonly component: string;
  /** Needs the path check or the missing-row rule; the dashboard's status code alone raises only "down". */
  readonly needsRule: boolean;
}

/** The beat interval of a component in minutes: the reminder job beats on its schedule, the app on its own. */
export const beatLimitSeconds = (component: string, rules: Rules): number => Math.round((component === "erinnerungen" ? rules.jobBeatMin : rules.appBeatMin) * rules.factor * 60);

/**
 * The alerts of the window under the kit's rule: a status of 500 or more is down; the board answering anywhere but its
 * health path is a false green; a heartbeat that comes later than 1.5 times its interval has been silent since the
 * limit passed. An alert opens once and closes when the check is healthy again, so the next one is not swallowed.
 */
export function alertsOf(events: readonly LogEvent[], rules: Rules): readonly Alert[] {
  const alerts: Alert[] = [];
  const open = new Map<string, string>();
  const last = new Map<string, number>();
  for (const event of events) {
    if (event.kind === "uptime") {
      const bad = (event.status ?? 0) >= 500 ? "down" : event.component === "auftragsboard" && event.path !== rules.boardPath ? "false-green" : "";
      const was = open.get(event.component) ?? "";
      if (bad !== "" && was === "") alerts.push({ at: event.at, kind: bad as "down" | "false-green", component: event.component, needsRule: bad !== "down" });
      open.set(event.component, bad);
    } else {
      const before = last.get(event.component);
      const limit = beatLimitSeconds(event.component, rules);
      if (before !== undefined && event.at - before > limit) alerts.push({ at: before + limit, kind: "silent", component: event.component, needsRule: true });
      last.set(event.component, event.at);
    }
  }
  return alerts.sort((x, y) => x.at - y.at);
}

export interface Snapshot {
  readonly at: number;
  /** The dashboard: every uptime check so far answered below 500. */
  readonly dashboardGreen: boolean;
  /** Per component: the last uptime line (status and path) or null, and the minutes since its last beat or null. */
  readonly rows: readonly {
    readonly component: string;
    readonly status: number | null;
    readonly path: string | null;
    readonly beatAgeMin: number | null;
    readonly onSignIn: boolean;
    readonly silent: boolean;
    readonly down: boolean;
  }[];
}

/** The state of the log at one moment: what the dashboard shows and what the path and the beat show. */
export function snapshotAt(events: readonly LogEvent[], at: number, rules: Rules): Snapshot {
  const components = [...new Set(events.map((event) => event.component))];
  const rows = components.map((component) => {
    const mine = events.filter((event) => event.component === component && event.at <= at);
    const uptime = [...mine].reverse().find((event) => event.kind === "uptime") ?? null;
    const beat = [...mine].reverse().find((event) => event.kind === "hb") ?? null;
    const age = beat ? Math.floor((at - beat.at) / 60) : null;
    return {
      component,
      status: uptime?.status ?? null,
      path: uptime?.path ?? null,
      beatAgeMin: age,
      onSignIn: uptime !== null && component === "auftragsboard" && uptime.path !== rules.boardPath,
      silent: beat !== null && at - beat.at > beatLimitSeconds(component, rules),
      down: uptime !== null && (uptime.status ?? 0) >= 500,
    };
  });
  return { at, dashboardGreen: rows.every((row) => !row.down), rows };
}

/* ---- the model ---- */

export interface Model {
  readonly facts: {
    readonly company: string;
    readonly service: string;
    readonly commit: string;
    readonly revision: string;
    readonly promoteTs: string;
    readonly windowStart: number;
    readonly windowEnd: number;
    readonly maxMinutes: number;
    readonly maxFlakePct: number;
    readonly factor: number;
    readonly appBeatMin: number;
    readonly jobBeatMin: number;
    readonly appSilenceMin: number;
    readonly jobSilenceMin: number;
    readonly boardPath: string;
    readonly allowedToday: number;
    readonly droppedRuns: number;
    readonly gapEvents: number;
    readonly readDate: string;
    readonly fileCount: number;
  };
  readonly services: readonly Service[];
  readonly actions: readonly Action[];
  readonly apply: ApplyModel;
  readonly claims: ClaimsModel;
  readonly checks: readonly Check[];
  readonly deployments: readonly Deployment[];
  readonly rollback: WayBack;
  readonly log: readonly LogEvent[];
  readonly rules: Rules;
  readonly alerts: readonly Alert[];
  readonly firstFalseGreen: number;
  readonly instructions: string;
  readonly prompts: RawKit["prompts"];
}

const need = <T>(value: T | undefined | null, what: string): T => {
  if (value === undefined || value === null) throw new Error(`the kit's answer key has no ${what}`);
  return value;
};
const text = (key: string, expected: Readonly<Record<string, unknown>>): string => String(need(expected[key], key));
const number = (key: string, expected: Readonly<Record<string, unknown>>): number => Number(need(expected[key], key));

export function buildModel(raw: RawKit): Model {
  const e = raw.expected;
  const rules: Rules = { boardPath: text("rules.board_path", e), appBeatMin: number("rules.app_beat_min", e), jobBeatMin: number("rules.job_beat_min", e), factor: number("rules.silence_factor", e) };
  const log = parseLog(raw.log);
  const alerts = alertsOf(log, rules);
  const deployments = parseDeployments(raw.deployments);
  const planted = text("planted.service", e);
  const rollback = need(wayBack(deployments, planted), `way back for ${planted}`);
  const firstFalse = alerts.find((alert) => alert.kind === "false-green");
  return {
    facts: {
      company: text("planted.company", e),
      service: planted,
      commit: text("planted.commit", e),
      revision: text("planted.revision", e),
      promoteTs: text("planted.promote_ts", e),
      windowStart: secondsOf(text("data.window_start", e)),
      windowEnd: secondsOf(text("data.window_end", e)),
      maxMinutes: number("rules.block_max_min", e),
      maxFlakePct: number("rules.block_max_flake_pct", e),
      factor: rules.factor,
      appBeatMin: rules.appBeatMin,
      jobBeatMin: rules.jobBeatMin,
      appSilenceMin: number("rules.app_silence_min", e),
      jobSilenceMin: number("rules.job_silence_min", e),
      boardPath: rules.boardPath,
      allowedToday: number("claims.workflows_allowed_today", e),
      droppedRuns: number("job.dropped_runs", e),
      gapEvents: number("job.gap_events", e),
      readDate: text("facts.read_date", e),
      fileCount: number("kit.file_count", e),
    },
    services: parseServices(raw.services),
    actions: parseActions(raw.actions, e["actions.allein"] as readonly string[]),
    apply: parseApply(raw.apply),
    claims: claimsModel(raw.claimsA, raw.claimsB, raw.bindings),
    checks: parseChecks(raw.checks, number("rules.block_max_min", e), number("rules.block_max_flake_pct", e)),
    deployments,
    rollback,
    log,
    rules,
    alerts,
    firstFalseGreen: need(firstFalse, "false green in the log").at,
    instructions: raw.instructions,
    prompts: raw.prompts,
  };
}

/* ---- the visitor's own services: counts only ---- */

export interface OwnCounts {
  readonly web_platform: number;
  readonly postgres: number;
  readonly container_service: number;
  readonly container_job: number;
}

export interface OwnSheet {
  readonly services: number;
  /** Releases a person promotes after the check: web platform and container services. */
  readonly promotions: number;
  /** Changes of data a person applies by hand: one migration path per database. */
  readonly migrations: number;
  /** Missing-row alerts: one per container service (its beat) and one per job. */
  readonly silenceAlerts: number;
  /** Path checks for the services behind a login. */
  readonly pathChecks: number;
}

export function ownSheet(counts: OwnCounts): OwnSheet {
  return {
    services: counts.web_platform + counts.postgres + counts.container_service + counts.container_job,
    promotions: counts.web_platform + counts.container_service,
    migrations: counts.postgres,
    silenceAlerts: counts.container_service + counts.container_job,
    pathChecks: counts.container_service,
  };
}
