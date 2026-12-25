import { describe, expect, it } from "vitest";
import {
  berlinOffset,
  clockLabel,
  minuteAt,
  momentAt,
  nearestTask,
  outlinePath,
  ringAngle,
  ringPoint,
  shortestWay,
  subsolarPoint,
  sunCovers,
} from "./day";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import germany from "./germany.json";

const DEGREE = Math.PI / 180;

describe("the ring", () => {
  it("puts noon at the top, the morning right and the evening left", () => {
    expect(ringPoint(720, 40)).toEqual({ left: "50.000%", top: "10.000%" });
    expect(ringPoint(360, 40)).toEqual({ left: "90.000%", top: "50.000%" });
    expect(ringPoint(1080, 40)).toEqual({ left: "10.000%", top: "50.000%" });
  });

  it("reads a time back from the point it was drawn at", () => {
    for (let minute = 0; minute < 1440; minute += 45) {
      const angle = ringAngle(minute);
      const read = minuteAt(Math.cos(angle), -Math.sin(angle));
      expect(Math.abs(shortestWay(read, minute))).toBeLessThan(1e-6);
    }
  });

  it("goes the short way round midnight", () => {
    expect(shortestWay(23 * 60, 60)).toBe(120);
    expect(shortestWay(60, 23 * 60)).toBe(-120);
    expect(shortestWay(600, 600)).toBe(0);
  });

  it("finds the task closest to a time, also across midnight", () => {
    const nearest = (minute: number) => nearestTask(LAB_TASKS, minute).slug;
    expect(nearest(7 * 60)).toBe("nachschlagen");
    expect(nearest(16 * 60 + 50)).toBe("fahrplan");
    expect(nearest(1)).toBe("nachrichten");
    expect(nearest(4 * 60)).toBe("nachschlagen");
  });

  it("labels a time with two digits each", () => {
    expect(clockLabel(9 * 60 + 5.9)).toBe("09:05");
    expect(clockLabel(1440)).toBe("00:00");
  });
});

describe("the sun", () => {
  it.each([
    ["March equinox", Date.UTC(2026, 2, 20, 14, 46), 0],
    ["June solstice", Date.UTC(2026, 5, 21, 8, 25), 23.44],
    ["December solstice", Date.UTC(2026, 11, 21, 20, 50), -23.44],
  ])("stands overhead at the right latitude on the %s", (_name, time, lat) => {
    expect(subsolarPoint(time)[0] / DEGREE).toBeCloseTo(lat, 1);
  });

  it("stands over Greenwich near noon UTC, within the equation of time", () => {
    for (let month = 0; month < 12; month++) {
      const longitude = subsolarPoint(Date.UTC(2026, month, 15, 12))[1] / DEGREE;
      expect(Math.abs(longitude)).toBeLessThan(4.2);
    }
  });
});

describe("the sun over a stop", () => {
  it("covers a stop up to an hour and a half away, also across midnight", () => {
    expect(sunCovers(16 * 60, 15 * 60)).toBe(true);
    expect(sunCovers(13 * 60, 15 * 60)).toBe(false);
    expect(sunCovers(23 * 60 + 30, 30)).toBe(true);
  });
});

describe("German time", () => {
  it("is one hour ahead in winter and two in summer", () => {
    expect(berlinOffset(Date.UTC(2026, 11, 25, 12))).toBe(60);
    expect(berlinOffset(Date.UTC(2026, 6, 1, 12))).toBe(120);
    expect(berlinOffset(Date.UTC(2026, 11, 25, 23, 30))).toBe(60);
  });

  it("turns a German clock time into a moment", () => {
    expect(momentAt(9 * 60, Date.UTC(2026, 6, 1, 20))).toBe(
      Date.UTC(2026, 6, 1, 7),
    );
  });
});

describe("the outline of Germany", () => {
  it("lies on the visible side of the globe and stays small", () => {
    const path = outlinePath(germany);
    expect(path).toMatch(/^M.*Z$/);
    expect(path.length).toBeLessThan(6000);
    for (const pair of path.slice(1, -1).split("L")) {
      const [x = 9, y = 9] = pair.split(" ").map(Number);
      expect(Math.hypot(x, y)).toBeLessThan(1);
    }
  });
});
