/**
 * What the Workshop 09 drawings draw, read from the kit files in the built zip: the bill lines and the counts per app, the
 * twelve actions, the fourteen shuffled steps, the two configurations of the nightly job and its heartbeat. Counts here are
 * for drawing only; the words and numbers on the slides come from the answer key (data.mjs).
 */
import { parseCsv } from "../kit-gen/csv.mjs";
import { kitFile, must } from "./data.mjs";

/** A CSV of the kit as objects (the kit's own parser, header row first). */
const csvObjects = (text) => {
  const [head, ...rows] = parseCsv(text).filter((r) => r.length > 1 || r[0] !== "");
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
};
/** steps-shuffled.txt: "id | schritt | step | rückweg_schreiben", one step per line after the header. */
const pipeRows = (text) => {
  const [head, ...rows] = text.split("\n").filter((l) => l.trim());
  const keys = head.split("|").map((s) => s.trim());
  return rows.map((l) => Object.fromEntries(l.split("|").map((s, i) => [keys[i], s.trim()])));
};

export function liveData(lang) {
  const bill = csvObjects(kitFile(lang, "workspace/bill.csv"));
  const usage = csvObjects(kitFile(lang, "workspace/usage.csv"));
  const actions = csvObjects(kitFile(lang, "workspace/actions.csv"));
  const steps = pipeRows(kitFile(lang, "workspace/steps-shuffled.txt"));
  const heartbeat = csvObjects(kitFile(lang, "workspace/heartbeat.csv"));
  const live = JSON.parse(kitFile(lang, "workspace/live-config.json"));
  const repo = JSON.parse(kitFile(lang, "workspace/repo-config.json"));
  const apps = usage.map((u) => must(u.app, "usage app"));
  const linesOf = (app) => bill.filter((b) => b.app === app);
  return { bill, usage, actions, steps, heartbeat, live, repo, apps, linesOf };
}
