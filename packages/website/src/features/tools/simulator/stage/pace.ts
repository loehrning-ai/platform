/**
 * How fast the week plays. Time runs slowly on Monday morning, so that the
 * first cases can be followed one by one, and a little slower at 9:00 and
 * 13:00, when people sit down and work a pile off. The last minute of a day is
 * stretched into a short night: the desks are empty and the piles stand there.
 * Everything on the stage
 * that is animation and not simulation is timed in these seconds of normal
 * speed, so a flight looks the same on Monday and on Thursday.
 */
import { DAY_MINUTES, WEEK_MINUTES } from "../model";

const HALF = DAY_MINUTES / 2;

function smooth(from: number, to: number, x: number): number {
  const p = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return p * p * (3 - 2 * p);
}

/** Seconds between two working days. */
const NIGHT = 0.7;

/** Working minutes that pass in one second. */
function rate(t: number): number {
  if (t % DAY_MINUTES > DAY_MINUTES - 1 && t < WEEK_MINUTES - 1) return 1 / NIGHT;
  const block = 46 + 70 * smooth(35, 100, t % HALF);
  return block * (0.26 + 0.74 * smooth(0, 210, t));
}

const SECONDS = new Float64Array(WEEK_MINUTES + 1);
for (let t = 1; t <= WEEK_MINUTES; t += 1) {
  SECONDS[t] = (SECONDS[t - 1] as number) + 1 / rate(t - 0.5);
}

/** The length of the week at normal speed. */
export const WEEK_SECONDS = SECONDS[WEEK_MINUTES] as number;

export function toSeconds(minute: number): number {
  const t = Math.min(WEEK_MINUTES, Math.max(0, minute));
  const i = Math.min(WEEK_MINUTES - 1, Math.floor(t));
  const a = SECONDS[i] as number;
  return a + ((SECONDS[i + 1] as number) - a) * (t - i);
}

export function toMinute(seconds: number): number {
  if (seconds <= 0) return 0;
  if (seconds >= WEEK_SECONDS) return WEEK_MINUTES;
  let low = 0;
  let high = WEEK_MINUTES;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if ((SECONDS[mid] as number) <= seconds) low = mid;
    else high = mid;
  }
  const a = SECONDS[low] as number;
  return low + (seconds - a) / ((SECONDS[high] as number) - a);
}
