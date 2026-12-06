/**
 * What the live drawings draw, read from the kit files in the built zip: the services, the checks, the revisions of the
 * Auftragsboard, the claims of the two tokens and the 24 hour log counted per hour. Counts here are for drawing only; the
 * words on the slides come from the answer key.
 */
import { parseCsvObjects } from "../kit-gen/csv.mjs";
import { kitFile, must } from "./data.mjs";

const jsonl = (text) => text.split("\n").filter(Boolean).map((l) => JSON.parse(l));

export function liveData(lang) {
  const services = parseCsvObjects(kitFile(lang, "workspace/services.csv"));
  const checks = parseCsvObjects(kitFile(lang, "workspace/checks.csv"));
  const actions = parseCsvObjects(kitFile(lang, "workspace/actions.csv"));
  const deployments = jsonl(kitFile(lang, "workspace/deployments.jsonl.txt"));
  const log = jsonl(kitFile(lang, "workspace/checks-24h.jsonl.txt"));
  const claims = { a: JSON.parse(kitFile(lang, "workspace/claims-a.json")), b: JSON.parse(kitFile(lang, "workspace/claims-b.json")) };
  const revisions = [...new Set(deployments.filter((x) => x.service === "auftragsboard").map((x) => x.revision))];
  const rev = Object.fromEntries(deployments.filter((x) => x.service === "auftragsboard").map((x) => [x.revision, x]));
  // per hour of the window: board uptime lines, lines with a changed path, heartbeat lines
  const start = Date.parse(must(log[0]?.t, "first log line"));
  const hours = Array.from({ length: 24 }, (_, i) => ({ hour: new Date(start + i * 3600_000).getUTCHours(), up: 0, redirect: 0, hb: 0 }));
  for (const line of log) {
    if (line.c !== "auftragsboard") continue;
    const i = Math.floor((Date.parse(line.t) - start) / 3600_000);
    if (i < 0 || i > 23) continue;
    if (line.k === "uptime") {
      hours[i].up += 1;
      if (line.p !== "/healthz") hours[i].redirect += 1;
    } else if (line.k === "hb") hours[i].hb += 1;
  }
  return { services, checks, actions, deployments, log, claims, revisions, rev, hours };
}
export const workflowName = (claim) => String(claim.workflow_ref).replace(/@.*$/, "").split("/").pop();
