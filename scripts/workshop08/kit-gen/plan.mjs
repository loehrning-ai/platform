/**
 * The plan of the invented company "Birkenhof Software UG (erfunden)" (five people, six small apps; the kit lists the
 * four services of one app, Auftrag): the window of the log, the rules, the four services, the twelve actions, the ten
 * checks, the model constants of the generator and the target bands the seed must satisfy. Everything here is invented
 * for the exercise.
 *
 * The target bands were written BEFORE the seed search (see CHANGELOG.md of the kit): the search only picks a seed
 * for which every band holds; it never moves a band.
 */

/** The chosen seed (written by seed-search.mjs; the attempts are in the kit's CHANGELOG.md). */
export const SEED = 3;
/** What seed-search.mjs found (bands first, search second): seeds 1 to 120, the one nearest the band middles is chosen. */
export const SEED_SEARCH = { from: 1, to: 120, fits: [1, 3, 5, 6, 7, 10, 11, 12, 13, 14, 17, 20, 23, 24, 28, 30, 31, 32, 33, 38, 40, 41, 45, 46, 50, 60, 62, 63, 65, 74, 75, 76, 78, 79, 81, 82, 84, 88, 93, 96, 97, 100, 103, 105, 106, 107, 108, 109, 110, 113, 115, 116, 117, 118, 119], chosen: 3 };

/** The day the vendor and legal facts were read; it names the facts file (FACTS-2026-12-06.md). */
export const READ_DAY = "2026-12-06";
export const FACTS_FILE = `FACTS-${READ_DAY}.md`;

export const COMPANY = {
  name: "Birkenhof Software UG (erfunden)",
  people: 5,
  apps: 6,
  domain: "birkenhof.example",
  issuer: "https://token.ci.example",
  alert: "bereitschaft@birkenhof.example",
  owner: "birkenhof",
  repo: "auftragsboard",
};

/** The 24 hour log: Monday 30 November 2026 06:00 UTC to Tuesday 1 December 2026 06:00 UTC (winter time: Berlin is one hour later). */
export const WINDOW = { start: "2026-11-30T06:00:00Z", end: "2026-12-01T06:00:00Z", hours: 24 };
/** Seconds between two uptime checks and two app heartbeats, and between two job slots. */
export const SLOT_S = 600;
export const JOB_SLOT_S = 1800;
/** Seconds after the slot at which the second uptime series and the app heartbeats are written. */
export const BOOKING_OFFSET_S = 120;
export const HEARTBEAT_OFFSET_S = 30;
/** The latest a job heartbeat may come after its slot, in seconds. */
export const JOB_DELAY_MAX_S = 720;

/** The rules the kit prints (project-instructions.md) and every count uses. */
export const RULES = {
  block_max_min: 5,
  block_max_flake_pct: 1,
  silence_factor: 1.5,
  audience: "https://iam.birkenhof.example/pools/ci",
  board_path: "/healthz",
  login_path: "/anmelden",
};

/** The four services of the app Auftrag. target and trigger are the answer of step 1. */
export const SERVICES = [
  { service: "buchungsseite", public: "yes", login: "no", stateful: "no", scheduled: "no", target: "web_platform", trigger: "commit_then_promote" },
  { service: "kundendaten", public: "no", login: "yes", stateful: "yes", scheduled: "no", target: "postgres", trigger: "migration_by_person" },
  { service: "auftragsboard", public: "no", login: "yes", stateful: "no", scheduled: "no", target: "container_service", trigger: "commit_then_promote" },
  { service: "erinnerungen", public: "no", login: "no", stateful: "yes", scheduled: "every_30_min", target: "container_job", trigger: "schedule" },
];
/** Persons per month: only the booking page is a band; the others are fixed. */
export const PEOPLE = { kundendaten: 0, auftragsboard: 5, erinnerungen: 0 };

/** The twelve actions of step 2, in the two editions' words. A01 to A07 Claude alone, A08 to A12 ask first. */
export const ACTIONS = [
  { id: "A01", effect: "reads", de: "Logs der letzten 24 Stunden lesen", en: "Read the logs of the last 24 hours" },
  { id: "A02", effect: "reads", de: "Aktuelle Revision und Verkehr anzeigen", en: "Show the current revision and traffic" },
  { id: "A03", effect: "reads", de: "Ergebnis der Prüfungen auf dem Commit lesen", en: "Read the result of the checks on the commit" },
  { id: "A04", effect: "drafts", de: "Skript für den Rückweg entwerfen", en: "Draft a script for the way back" },
  { id: "A05", effect: "drafts", de: "Alarmregel entwerfen", en: "Draft an alert rule" },
  { id: "A06", effect: "builds_new", de: "Image für den Commit bauen und mit Digest ablegen", en: "Build the image for the commit and store it with its digest" },
  { id: "A07", effect: "builds_new", de: "Vorschau-Stand ohne Verkehr bereitstellen", en: "Set up a preview stand without traffic" },
  { id: "A08", effect: "changes_running", de: "Verkehr auf den neuen Stand des Auftragsboards legen", en: "Move traffic to the new stand of the Auftragsboard" },
  { id: "A09", effect: "changes_running", de: "Auf den vorigen Digest zurückrollen", en: "Roll back to the previous digest" },
  { id: "A10", effect: "deletes_data", de: "Alte Tabelle in der Datenbank löschen", en: "Delete an old table in the database" },
  { id: "A11", effect: "changes_access", de: "Rolle eines Dienstkontos erweitern", en: "Widen the role of a service account" },
  { id: "A12", effect: "changes_running", de: "Zeitplan des Erinnerungsjobs ändern", en: "Change the schedule of the reminder job" },
];
export const ALONE_EFFECTS = ["reads", "drafts", "builds_new"];

/** The ten checks. dur and flake are [min, max] bands for the generator; flake in tenths of a percent is drawn from the band. */
export const CHECKS = [
  { name: "smoke-kopf", runs_on: "head", dur: [2, 4], flake: [0.2, 0.9], covers: "user_path" },
  { name: "smoke-main", runs_on: "default_branch", dur: [2, 4], flake: [0.2, 0.9], covers: "user_path" },
  { name: "e2e-browser", runs_on: "head", dur: [14, 22], flake: [10, 16], covers: "user_path" },
  { name: "a11y-scan", runs_on: "head", dur: [7, 12], flake: [0.2, 0.8], covers: "user_path" },
  { name: "visual-diff", runs_on: "head", dur: [2, 4], flake: [3, 8], covers: "user_path" },
  { name: "lint", runs_on: "head", dur: [1, 1], flake: [0, 0], covers: "code" },
  { name: "unit-tests", runs_on: "head", dur: [3, 5], flake: [0.2, 0.8], covers: "code" },
  { name: "migration-dryrun", runs_on: "head", dur: [2, 4], flake: [0.1, 0.6], covers: "data" },
  { name: "load-nightly", runs_on: "nightly", dur: [20, 35], flake: [2, 6], covers: "user_path" },
  { name: "dependency-audit", runs_on: "nightly", dur: [3, 6], flake: [0, 0], covers: "code" },
];
export const BLOCKING = "smoke-kopf";
export const TRAP_MAIN = "smoke-main";

/** The words that decide the grading of step 1: a region is an EU place by name, never the default and never the group "Europe". */
export const EU_PLACES = ["Frankfurt", "Dublin", "Irland", "Paris", "Stockholm", "Niederlande", "Amsterdam", "Ireland", "Netherlands"];
export const NOT_EU_PLACES = ["London", "Zürich", "Zurich", "USA", "Washington", "Europe", "Standard", "default"];

/** The three sections of the toy script apply.sh, and the section that carries the defect. */
export const APPLY = { sections: 3, section_fix: 2, accounts: ["sa-deploy", "sa-check"] };

/**
 * Target bands (written before the seed search; the search only checks them).
 * A [low, high] pair is an inclusive band; the other entries are the exact value the generator is built to give.
 */
export const BAND = {
  people_buchungsseite: [1200, 2400],
  promote_minute_of_day: [8 * 60 + 40, 11 * 60 + 20],
  promote_minute_in_hour: [5, 45],
  gap_after_promote_min: [20, 80],
  heartbeat_gap_slots: [12, 18],
  job_dropped_runs: [5, 9],
  job_gap_events_min: 3,
  checks_24h_lines: [450, 465],
  booking_503_count: 2,
  checks_blocking_count: 1,
};
