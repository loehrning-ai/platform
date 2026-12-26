/**
 * A workflow as the fragment of a link: `#w=1.<base64url of compact JSON>`.
 * The fragment never reaches a server. Decoding is strict: anything that this
 * page would not have written itself gives null, and it never throws.
 */
import { LIMITS, STEP_MODES, defaultCheckMinutes, type Person, type Step, type Workflow } from "./model";
import { cleanPersonName, cleanStepName, tidy } from "./parse";

const PREFIX = "w=1.";
const MAX_LENGTH = 16_000;
export const MAX_PEOPLE = 16;

const PER_MILLE = 1000;
const share = (value: number) => Math.round(value * PER_MILLE);

export function encodeWorkflow(workflow: Workflow): string {
  const who = (name: string) => workflow.people.findIndex((person) => person.name === name);
  const data = [
    workflow.name,
    workflow.casesPerWeek,
    [workflow.personErrorRate, workflow.catchRate, workflow.sampleShare].map(share),
    workflow.people.map((person) => [person.name, person.hoursPerDay]),
    workflow.steps.map((step) => [
      step.name,
      who(step.who),
      who(step.checker),
      step.minutes,
      STEP_MODES.indexOf(step.mode),
      step.checkMinutes === defaultCheckMinutes(step.minutes) ? 0 : step.checkMinutes,
      share(step.aiErrorRate),
      step.goodWhen,
    ]),
  ];
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return PREFIX + btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/** True when the fragment claims to be a workflow, readable or not. */
export function isWorkflowHash(hash: string): boolean {
  return hash.replace(/^#/, "").startsWith("w=");
}

class Unreadable extends Error {}

function check(condition: unknown): asserts condition {
  if (!condition) throw new Unreadable();
}

function list(value: unknown, min: number, max: number): readonly unknown[] {
  check(Array.isArray(value) && value.length >= min && value.length <= max);
  return value as readonly unknown[];
}

function number(value: unknown, { min, max }: { readonly min: number; readonly max: number }): number {
  check(typeof value === "number" && Number.isFinite(value) && value >= min && value <= max);
  return value;
}

function whole(value: unknown, min: number, max: number): number {
  const result = number(value, { min, max });
  check(Number.isInteger(result));
  return result;
}

/** Text that is already in the form the editor would have given it. */
function text(value: unknown, clean: (text: string) => string, min = 1): string {
  check(typeof value === "string" && value.length >= min && clean(value) === value);
  return value;
}

const cleanGoodWhen = (value: string) => tidy(value).slice(0, LIMITS.textLength);
const rate = (value: unknown) => whole(value, 0, PER_MILLE) / PER_MILLE;

export function decodeWorkflow(hash: string): Workflow | null {
  const content = hash.replace(/^#/, "");
  if (!content.startsWith(PREFIX) || content.length > MAX_LENGTH) return null;
  try {
    const packed = content.slice(PREFIX.length);
    check(/^[\w-]+$/.test(packed));
    const binary = atob(packed.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const data = list(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)), 5, 5);

    const people = list(data[3], 1, MAX_PEOPLE).map((entry): Person => {
      const [name, hours] = list(entry, 2, 2);
      return { name: text(name, cleanPersonName), hoursPerDay: number(hours, LIMITS.hoursPerDay) };
    });
    check(new Set(people.map((person) => person.name)).size === people.length);
    const person = (index: unknown) => (people[whole(index, 0, people.length - 1)] as Person).name;

    const steps = list(data[4], LIMITS.steps.min, LIMITS.steps.max).map((entry, i): Step => {
      const [name, who, checker, minutesRaw, mode, checkMinutes, errors, goodWhen] = list(entry, 8, 8);
      const minutes = number(minutesRaw, LIMITS.minutes);
      return {
        id: `s${i + 1}`,
        name: text(name, cleanStepName),
        who: person(who),
        checker: person(checker),
        minutes,
        mode: STEP_MODES[whole(mode, 0, STEP_MODES.length - 1)] as Step["mode"],
        checkMinutes: checkMinutes === 0 ? defaultCheckMinutes(minutes) : number(checkMinutes, LIMITS.checkMinutes),
        aiErrorRate: rate(errors),
        goodWhen: text(goodWhen, cleanGoodWhen, 0),
      };
    });
    const [personErrorRate, catchRate, sampleShare] = list(data[2], 3, 3).map(rate) as [number, number, number];
    const workflow: Workflow = {
      name: text(data[0], cleanStepName),
      casesPerWeek: whole(data[1], LIMITS.casesPerWeek.min, LIMITS.casesPerWeek.max),
      steps,
      people,
      personErrorRate,
      catchRate,
      sampleShare,
    };
    return workflow;
  } catch {
    return null;
  }
}

/** The share of noticed errors in `?gefunden=`, whole percent, or null. */
export function readCatchRate(value: string | null): number | null {
  if (value === null || !/^\d{1,3}$/.test(value)) return null;
  const percent = Number(value);
  return percent <= 100 ? percent / 100 : null;
}
