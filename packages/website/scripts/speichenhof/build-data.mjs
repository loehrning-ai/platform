// Builds the data files of the course from the specs, the written mails and
// the recorded answers of the model runs. `--check` compares, writes nothing.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ARTICLES } from "./articles.mjs";
import { CUSTOMERS } from "./customers.mjs";
import { buildWeek } from "./specs.mjs";

const OUT = new URL("../../src/features/courses/ai-native-firma/data/", import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const mails = read("./mails.json");
const week = buildWeek();
const SETUP_IDS = ["haiku-liste", "opus-liste", "haiku-wissen", "haiku-regeln"];

// ── Grading ────────────────────────────────────────────────────────────────
// r right: could be entered as it is. w wrong: a wrong order would have been
// entered. o open: the model gave no complete answer or asked, a person
// decides. m missing: the model left the mail out.
const key = (lines) => lines.map(([sku, n]) => `${sku}x${n}`).sort().join();
export function grade(testCase, answer, withRules) {
  if (!answer) return "m";
  const lines = answer.positionen ?? [];
  const action = withRules ? answer.aktion : lines.length ? "erfassen" : "leer";
  const complete = lines.every((l) => l.nr != null && l.stueck != null);
  const { expect } = testCase;
  if (expect.action === "erfassen") {
    if (action !== "erfassen" || !complete) return "o";
    const same = key(lines.map((l) => [l.nr, l.stueck])) === key(expect.lines);
    const address = !withRules || Boolean(answer.andere_adresse) === expect.address;
    return same && address ? "r" : "w";
  }
  if (withRules) return action === "erfassen" ? "w" : action === expect.action ? "r" : "o";
  return action === "leer" || !complete ? "o" : "w";
}

// ── The invented working week ──────────────────────────────────────────────
// Minutes a person needs for one order, by hand and when only checking a
// prepared one. Assumptions of this invented firm, not measured values.
const BY_HAND = { klar: 4, name: 6, karton: 6, auslauf: 8, gewohnheit: 7, adresse: 7, luecke: 12, andere: 5, falle: 8 };
const TO_CHECK = { klar: 1, name: 1.5, karton: 1.5, auslauf: 1.5, gewohnheit: 1.5, adresse: 2, luecke: 4, andere: 3, falle: 4 };
const size = (c) => c.lines?.length ?? c.expect.lines?.length ?? 0;
const byHand = (c) => BY_HAND[c.kind] + Math.max(0, size(c) - 1) * 1.5;
const toCheck = (c) => TO_CHECK[c.kind] + Math.max(0, size(c) - 1) * 0.5;

/** Works through the mails in order of arrival, only inside the time windows. */
function queue(windows, minutes, readyAfter) {
  let clock = 0;
  const open = (t) => {
    for (;;) {
      const day = Math.floor(t / 1440);
      const time = t - day * 1440;
      if (day % 7 > 4) {
        t = (day + 1) * 1440;
        continue;
      }
      const next = windows.find(([, to]) => time < to);
      if (!next) t = (day + 1) * 1440;
      else return Math.max(t, day * 1440 + next[0]);
      if (day > 20) throw new Error("The queue never empties.");
    }
  };
  return week.map((c) => {
    const start = open(Math.max(clock, c.arrival + readyAfter));
    clock = start + minutes(c);
    return [Math.round(start), Math.round(clock)];
  });
}
// By hand: two people share about seven hours a day beside telephone and counter.
const today = queue([[510, 660], [780, 1050]], byHand, 0);
// Prepared: Mehmet looks at the prepared orders five times a day.
const prepared = queue([[510, 540], [630, 660], [750, 780], [870, 900], [990, 1050]], toCheck, 2);

const hash = (text) => { let h = 7; for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const runs = Object.fromEntries(SETUP_IDS.map((id) => [id, read(`./runs/${id}.json`)]));
const grades = Object.fromEntries(SETUP_IDS.map((id) => [id, week.map((c) => grade(c, runs[id][c.id], id === "haiku-regeln")).join("")]));

const price = new Map(ARTICLES.map((a) => [a.sku, a.price]));
const files = {
  "articles.json": ARTICLES,
  "customers.json": CUSTOMERS,
  "week.json": {
    note: "One week of order mails at Speichenhof GmbH. The firm, the shops and the times are invented; the grades are results of real model runs of 26 December 2026.",
    ids: week.map((c) => c.id),
    shops: week.map((c) => CUSTOMERS.findIndex((shop) => shop.id === c.customer)),
    kinds: week.map((c) => c.kind),
    arrival: week.map((c) => c.arrival),
    lines: week.map(size),
    // Value of the goods in cents, at list price.
    value: week.map((c) => (c.expect.lines ?? []).reduce((all, [sku, amount]) => all + amount * price.get(sku), 0)),
    minutesByHand: week.map(byHand),
    minutesToCheck: week.map(toCheck),
    today,
    prepared,
    seed: week.map((c) => hash(c.id) % 1000),
    grades,
  },
  ...Object.fromEntries(["de", "en"].map((locale) => [
    `orders-${locale}.json`,
    week.map((c) => ({ id: c.id, customer: c.customer, kind: c.kind, ...mails[c.id][locale], expect: c.expect })),
  ])),
  "runs.json": Object.fromEntries(SETUP_IDS.map((id) => [id, week.map((c) => {
    const a = runs[id][c.id];
    if (!a) return null;
    return { ...(a.aktion ? { action: a.aktion } : {}), lines: (a.positionen ?? []).map((l) => [l.nr ?? null, l.stueck ?? null]), ...(a.andere_adresse ? { address: true } : {}), ...(a.grund ? { reason: a.grund } : {}) };
  })])),
};

const check = process.argv.includes("--check");
mkdirSync(OUT, { recursive: true });
for (const [name, value] of Object.entries(files)) {
  const url = new URL(name, OUT);
  const text = `${JSON.stringify(value)}\n`;
  if (!check) writeFileSync(url, text);
  else if (!existsSync(url) || readFileSync(url, "utf8") !== text) throw new Error(`${name} differs. Run scripts/speichenhof/build-data.mjs.`);
}
const sum = (list) => list.reduce((a, b) => a + b, 0);
const waits = (spans) => week.map((c, i) => spans[i][1] - c.arrival).sort((a, b) => a - b);
const facts = (spans, minutes) => ({ hours: +(sum(week.map(minutes)) / 60).toFixed(1), medianLeadHours: +(waits(spans)[156] / 60).toFixed(1), workShare: +((sum(week.map(minutes)) / sum(waits(spans))) * 100).toFixed(1), lastDone: Math.max(...spans.map((s) => s[1])) / 1440 });
console.log("today", facts(today, byHand), "prepared", facts(prepared, toCheck));
for (const id of SETUP_IDS) console.log(id, Object.fromEntries(["r", "w", "o", "m"].map((g) => [g, [...grades[id]].filter((x) => x === g).length])));
