/** Time and light for the globe's 24-hour ring. Pure functions, no DOM. */

const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;

/**
 * Angle of a time of day on the ring, in radians, counted like in maths:
 * 0 is right, a quarter turn is up. Noon sits at the top and the morning on
 * the right, because the globe is seen with north up and the sun rises in
 * the east.
 */
export function ringAngle(minute: number): number {
  return Math.PI / 2 + ((minute - 720) / 1440) * 2 * Math.PI;
}

/** The time of day that belongs to a point relative to the ring's centre. */
export function minuteAt(x: number, y: number): number {
  const angle = Math.atan2(-y, x);
  const minute = ((angle - Math.PI / 2) / (2 * Math.PI)) * 1440 + 720;
  return ((minute % 1440) + 1440) % 1440;
}

/** The short way round from one time to another, in minutes (-720 to 720). */
export function shortestWay(from: number, to: number): number {
  return ((((to - from + 720) % 1440) + 1440) % 1440) - 720;
}

/**
 * True while the sun lies over the stop at this time. On a 320px phone the two
 * touch areas need about an hour and a half between them.
 */
export function sunCovers(sun: number, stop: number): boolean {
  return Math.abs(shortestWay(sun, stop)) < 90;
}

/** The task whose hour is closest to `minute`, counted around midnight. */
export function nearestTask<T extends { readonly hour: number }>(
  tasks: readonly T[],
  minute: number,
): T {
  const distance = (task: T) =>
    Math.abs(shortestWay(minute, task.hour * 60));
  return tasks.reduce((best, task) =>
    distance(task) < distance(best) ? task : best,
  );
}

/** Position on the ring as percentages of the square that holds it. */
export function ringPoint(
  minute: number,
  radiusPercent: number,
): { readonly left: string; readonly top: string } {
  const angle = ringAngle(minute);
  return {
    left: `${(50 + Math.cos(angle) * radiusPercent).toFixed(3)}%`,
    top: `${(50 - Math.sin(angle) * radiusPercent).toFixed(3)}%`,
  };
}

export function clockLabel(minute: number): string {
  const whole = Math.floor(minute) % 1440;
  const hours = String(Math.floor(whole / 60)).padStart(2, "0");
  return `${hours}:${String(whole % 60).padStart(2, "0")}`;
}

/** Latitude and longitude, in radians, where the sun stands overhead. */
export function subsolarPoint(time: number): readonly [number, number] {
  const days = (time - Date.UTC(2000, 0, 1, 12)) / DAY_MS;
  const anomaly = (357.528 + 0.9856003 * days) * RAD;
  const meanLongitude = 280.46 + 0.9856474 * days;
  const longitude =
    (meanLongitude + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) *
    RAD;
  const tilt = 23.439 * RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude));
  const ascension =
    Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude)) / RAD;
  const equation = ((((meanLongitude - ascension + 540) % 360) + 360) % 360) - 180;
  const utcHours = (((time % DAY_MS) + DAY_MS) % DAY_MS) / 3_600_000;
  return [declination, (-15 * (utcHours - 12) - equation) * RAD];
}

/**
 * Minutes that German clocks are ahead of UTC on this day. The ring shows
 * German time wherever the visitor is, because the globe looks at Germany.
 */
export function berlinOffset(time: number): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(time);
  const read = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  const utc = new Date(time);
  return shortestWay(
    utc.getUTCHours() * 60 + utc.getUTCMinutes(),
    read("hour") * 60 + read("minute"),
  );
}

/** Today's date with the German clock set to `minute`. */
export function momentAt(minute: number, now: number): number {
  const midnightUtc = Math.floor(now / DAY_MS) * DAY_MS;
  return midnightUtc + (minute - berlinOffset(now)) * 60_000;
}

/** Where the globe is seen from, in degrees. It never turns. */
export const GLOBE_VIEW = { longitude: 11, latitude: 34 } as const;

/**
 * The outline of Germany as an SVG path on a globe of radius 1 around 0,0.
 * `outline` is a list of [longitude, latitude] points. Points that would sit
 * less than a pixel apart are left out, so the path stays small in the HTML.
 */
export function outlinePath(
  outline: readonly (readonly number[])[],
): string {
  const cos = Math.cos(GLOBE_VIEW.latitude * RAD);
  const sin = Math.sin(GLOBE_VIEW.latitude * RAD);
  let last = { x: 9, y: 9 };
  let path = "";
  for (const [longitude = 0, latitude = 0] of outline) {
    const l = (longitude - GLOBE_VIEW.longitude) * RAD;
    const p = latitude * RAD;
    const x = Math.cos(p) * Math.sin(l);
    const y = sin * Math.cos(p) * Math.cos(l) - cos * Math.sin(p);
    if (Math.hypot(x - last.x, y - last.y) < 0.004) continue;
    path += `${path ? "L" : "M"}${x.toFixed(3)} ${y.toFixed(3)}`;
    last = { x, y };
  }
  return `${path}Z`;
}
